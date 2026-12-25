import { useEffect, useRef } from 'react'
import { prefersStill } from '@/lib/env'

export default function Needles() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!, c = canvas.getContext('2d')!, still = prefersStill()
    let w = 0, h = 0, raf = 0, on = false, px = 0, py = 0, tx = 0, ty = 0, wave: { x: number; y: number; t: number } | null = null
    const draw = (now: number) => {
      px += (tx - px) * (still ? 1 : 0.12); py += (ty - py) * (still ? 1 : 0.12)
      c.clearRect(0, 0, w, h)
      const gap = w < 600 ? 26 : 36, len = gap * 0.36
      for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) {
        const a = Math.atan2(py - y, px - x)
        let lift = 0
        if (wave) { const d = Math.hypot(x - wave.x, y - wave.y) - (now - wave.t) * 0.7; lift = Math.exp(-(d * d) / 2600) }
        const near = Math.max(0, 1 - Math.hypot(px - x, py - y) / 190)
        const r = a + lift * Math.PI, l = len * (1 + lift * 0.6)
        c.strokeStyle = near > 0.02 || lift > 0.25 ? '#ff4766' : '#d9d5df'; c.lineWidth = 2 + near * 2.5 + lift * 2
        c.beginPath(); c.moveTo(x - Math.cos(r) * l, y - Math.sin(r) * l); c.lineTo(x + Math.cos(r) * l, y + Math.sin(r) * l); c.stroke()
      }
      if (wave && (now - wave.t) * 0.7 > Math.hypot(w, h) + 200) wave = null
    }
    const loop = (t: number) => { draw(t); raf = on ? requestAnimationFrame(loop) : 0 }
    const size = () => {
      const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2)
      w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; c.setTransform(d, 0, 0, d, 0, 0)
      if (!tx) { tx = px = w * 0.68; ty = py = h * 0.4 }
      draw(performance.now())
    }
    const move = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (still) draw(0) }
    const down = (e: PointerEvent) => { move(e); if (!still) wave = { x: tx, y: ty, t: performance.now() } }
    const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { on = e.isIntersecting && !still; if (on && !raf) raf = requestAnimationFrame(loop) })
    ro.observe(canvas); io.observe(canvas); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerdown', down)
    return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerdown', down) }
  }, [])
  return <canvas ref={ref} className="needles" role="img" aria-label="A field of short lines that all point towards the cursor" />
}
