import { useEffect, useRef } from 'react'
import { isLite, prefersStill, session } from '@/lib/env'
import { Spring } from '@/motion/spring'
import { sound } from './sound'
import { colours, stage, type Scene } from './stage'

/** One projector for the whole site. Pages only say what to show and where; it flies there and reprints itself. */
export function Hologram() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!, still = prefersStill(), full = session.get('quality') === 'full' // for screenshots on machines without a graphics chip
    let holo: ReturnType<typeof import('./hologram').createHologram> = null, gone = false, raf = 0, last = 0, clock = 0, turn = -0.4, spin = 0, rate = 0, level = 0, since = 0, held = 0
    let hand: [number, number] = [1e5, 1e5], grab: number | null = null, held0 = 0, leanX = 0, leanY = 0, wave: [number, number, number] = [0, 0, 9]
    const mail: Scene = { shape: 'letter', tint: colours.red, x: 0.27, y: -0.13, size: 0.15, phone: { x: 0.27, y: 0.03, size: 0.12 } }
    let last2: Scene | null = null
    /** At the end of a page the scattered points gather once more, as a letter beside the invitation to write. */
    const ending = () => { const end = document.querySelector('.foot-call'); if (!end) return false; const r = end.getBoundingClientRect(); return window.scrollY > window.innerHeight * 0.8 && r.top < window.innerHeight * 0.72 }
    const scene = () => (ending() ? mail : stage.now)
    const goal = () => {
      const s = scene(),  w = window.innerWidth, h = window.innerHeight, phone = w < 860, gone = window.scrollY / h
      return { x: (phone ? s.phone.x ?? 0 : s.x) * w, y: (phone ? s.phone.y : s.y) * h + (s === mail ? 0 : Math.min(window.scrollY, h) * 0.3), size: phone ? Math.min(s.phone.size * w, h * 0.21) : Math.min(s.size * h, w * 0.2), alpha: s === mail ? 1 : Math.max(0.3, 1 - gone * 1.1), blast: s === mail ? 0 : Math.min(1.25, Math.max(0, gone - 0.12) * 1.7) }
    }
    const g = goal(), x = new Spring(g.x, 38, 11), y = new Spring(g.y, 38, 11), size = new Spring(g.size, 38, 11), blast = new Spring(2.2, 52, 9)
    let lastScroll = window.scrollY
    const paint = (dt: number) => {
      const to = goal(), s = scene(), moved = s === mail ? 0 : (Math.min(window.scrollY, window.innerHeight) - Math.min(lastScroll, window.innerHeight)) * 0.3; lastScroll = window.scrollY
      if (s !== last2) { last2 = s; if (holo && !stage.arriving) holo.show(s.shape, still) }
      y.value += moved // scrolling is immediate; only changes of scene are sprung
      const hold = grab !== null && held0 > 0.28 ? Math.min(1, (held0 - 0.28) * 1.6) : 0
      if (stage.arriving) Object.assign(to, { x: 0, y: window.innerHeight * 0.02, size: Math.min(window.innerWidth * 0.26, window.innerHeight * 0.34) })
      const v = still ? to : { x: x.step(to.x, dt), y: y.step(to.y, dt), size: size.step(to.size, dt), alpha: to.alpha, blast: Math.max(0, blast.step(Math.max(to.blast, hold), dt)) }
      if (!still) { v.x += leanX * 22; v.y += leanY * 14 }
      if (holo && el.dataset.show !== holo.shape) el.dataset.show = holo.shape
      holo?.draw({ ...v, turn: turn + (s === mail ? -0.3 : 0), tint: s.tint, warp: still ? 0 : stage.warp, glitch: still ? 0 : stage.glitch }, dt, clock, hand, wave)
    }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000); rate += ((now > last ? 1000 / (now - last) : 60) - rate) * 0.06; last = now; clock += dt; wave[2] += dt
      stage.live.rate = rate
      stage.warp *= Math.pow(0.16, dt); stage.glitch *= Math.pow(0.012, dt); if (grab !== null) held0 += dt
      spin *= Math.pow(0.15, dt); turn += spin * dt
      if (grab === null) turn += (Math.sin(clock * 0.4) * 0.5 - turn) * dt * 0.8
      // Watch the pace: a device that cannot keep up gets a lighter picture, then half the pictures.
      if (!full && level < 2 && (since += dt) > 1.6) { since = 0; if (rate < 42) { holo!.ease(++level); stage.live.points = holo!.count } }
      held += dt
      if (level === 2 && rate < 48 && held < 0.055) return
      paint(Math.min(0.08, held)); held = 0
    }
    const wake = () => { if (!raf && holo && !still && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    const change = () => { if (!holo) return; if (!stage.arriving) holo.show(scene().shape, still); if (still) paint(1) }
    const fit = () => { holo?.size(); if (still) paint(1) }
    const land = () => { if (gone || !stage.arriving) return; stage.arriving = false; document.documentElement.classList.remove('arriving'); stage.warp = 0.7; stage.glitch = 1; holo?.show(stage.now.shape) }
    if (stage.arriving) { session.set('arrived', '1'); window.setTimeout(land, 3400) } else document.documentElement.classList.remove('arriving')
    const id = window.setTimeout(() => void import('./hologram').then(({ createHologram }) => {
      if (gone) return
      try { holo = createHologram(el, isLite() ? 9000 : 18000) } catch { holo = null }
      if (!holo) return
      holo.size(); if (holo.weak && !full) { level = 2; holo.ease(2) }
      stage.live.points = holo.count; el.dataset.on = ''; 
      // First visit to the homepage: fly in, spell the name, then become the console.
      if (stage.arriving) { stage.warp = 1; holo.show('name'); window.setTimeout(land, 2300) } else holo.show(stage.now.shape, still)
      if (still) paint(1); else wake()
    }), 60)
    const point = (e: PointerEvent): [number, number] => [e.clientX - window.innerWidth / 2, window.innerHeight / 2 - e.clientY]
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { hand = point(e); leanX = (e.clientX / window.innerWidth - 0.5) * 1.4; leanY = (0.5 - e.clientY / window.innerHeight) * 1.4; const r = document.documentElement.style; r.setProperty('--lx', leanX.toFixed(3)); r.setProperty('--ly', leanY.toFixed(3)) } else hand = [1e5, 1e5]; if (grab !== null) { const d = e.clientX - grab; if (Math.abs(d) > 3) held0 = Math.min(held0, 0.27); grab = e.clientX; turn += d * 0.007; spin = d * 0.25 } }
    const down = (e: PointerEvent) => { if ((e.target as Element).closest('a, button, input, textarea, .demo, .free')) return; grab = e.clientX; held0 = 0; land(); const p = point(e); if (Math.hypot(p[0] - x.value, p[1] - y.value) < size.value * 1.5) wave = [p[0], p[1], 0] }
    const up = () => { if (grab !== null && held0 > 0.5) { stage.glitch = 0.8; sound.play('open') } grab = null; held0 = 0 }
    const lean = (e: DeviceOrientationEvent) => { if (e.gamma === null || e.beta === null) return; leanX += (Math.max(-1, Math.min(1, e.gamma / 28)) - leanX) * 0.15; leanY += (Math.max(-1, Math.min(1, (e.beta - 45) / 28)) - leanY) * 0.15 }
    window.addEventListener('deviceorientation', lean, { passive: true }); window.addEventListener('keydown', land)
    const hide = () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0 } else wake() }
    const scroll = () => { if (still) paint(1) }
    stage.listeners.add(change)
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', down, { passive: true }); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('resize', fit); window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', hide)
    return () => {
      gone = true; window.clearTimeout(id); cancelAnimationFrame(raf); stage.listeners.delete(change)
      window.removeEventListener('deviceorientation', lean); window.removeEventListener('keydown', land); window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('resize', fit); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', hide)
    }
  }, [])
  return <canvas ref={ref} className="holo" aria-hidden="true" />
}
