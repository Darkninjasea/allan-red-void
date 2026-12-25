/**
 * End-to-end checks against the production build. Run `npm run build` first, then `npm test`.
 * Needs a Chrome or Chromium: set CHROME to its path if it is not at /usr/bin/google-chrome.
 */
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { port: 4199 } })
const base = 'http://localhost:4199'
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const paths = ['/', '/work', '/work/safe-paws', '/work/codex7', '/work/solo-living-schedule', '/work/echo-atlas', '/work/my-digital-twin', '/work/guinea-pig-bot-hq', '/work/pocket-planet', '/about', '/skills', '/lab', '/contact', '/no-such-page']
let bad = 0
const ok = (name, pass, more = '') => { if (!pass) bad++; console.log(`${pass ? 'pass' : 'FAIL'}  ${name}${more && !pass ? `\n      ${more}` : ''}`) }

async function open(path, { width = 1280, height = 760, touch = false, still = true } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: still ? 'reduce' : 'no-preference' })
  if (still) await context.addInitScript(() => localStorage.setItem('motion', 'off'))
  const page = await context.newPage()
  const problems = []
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()) })
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`) })
  await page.goto(base + path)
  await page.waitForSelector('main h1')
  return { page, problems, close: () => context.close() }
}

console.log('\nEvery page at three sizes: console, network, overflow, images, headings')
for (const [name, size] of Object.entries({ phone: { width: 360, height: 780, touch: true }, tablet: { width: 820, height: 1180, touch: true }, desktop: { width: 1440, height: 900 } })) {
  for (const path of paths) {
    const { page, problems, close } = await open(path, size)
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } })
    await page.waitForTimeout(200)
    const state = await page.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      images: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
      h1: document.querySelectorAll('h1').length,
      wide: [...document.querySelectorAll('main *, footer *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 2 && r.width && !e.closest('svg,.bin,.trap,.galaxy,.monitor-fit,.deck-list') }).slice(0, 3).map((e) => e.className || e.tagName),
    }))
    ok(`${name.padEnd(8)}${path}`, !problems.length && state.over <= 0 && !state.images.length && state.h1 === 1 && !state.wide.length, JSON.stringify({ problems, ...state }))
    await close()
  }
}

console.log('\nAccessibility (axe-core, WCAG A and AA)')
for (const path of paths) {
  const { page, close } = await open(path)
  await page.evaluate(axe)
  const found = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }).then((r) => r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.slice(0, 140)}`)))
  ok(path, !found.length, found.join('\n      '))
  await close()
}

