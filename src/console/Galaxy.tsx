import { useEffect, useRef, useState } from 'react'
import { skills } from '@/data/skills'
import { glow as light } from '@/lib/glow'
import { prefersStill } from '@/lib/env'

type Place = 'Safe Paws' | 'CODEX7' | 'This site'
type V = [number, number, number]
const hubs: { name: Place; at: V; colour: string }[] = [
  { name: 'Safe Paws', at: [-0.92, 0.3, 0.1], colour: '#ffb52e' }, { name: 'CODEX7', at: [0.86, 0.42, -0.2], colour: '#3fd6a0' }, { name: 'This site', at: [0.06, -0.72, 0.3], colour: '#ff4766' },
]
const tools = skills.flatMap((g) => g.tech)

/** Each tool settles near the projects that use it, and all of them keep their distance. Same result every time. */
const stars: V[] = (() => {
  const p = tools.map((t, i) => { const used = hubs.filter((h) => t.usedIn.includes(h.name)), a = i * 2.4; return (used.length ? [0, 1, 2].map((k) => used.reduce((s, h) => s + h.at[k], 0) / used.length + [Math.cos(a), Math.sin(a), Math.sin(a * 2)][k] * 0.3) : [Math.cos(a) * 1.5, Math.sin(a) * 1.05, Math.sin(a * 1.7) * 0.6]) as V })
  for (let n = 0; n < 260; n++) p.forEach((v, i) => {
    const used = hubs.filter((h) => tools[i].usedIn.includes(h.name)), f: V = [0, 0, 0]
    ;[...p.filter((_, j) => j !== i), ...hubs.map((h) => h.at)].forEach((o) => { const d = v.map((x, k) => x - o[k]), l = Math.hypot(d[0], d[1] * 1.7, d[2] * 0.6) + 0.01; if (l < 0.84) d.forEach((x, k) => { f[k] += (x / l) * (0.84 - l) * [0.1, 0.17, 0.06][k] }) })
    for (const h of used) h.at.forEach((x, k) => { f[k] += ((x - v[k]) * 0.018) / used.length })
    f.forEach((x, k) => { v[k] = Math.max([-1.6, -1.15, -0.8][k], Math.min([1.6, 1.15, 0.8][k], v[k] + x)) })
  })
  return p
})()

