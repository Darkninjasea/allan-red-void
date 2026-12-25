/**
 * Renders the still images: the mask cut-out, the portrait stand-in, the share image and the phone icon.
 * Run `npm run dev` in one terminal, then `node scripts/render-assets.mjs` in another. Set CHROME to your browser if needed.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const base = process.env.URL ?? 'http://localhost:5173'
const out = (f) => new URL(`../public/${f}`, import.meta.url)
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })

async function mask(file, width, height, turn, ground) {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.goto(`${base}/contact`)
  const data = await page.evaluate(async ({ width, height, turn, ground }) => {
    const { MaskScene } = await import('/src/lab/mask/MaskScene.ts')
    const canvas = document.createElement('canvas')
    canvas.style.cssText = `position:fixed;inset:0;width:${width}px;height:${height}px`
    document.body.append(canvas)
    const scene = new MaskScene(canvas, { lite: false, still: true })
    scene.state.turn = turn; scene.draw()
    const copy = Object.assign(document.createElement('canvas'), { width, height }), c = copy.getContext('2d')
    if (ground) { c.fillStyle = ground; c.fillRect(0, 0, width, height) }
    c.drawImage(canvas, 0, 0, width, height)
    return copy.toDataURL('image/webp', 0.86)
  }, { width, height, turn, ground })
  await writeFile(out(file), Buffer.from(data.split(',')[1], 'base64'))
  await page.close()
}
await mask('mask-cutout.webp', 1100, 1300, -0.42)

const share = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await share.goto(`${base}/`)
await share.evaluate(() => {
  document.body.innerHTML = `<div style="position:fixed;inset:0;background:#d00b24;color:#fff;overflow:hidden"><img src="/mask/wall.webp" style="position:absolute;right:0;top:0;width:1260px;max-width:none"><p style="position:absolute;left:64px;top:56px;font-size:34px;font-weight:600;margin:0">Allan E. Arcilla Jr.</p><p style="position:absolute;left:62px;bottom:52px;margin:0;width:700px;max-width:none;font-size:84px;line-height:.98;letter-spacing:-.045em;font-weight:640">Creative developer in Antipolo City</p></div>`
})
await share.waitForTimeout(800)
await share.screenshot({ path: out('og.jpg').pathname, type: 'jpeg', quality: 86 })
await share.setViewportSize({ width: 180, height: 180 })
await share.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${(await readFile(out('favicon.svg'), 'utf8')).replace('rx="12"', '')}`)
await share.screenshot({ path: out('apple-touch-icon.png').pathname })
await browser.close()
console.log('rendered')