console.log('\nBehaviour')
{
  const { page, problems, close } = await open('/')
  for (const [label, path] of [['Work', '/work'], ['About', '/about'], ['Skills', '/skills'], ['Lab', '/lab'], ['Contact', '/contact']]) {
    await page.click(`header nav >> text="${label}"`); await page.waitForURL(base + path); await page.waitForSelector(`header a.active >> text="${label}"`)
    ok(`menu opens ${label}`, true)
  }
  await page.click('header .name'); await page.waitForURL(base + '/')
  ok('name goes home', true)
  await page.click('#tab-safe-paws'); await page.click('.deck-panel .button'); await page.waitForURL('**/work/safe-paws')
  ok('console opens the chosen project, at the top', await page.waitForFunction(() => scrollY === 0 && document.activeElement?.tagName === 'H1', null, { timeout: 5000 }).then(() => true, () => false))
  await page.click('.next a'); await page.waitForSelector('h1:has-text("CODEX7")')
  ok('next project opens CODEX7', true)
  await page.goBack(); await page.waitForSelector('h1:has-text("Safe Paws")')
  ok('browser back works', true)
  ok('no console errors', !problems.length, problems.join('\n      '))
  await close()
}
{
  const { page, close } = await open('/')
  for (const [from, to] of [['/creator', '/about'], ['/archive/codex7', '/work/codex7'], ['/connection', '/contact']]) { await page.goto(base + from); await page.waitForURL(base + to); ok(`old address ${from} leads to ${to}`, true) }
  await close()
}
for (const [name, size] of [['computer', { width: 1366, height: 768 }], ['phone', { width: 390, height: 844, touch: true }]]) {
  const { page, problems, close } = await open('/', { ...size, still: false })
  await page.waitForSelector('.holo[data-on]', { timeout: 20000 })
  ok(`${name}: arrival spells the name, then the console opens`, await page.waitForFunction(() => document.querySelector('.holo').dataset.show === 'name', null, { timeout: 4000 }).then(() => page.waitForFunction(() => !document.documentElement.classList.contains('arriving') && document.querySelector('.holo').dataset.show === 'mask', null, { timeout: 9000 })).then(() => true, () => false))
  ok(`${name}: the homepage is one screen, everything inside it`, await page.waitForTimeout(1500).then(() => page.evaluate(async () => { const fits = []; for (const t of document.querySelectorAll('.deck-list button')) { t.click(); await new Promise((r) => setTimeout(r, 900)); fits.push(((c, b) => b.bottom < c.bottom - 6)(document.querySelector('.deck-panel').getBoundingClientRect(), document.querySelector('.deck-panel .button').getBoundingClientRect())) } if (fits.includes(false)) return false; const b = document.querySelector('.deck-panel .button').getBoundingClientRect(), dock = innerWidth < 861 ? document.querySelector('.top nav').getBoundingClientRect().top : innerHeight; return document.documentElement.scrollHeight <= innerHeight + 1 && b.bottom < dock })))
  for (const [id, words] of [['codex7', 'library'], ['skills', 'Interface'], ['contact', 'Tell me']]) { size.touch ? await page.tap(`#tab-${id}`) : await page.click(`#tab-${id}`); ok(`${name}: choosing ${id} shows it`, await page.waitForFunction(([i, w]) => document.querySelector(`#tab-${i}`).ariaSelected === 'true' && document.querySelector('.deck-panel h2 .hidden').textContent.includes(w), [id, words], { timeout: 5000 }).then(() => true, () => false)) }
  await page.keyboard.press('ArrowUp')
  const holo = (n) => page.waitForFunction((n) => document.querySelector('.holo').dataset.show === n, n, { timeout: 9000 }).then(() => true, () => false)
  ok(`${name}: the hologram follows the choice`, await holo('atom'))
  ok(`${name}: arrow keys move the choice`, await page.locator('#tab-lab').getAttribute('aria-selected') === 'true')
  if (!size.touch) {
    ok('clock: shows the time in Antipolo', /^\d{1,2}:\d\d:\d\d [AP]M$/.test((await page.locator('.local [role=timer]').textContent()).replace(/\s/g, ' ')))
    ok('readouts are measured', await page.evaluate(() => { const d = [...document.querySelectorAll('.frame dd')].map((e) => e.textContent); return Number(d[0]) > 0 && Number(d[1].replace(',', '')) > 5000 && d[2] === `${innerWidth} x ${innerHeight}` }))
    await page.click('.sound:not(.motion)'); ok('sound turns on and off', await page.getAttribute('.sound:not(.motion)', 'aria-pressed') === 'true'); await page.click('.sound:not(.motion)')
  }
  await page.click('header nav >> text="About"'); await page.waitForURL('**/about')
  ok(`${name}: page change lands on About, at the top`, await page.waitForFunction(() => document.querySelector('h1')?.textContent.includes('I learn by building') && scrollY === 0 && !document.documentElement.classList.contains('leaving'), null, { timeout: 8000 }).then(() => true, () => false))
  await page.evaluate(() => scrollTo(0, 1e6)); ok(`${name}: at the end of a page the points gather as a letter`, await holo('letter')); await page.evaluate(() => scrollTo(0, 0)); ok(`${name}: and return to the mask at the top`, await holo('mask'))
  await page.goto(base + '/'); await page.waitForSelector('main h1'); ok(`${name}: the arrival plays only once per visit`, !(await page.evaluate(() => document.documentElement.classList.contains('arriving'))))
  for (const path of ['/about', '/skills', '/work/codex7']) {
    await page.goto(base + path); await page.waitForSelector('main h1')
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 350) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)) } }); await page.waitForTimeout(1500)
    ok(`${name}: every plate on ${path} has opened`, await page.evaluate(() => [...document.querySelectorAll('.pane')].every((e) => e.dataset.seen === '' && getComputedStyle(e).opacity === '1')))
  }
  ok(`${name}: no console errors`, !problems.length, problems.join('\n      '))
  await close()
}
{
  const { page, close } = await open('/work')
  ok('work: all seven projects are listed', (await page.locator('.work').count()) === 7)
  const seen = []
  await page.goto(base + '/work/safe-paws')
  for (let i = 0; i < 7; i++) { seen.push(await page.locator('main h1 .hidden').innerText()); await page.click('.next a'); await page.waitForFunction((t) => document.querySelector('main h1 .hidden')?.textContent !== t, seen[i]) }
  ok('next project goes round all seven and returns', new Set(seen).size === 7 && (await page.locator('main h1 .hidden').innerText()) === 'Safe Paws', seen.join(', '))
  await page.goto(base + '/work/guinea-pig-bot-hq'); await page.locator('.shot button').first().click(); ok('screens: one opens to full size', await page.locator('dialog.viewer img').isVisible())
  const first = await page.getAttribute('dialog.viewer img', 'src'); await page.keyboard.press('ArrowRight'); ok('screens: arrow key shows the next', (await page.getAttribute('dialog.viewer img', 'src')) !== first)
  await page.keyboard.press('Escape'); ok('screens: Escape closes it and returns to the picture', !(await page.locator('dialog.viewer').isVisible()) && await page.evaluate(() => !!document.activeElement.closest('.shot')))
  await page.goto(base + '/'); for (const id of ['solo-living-schedule', 'pocket-planet']) { await page.click(`#tab-${id}`); ok(`home: ${id} can be chosen and opened`, (await page.getAttribute('.deck-panel .button', 'href')).endsWith(id)) }
  await close()
}
{
  const { page, problems, close } = await open('/work/safe-paws')
  const demo = page.locator('.try .paws')
  await demo.waitFor()
  await demo.locator('[data-d="Cat"]').click()
  ok('Safe Paws demo: filter shows only cats', (await demo.locator('.paws-adopt li').count()) === 3)
  await demo.locator('[data-d="kahel"]').click(); await demo.locator('[data-d="apply"]').click()
  ok('Safe Paws demo: applying works', await demo.locator('text=Application sent').isVisible())
  await demo.locator('[data-d="report"]').click(); await demo.locator('text=Send report').click()
  ok('Safe Paws demo: empty report explains what is missing', await demo.locator('[role=alert]').isVisible())
  await demo.locator('.demo-field input').fill('the public market'); await demo.locator('text=Send report').click()
  ok('Safe Paws demo: application and report are listed', (await demo.locator('.paws-mine li').count()) === 2)
  ok('Safe Paws demo: no console errors', !problems.length, problems.join('\n      '))
  await close()
}
{
  const { page, problems, close } = await open('/work/codex7')
  const demo = page.locator('.try .codex')
  await demo.waitFor()
  await demo.locator('[data-d="search"]').fill('rizal')
  ok('CODEX7 demo: search', (await demo.locator('.codex-main li').count()) === 2)
  await demo.locator('[data-d="lend-noli"]').click(); await demo.locator('[data-d="student-1"]').click(); await demo.locator('[data-d="save"]').click()
  ok('CODEX7 demo: lending updates the book', await demo.locator('text=With Paolo Reyes').isVisible())
  await demo.locator('[data-d="cody"]').click(); await demo.locator('[data-d="ask"]').fill('who has noli me tangere?'); await demo.locator('[data-d="send"]').click()
  ok('CODEX7 demo: CODY knows about the new loan', await demo.locator('text=Paolo Reyes has Noli Me Tangere').waitFor({ timeout: 6000 }).then(() => true, () => false))
  ok('CODEX7 demo: no console errors', !problems.length, problems.join('\n      '))
  await close()
}
{
  const { page, problems, close } = await open('/work', { still: false })
  await page.waitForSelector('.monitor .demo-cursor'); const at = () => page.locator('.monitor .demo-cursor').first().evaluate((e) => e.style.transform), a = await at(); await page.waitForTimeout(6000)
  ok('work: the screens run by themselves, no console errors', (await at()) !== a && !problems.length, problems.join('\n      '))
  await close()
}
{
  // A computer whose system-wide animation switch is off still gets the full site, and the Motion button turns it off for those who want that.
  const context = await browser.newContext({ viewport: { width: 1440, height: 860 }, reducedMotion: 'reduce' }), page = await context.newPage(), moving = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)
  await page.goto(base + '/about'); await page.waitForTimeout(1500); await page.evaluate(() => scrollTo(0, 1e6)); await page.waitForTimeout(1500)
  ok('motion: runs even when the system switch is off', (await moving()) > 3)
  const a = await page.locator('.hole').screenshot(); await page.waitForTimeout(700)
  ok('black hole: drawn and turning', (await page.locator('.hole[data-on]').count()) === 1 && !a.equals(await page.locator('.hole').screenshot()))
  await page.click('text=Motion on'); await page.waitForTimeout(600); ok('motion: the button stops it', (await moving()) === 0 && await page.isVisible('text=Motion off'))
  await page.reload(); await page.waitForTimeout(800); ok('motion: the choice is remembered', await page.isVisible('text=Motion off')); await page.click('text=Motion off'); await page.waitForTimeout(800); ok('motion: and can be turned on again', await page.isVisible('text=Motion on'))
  await context.close()
}
{
  const { page, close } = await open('/skills', { still: false })
  await page.evaluate(() => scrollTo(0, 1e6)); await page.waitForTimeout(1200); await page.click('.void-line')
  ok('ending: the void pulls the letters in and returns to the top', await page.waitForFunction(() => scrollY === 0 && document.activeElement?.tagName === 'H1', null, { timeout: 5000 }).then(() => true, () => false))
  await close()
}
{
  const { page, close } = await open('/about', { still: false })
  await page.locator('.photo').scrollIntoViewIfNeeded(); await page.waitForTimeout(2500)
  ok('about: the photo is loaded, visible and described', await page.locator('.photo img').evaluate((e) => e.complete && e.naturalWidth > 900 && e.alt.length > 20 && getComputedStyle(e.closest('.pane')).opacity === '1'))
  const quote = page.locator('.quote'); await quote.evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight)); await page.waitForTimeout(300)
  const before = await quote.locator('.w[data-lit]').count(); await quote.evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 100)); await page.waitForTimeout(400)
  ok('about: the quote lights up while scrolling', before === 0 && (await quote.locator('.w[data-lit]').count()) === (await quote.locator('.w').count()), String(before))
  await close()
}
{
  const { page, problems, close } = await open('/lab', { still: false })
  await page.waitForSelector('.studio canvas'); await page.waitForSelector('.studio-stage [role=status]', { state: 'detached', timeout: 60000 })
  await page.fill('.slider input >> nth=0', '80'); await page.click('text=Show wireframe')
  ok('lab: mask controls respond', await page.isVisible('text=Show metal'))
  await page.click('.tints >> text=Ice'); ok('lab: the mask changes its light', (await page.getAttribute('.tints button >> nth=1', 'aria-pressed')) === 'true')
  await page.locator('.studio canvas').evaluate((e) => e.scrollIntoView({ block: 'center' }))
  const turn = await page.inputValue('.slider input >> nth=1'), box = await page.locator('.studio canvas').boundingBox()
  await page.mouse.move(box.x + 200, box.y + 150); await page.mouse.down(); await page.mouse.move(box.x + 300, box.y + 150, { steps: 3 }); await page.mouse.up()
  ok('lab: dragging turns the mask', (await page.inputValue('.slider input >> nth=1')) !== turn)
  await page.locator('.bin').scrollIntoViewIfNeeded(); await page.waitForSelector('.bin[data-live]', { timeout: 15000 }); await page.waitForTimeout(5000)
  const inside = () => page.locator('.chip').evaluateAll((c) => c.every((e) => { const r = e.getBoundingClientRect(), b = e.closest('.bin').getBoundingClientRect(); return r.bottom <= b.bottom + 14 && r.left >= b.left - 14 && r.right <= b.right + 14 }))
  const chip = page.locator('.chip', { hasText: 'Blender' }), spot = await chip.boundingBox()
  await page.mouse.move(spot.x + spot.width / 2, spot.y + spot.height / 2); await page.mouse.down(); await page.mouse.move(spot.x + spot.width / 2 + 60, spot.y - 150, { steps: 8 }); await page.waitForTimeout(500)
  const up = (await chip.boundingBox()).y; await page.mouse.up(); let settled = false
  for (let i = 0; i < 20 && !settled; i++) { await page.waitForTimeout(500); settled = await inside() }
  ok('lab: tools can be lifted, thrown, and land inside the box', up < spot.y - 50 && settled)
  await page.locator('#letters').scrollIntoViewIfNeeded(); await page.fill('#lab-word', 'Allan')
  ok('lab: letters retype', (await page.locator('.letters-line span').count()) === 5)
  await page.locator('#needles').scrollIntoViewIfNeeded(); await page.click('.needles')
  ok('lab: needles run, no console errors', !problems.length, problems.join('\n      '))
  await close()
}
{
  const { page, problems, close } = await open('/skills', { still: false })
  await page.locator('.galaxy').scrollIntoViewIfNeeded(); await page.click('.hub >> text=CODEX7')
  ok('skills map: a project lists its real tools', (await page.textContent('.galaxy-say')) === 'CODEX7 uses HTML, CSS, JavaScript, Node.js, Express.js, MySQL and npm.')
  ok('skills map: other tools dim', await page.waitForFunction(() => { const o = (n) => Number([...document.querySelectorAll('.star')].find((e) => e.textContent === n).style.opacity); return o('PHP') < 0.3 && o('MySQL') > 0.9 }, null, { timeout: 15000 }).then(() => true, () => false))
  const at = () => page.locator('.hub').first().evaluate((e) => e.style.transform), a = await at(), box = await page.locator('.galaxy').boundingBox()
  await page.mouse.move(box.x + 60, box.y + 60); await page.mouse.down(); await page.mouse.move(box.x + 260, box.y + 60, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(400)
  ok('skills map: dragging turns it, no console errors', (await at()) !== a && !problems.length, problems.join('\n      '))
  await close()
}
{
  const { page, close } = await open('/contact')
  await page.click('form button[type=submit]')
  ok('contact: empty form explains each field', (await page.locator('.field-error').count()) === 3)
  await page.fill('#letter-name', 'Test'); await page.fill('#letter-email', 'wrong'); await page.fill('#letter-message', 'Hello there, this is a test.')
  await page.click('form button[type=submit]')
  ok('contact: bad address is caught', (await page.locator('.field-error').count()) === 1)
  await page.fill('#letter-email', 'test@example.com')
  await page.click('form button[type=submit]')
  ok('contact: without an endpoint it says the message is not sent yet', (await page.textContent('.form-status')).includes('not sent yet'))
  await page.reload(); await page.waitForSelector('main h1')
  ok('contact: draft survives a reload', (await page.inputValue('#letter-name')) === 'Test')
  await close()
}

console.log(bad ? `\n${bad} check(s) failed` : '\nAll checks passed')
await browser.close(); await server.close(); process.exit(bad ? 1 : 0)