/** Skills as a small star system: three projects, and every tool tied to the ones that use it. The table below covers every project in words. */
export function Galaxy() {
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const [pick, setPick] = useState<Place | null>(null), chosen = useRef(pick)
  useEffect(() => { chosen.current = pick }, [pick])
  useEffect(() => {
    const el = root.current!, cv = canvas.current!, c = cv.getContext('2d')!, still = prefersStill()
    const names = [...el.querySelectorAll<HTMLElement>('.star')], homes = [...el.querySelectorAll<HTMLElement>('.hub')]
    let w = 0, h = 0, raf = 0, last = 0, on = false, t = 0, turn = 0.2, spin = 0, tilt = 0.12, hold: { x: number; y: number } | null = null, sx = 0, sy = 0
    const glow = hubs.map(() => 1), dodge = stars.map(() => 0)
    const put = (v: V): [number, number, number] => {
      const x = v[0] * Math.cos(turn) + v[2] * Math.sin(turn), z0 = v[2] * Math.cos(turn) - v[0] * Math.sin(turn), y = v[1] * Math.cos(tilt) - z0 * Math.sin(tilt), z = z0 * Math.cos(tilt) + v[1] * Math.sin(tilt), d = 4.4 / (4.4 - z)
      return [w / 2 + x * d * sx, h / 2 - y * d * sy, d]
    }
    const draw = (dt: number) => {
      t += dt; c.clearRect(0, 0, w, h); c.globalCompositeOperation = 'lighter'
      const hub = hubs.map((q) => put(q.at)), star = stars.map((v, i) => put([v[0], v[1] + Math.sin(t * 0.8 + i) * 0.025, v[2]]))
      // A name never hides behind a project: it slides above or below it.
      star.forEach((p, i) => {
        let want = 0
        hub.forEach(([x, y], k) => {
          const near = (homes[k].offsetWidth + names[i].offsetWidth) / 2 + 4, room = homes[k].offsetHeight / 2 + 20, gap = p[1] + 20 - y
          if (Math.abs(p[0] - x) < near && Math.abs(gap) < room) want = (gap < 0 ? -room : room) - gap
        })
        dodge[i] += (want - dodge[i]) * Math.min(1, dt * 5 || 1); p[1] += dodge[i]
      })
      // Neither do two names share one spot.
      for (let i = 0; i < star.length; i++) for (let j = i + 1; j < star.length; j++) { const a = star[i], b = star[j], gap = b[1] - a[1]; if (Math.abs(a[0] - b[0]) < (names[i].offsetWidth + names[j].offsetWidth) / 2 + 6 && Math.abs(gap) < 25) { const push = (25 - Math.abs(gap)) / 2, s = gap < 0 ? -1 : 1; a[1] -= push * s; b[1] += push * s } }
      hubs.forEach((q, i) => { glow[i] += ((chosen.current === null || chosen.current === q.name ? 1 : 0.1) - glow[i]) * Math.min(1, dt * 7 || 1) })
      const lit = tools.map(() => 0)
      hubs.forEach((q, k) => tools.forEach((tool, i) => {
        if (!tool.usedIn.includes(q.name)) return
        lit[i] = Math.max(lit[i], glow[k])
        const [x0, y0] = hub[k], [x1, y1, d] = star[i], mx = (x0 + x1) / 2 + (y1 - y0) * 0.13, my = (y0 + y1) / 2 - (x1 - x0) * 0.13
        const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, q.colour); g.addColorStop(1, 'rgb(255 255 255 / 0.35)')
        c.strokeStyle = g; c.globalAlpha = glow[k] * 0.8 * d; c.lineWidth = 1.6 * d; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke()
        const u = (t * 0.32 + i * 0.27 + k * 0.4) % 1, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u, px = a * x0 + b * mx + e * x1, py = a * y0 + b * my + e * y1, r = 9 * d
        c.globalAlpha = glow[k] * Math.sin(u * Math.PI); c.drawImage(light(q.colour, 0.25), px - r, py - r, r * 2, r * 2)
      }))
      hub.forEach(([x, y, d], k) => { const r = 118 * d * (1 + 0.05 * Math.sin(t * 1.7 + k)); c.globalAlpha = 0.34 * glow[k]; c.drawImage(light(hubs[k].colour, 0), x - r, y - r, r * 2, r * 2); homes[k].style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.86 + (d - 0.8) * 0.45).toFixed(3)})` })
      star.forEach(([x, y, d], i) => {
        const free = tools[i].usedIn.length === 0, power = free ? (chosen.current ? 0.12 : 0.8) : lit[i]
        c.globalAlpha = power; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3.2 * d, 0, 7); c.fill()
        const s = names[i].style, half = names[i].offsetWidth / 2 + 4; s.transform = `translate(-50%, 9px) translate(${Math.max(half, Math.min(w - half, x)).toFixed(1)}px, ${y.toFixed(1)}px)`; s.opacity = String(Math.max(0.16, Math.min(1, power)).toFixed(2)); s.zIndex = String(Math.round(d * 10))
      })
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'
    }
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!hold) { spin *= Math.pow(0.2, dt); turn += spin * dt + (Math.sin(t * 0.22) * 0.5 - turn) * dt * 0.5; tilt += (0.12 - tilt) * dt * 0.8 }
      draw(dt); raf = on ? requestAnimationFrame(loop) : 0
    }
    const size = new ResizeObserver(() => { w = el.clientWidth; h = el.clientHeight; const d = Math.min(devicePixelRatio, 2); cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); sx = Math.min(w * 0.27, 430); sy = h * (w < 600 ? 0.37 : 0.32); draw(0) })
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting && !still; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(loop) } })
    size.observe(el); seen.observe(el)
    const down = (e: PointerEvent) => { if (!still) hold = { x: e.clientX, y: e.clientY } }
    const move = (e: PointerEvent) => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; hold = { x: e.clientX, y: e.clientY }; turn += dx * 0.006; spin = dx * 0.22; tilt = Math.max(-0.6, Math.min(0.7, tilt + dy * 0.004)) }
    const up = () => { hold = null }
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    el.dataset.ready = ''
    const again = () => { if (still) draw(1) }
    el.addEventListener('click', again)
    return () => { on = false; cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('click', again); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [])
  const list = pick ? tools.filter((t) => t.usedIn.includes(pick)).map((t) => t.name) : []
  return (
    <div className="galaxy-wrap">
      <div ref={root} className="galaxy free">
        <canvas ref={canvas} aria-hidden="true" />
        <div aria-hidden="true">{tools.map((t) => <span key={t.name} className="star">{t.name}</span>)}</div>
        <div role="group" aria-label="Show the tools of one project">{hubs.map((h) => <button key={h.name} type="button" className="hub" style={{ '--hub': h.colour } as React.CSSProperties} aria-pressed={pick === h.name} onClick={() => setPick(pick === h.name ? null : h.name)}>{h.name}</button>)}</div>
      </div>
      <p className="galaxy-say" aria-live="polite">{pick ? `${pick} uses ${list.slice(0, -1).join(', ')} and ${list.at(-1)}.` : 'Press a project to see what it is made of. Drag to turn the map.'}</p>
    </div>
  )
}
