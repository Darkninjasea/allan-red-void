import { Spring } from '@/motion/spring'

/**
 * Operates a demo the way a person would. The pointer follows Fitts's law (far or small targets take longer)
 * along a slightly bowed, minimum-jerk path; typing has an uneven rhythm.
 */
export interface Hand {
  click(selector: string): Promise<void>
  type(selector: string, text: string): Promise<void>
  wait(ms: number): Promise<void>
}

class Stopped extends Error {}

export function drive(root: HTMLElement, cursor: HTMLElement, script: (hand: Hand) => Promise<void>, reset: () => void) {
  let live = true, visible = false
  let x = 660, y = 480
  const press = new Spring(1, 900, 34)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
  io.observe(root)

  const frame = () => new Promise<number>((ok, no) => requestAnimationFrame((t) => (live ? ok(t) : no(new Stopped()))))
  const wait = async (ms: number) => {
    let last = await frame(), left = ms
    while (left > 0) { const now = await frame(); if (visible) left -= Math.min(now - last, 50); last = now }
  }
  const put = () => { cursor.style.transform = `translate(${x}px, ${y}px) scale(${press.value})` }

  /** Position inside the demo, ignoring the perspective of the laptop it is shown in. */
  const place = (el: HTMLElement) => {
    let left = 0, top = 0, node: HTMLElement | null = el
    while (node && node !== root) { left += node.offsetLeft; top += node.offsetTop; const up: HTMLElement | null = node.offsetParent as HTMLElement | null; if (up && up !== root) top -= up.scrollTop; node = up }
    return { left, top, width: el.offsetWidth, height: el.offsetHeight }
  }
  const find = async (selector: string) => {
    for (let i = 0; i < 60; i++) { const el = root.querySelector<HTMLElement>(selector); if (el) return el; await frame() }
    throw new Error(`Demo script: nothing matches ${selector}`)
  }
  const go = async (el: HTMLElement) => {
    const b = place(el), sx = x, sy = y
    const tx = b.left + b.width * (0.38 + Math.random() * 0.24), ty = b.top + b.height * (0.42 + Math.random() * 0.22)
    const dist = Math.hypot(tx - sx, ty - sy)
    if (dist < 4) return
    const time = 210 + 145 * Math.log2(dist / Math.min(b.width, b.height, 90) + 1)
    const bow = dist * (0.05 + Math.random() * 0.05) * (tx > sx ? -1 : 1), nx = -(ty - sy) / dist, ny = (tx - sx) / dist
    let last = await frame(), t = 0
    while (t < time) {
      const now = await frame()
      if (visible) t += Math.min(now - last, 50)
      last = now
      const u = Math.min(1, t / time), s = u * u * u * (10 - 15 * u + 6 * u * u), b2 = Math.sin(Math.PI * s) * bow
      x = sx + (tx - sx) * s + nx * b2; y = sy + (ty - sy) * s + ny * b2
      put()
    }
  }
  const tap = async (el: HTMLElement) => {
    el.dataset.pressed = ''
    let last = await frame()
    for (let i = 0; i < 5; i++) { const n = await frame(); press.step(0.84, (n - last) / 1000); last = n; put() }
    delete el.dataset.pressed
    el.click()
    for (let i = 0; i < 14; i++) { const n = await frame(); press.step(1, (n - last) / 1000); last = n; put() }
  }
  const hand: Hand = {
    wait,
    async click(selector) { const el = await find(selector); await go(el); await wait(70 + Math.random() * 90); await tap(el) },
    async type(selector, text) {
      const el = await find(selector) as HTMLInputElement
      await go(el); await tap(el); await wait(260)
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      for (let i = 1; i <= text.length; i++) {
        set.call(el, text.slice(0, i)); el.dispatchEvent(new Event('input', { bubbles: true }))
        await wait(62 + Math.random() * 78 + (text[i - 1] === ' ' ? 60 : 0) + (Math.random() < 0.07 ? 190 : 0))
      }
    },
  }
  put()
  void (async () => {
    try { for (;;) { await wait(1300); await script(hand); await wait(2600); reset(); await wait(300) } }
    catch (e) { if (!(e instanceof Stopped)) console.warn(e) }
  })()
  return () => { live = false; io.disconnect() }
}
