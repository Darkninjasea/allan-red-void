import { useEffect, useRef, useState } from 'react'
import { prefersStill } from '@/lib/env'
import { sound } from './sound'
import { createBlackHole } from './blackhole'
import { stage } from './stage'

const words = ['See', 'you', 'in', 'the', 'void.']

/** The end of every page. The o is a black hole: letters lean toward it as the mouse comes near, and a press lets everything fall in and returns to the top. */
export function VoidLine() {
  const root = useRef<HTMLButtonElement>(null), hole = useRef<HTMLElement>(null), busy = useRef(false), pull = useRef(0)
  const letters = () => [...root.current!.querySelectorAll<HTMLElement>('.l')]
  /** How far a letter is from the hole, measured from where it stands at rest. */
  const way = (l: HTMLElement) => { const h = hole.current!, a = (e: HTMLElement) => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2, q: HTMLElement | null = e; while (q && q !== root.current) { x += q.offsetLeft; y += q.offsetTop; q = q.offsetParent as HTMLElement | null } return [x, y] }, [x, y] = a(l), [u, v] = a(h); return [u - x, v - y] }
  useEffect(() => {
    const box = hole.current!, cv = box.querySelector('canvas')!, still = prefersStill()
    let hold: ReturnType<typeof createBlackHole> = null, raf = 0, last = 0, clock = 3, felt = 0, sharp = Math.min(devicePixelRatio || 1, 2), count = 0, slow = 0
    try { hold = createBlackHole(cv) } catch { hold = null }
    if (!hold) return
    const b = hold, paint = (dt: number) => { clock += dt * (1 + felt * 3); felt += (pull.current - felt) * Math.min(1, dt * 7); b.size(sharp); b.draw(clock, felt); box.dataset.on = '' }
    const loop = (now: number) => {
      const gap = now - last; last = now; paint(Math.min(0.05, gap / 1000)); raf = requestAnimationFrame(loop)
      count++; if (gap > 30) slow++
      if (count === 40) { if (slow > 20) sharp = Math.max(0.6, sharp * 0.65); count = slow = 0 } // a slower device gets a softer picture, never a frozen one
    }
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); raf = 0; if (!e.isIntersecting) return; if (still) paint(0); else { last = performance.now(); raf = requestAnimationFrame(loop) } })
    io.observe(box)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [])
  useEffect(() => {
    const el = root.current!
    if (prefersStill()) { el.dataset.seen = ''; return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.dataset.seen = ''; else delete el.dataset.seen }, { threshold: 0.4 })
    io.observe(el)
    const move = (e: PointerEvent) => {
      if (busy.current || e.pointerType !== 'mouse') return
      for (const l of letters()) { const r = l.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2), k = Math.max(0, 1 - d / 240) ** 2, [x, y] = way(l), n = Math.hypot(x, y) || 1; l.style.transform = `translate(${((x / n) * k * 26).toFixed(1)}px, ${((y / n) * k * 26 - k * 8).toFixed(1)}px) rotate(${(k * 9 * Math.sign(x)).toFixed(1)}deg)` }
    }
    const rest = () => { for (const l of letters()) l.style.transform = '' }
    el.addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerleave', rest)
    return () => { io.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', rest) }
  }, [])
  const top = () => { window.scrollTo({ top: 0, behavior: 'instant' }); document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }) }
  const fall = () => {
    if (busy.current) return
    if (prefersStill()) { top(); return }
    busy.current = true; pull.current = 1; sound.play('open')
    const parts = letters().map((l) => { const [x, y] = way(l), far = Math.hypot(x, y); l.style.transform = ''; return l.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x * 0.45 - y * 0.35}px, ${y * 0.45 + x * 0.12}px) rotate(${200 * Math.sign(x)}deg) scale(0.7)`, opacity: 1, offset: 0.55 }, { transform: `translate(${x}px, ${y}px) rotate(${560 * Math.sign(x)}deg) scale(0)`, opacity: 0 }], { duration: 620, delay: Math.min(420, far * 0.5), easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)', fill: 'forwards' }) })
    const swell = hole.current!.animate([{ transform: 'none' }, { transform: 'scale(1.5)', offset: 0.78, easing: 'cubic-bezier(0.7, 0, 1, 0.4)' }, { transform: 'scale(0)' }], { duration: 1450, easing: 'ease-out', fill: 'forwards' })
    void swell.finished.catch(() => undefined).then(() => { stage.warp = 1; stage.glitch = 1; top(); parts.forEach((p) => p.cancel()); swell.cancel(); pull.current = 0; busy.current = false })
  }
  return (
    <button ref={root} type="button" className="void-line" onClick={fall}>
      <span className="hidden">See you in the void. Back to the top</span>
      <span aria-hidden="true" className="void-row">{words.map((w, i) => <span key={w} className="void-word">{[...w].map((c, k) => (w === 'void.' && c === 'o' ? <i key={k} ref={hole} className="hole"><canvas /></i> : <span key={k} className="l" style={{ '--n': i * 3 + k } as React.CSSProperties}><span>{c}</span></span>))}</span>)}</span>
    </button>
  )
}

/** How long this visit has really lasted. */
export function Stayed() {
  const [s, set] = useState(() => Math.floor(performance.now() / 1000))
  useEffect(() => { const id = window.setInterval(() => set(Math.floor(performance.now() / 1000)), 1000); return () => window.clearInterval(id) }, [])
  return <p className="stayed">End of transmission. You stayed for <span>{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</span></p>
}
