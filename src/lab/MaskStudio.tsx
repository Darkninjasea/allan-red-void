import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { asset, isLite, prefersStill } from '@/lib/env'
import type { MaskScene } from './mask/MaskScene'

const start = { explode: 0, turn: -20, light: 0, power: 100, wire: false, tint: '#ff2246' }
const tints = [['Red', '#ff2246'], ['Ice', '#2fb4ff'], ['Amber', '#ff8a14'], ['Acid', '#5dff3a']]

const limit = (n: number) => Math.round(Math.max(-180, Math.min(180, n)))

export default function MaskStudio() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<MaskScene>(null)
  const drag = useRef<{ x: number; turn: number; lx: number; t: number; speed: number } | null>(null)
  const [v, set] = useState(start)
  const [status, setStatus] = useState<'loading' | 'ready' | 'none'>('loading')

  useEffect(() => {
    const el = canvas.current!
    let live = true
    const size = new ResizeObserver(() => scene.current?.resize())
    const seen = new IntersectionObserver(([e]) => scene.current?.play(e.isIntersecting))
    void import('./mask/MaskScene').then(({ MaskScene: Scene }) => {
      if (!live) return
      scene.current = new Scene(el, { lite: isLite(), still: prefersStill() })
      setStatus('ready'); size.observe(el); seen.observe(el)
    }).catch(() => { if (live) setStatus('none') })
    return () => { live = false; size.disconnect(); seen.disconnect(); scene.current?.dispose(); scene.current = null }
  }, [])

  useEffect(() => {
    const s = scene.current
    if (!s) return
    Object.assign(s.state, { explode: v.explode / 75, turn: (v.turn / 180) * Math.PI, light: (v.light / 180) * Math.PI })
    s.setPower(v.power / 100); s.setTint(v.tint); s.setWire(v.wire)
  }, [v, status])

  const down = (e: PointerEvent) => { drag.current = { x: e.clientX, turn: v.turn, lx: e.clientX, t: e.timeStamp, speed: 0 }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    if (!drag.current) {
      // Left alone, it watches the pointer.
      const b = e.currentTarget.getBoundingClientRect(), s = scene.current
      if (s && e.pointerType === 'mouse') { s.state.lookX = ((e.clientX - b.left) / b.width) * 2 - 1; s.state.lookY = ((e.clientY - b.top) / b.height) * 2 - 1 }
      return
    }
    const d = drag.current, dt = Math.max(8, e.timeStamp - d.t)
    d.speed = d.speed * 0.5 + ((e.clientX - d.lx) / dt) * 0.5; d.lx = e.clientX; d.t = e.timeStamp
    set({ ...v, turn: limit(d.turn + (e.clientX - d.x) * 0.5) })
  }
  // Let go while moving and it carries on, like a real object would.
  const up = () => { const d = drag.current; drag.current = null; if (d && Math.abs(d.speed) > 0.05) set({ ...v, turn: limit(v.turn + d.speed * 70) }) }
  const leave = () => { if (scene.current) Object.assign(scene.current.state, { lookX: 0, lookY: 0 }) }
  const slider = (key: 'explode' | 'turn' | 'light' | 'power', label: string, min: number, max: number) => (
    <label className="slider"><span>{label}</span><input type="range" min={min} max={max} value={v[key]} onChange={(e) => set({ ...v, [key]: Number(e.target.value) })} /></label>
  )
  return (
    <div className="studio">
      <div className="studio-stage">
        {status === 'none'
          ? <img src={asset('mask-cutout.webp')} alt="The mask: a horned cyber helmet with a glowing visor" width="1100" height="1300" />
          : <canvas ref={canvas} role="img" aria-label="3D mask: a horned cyber helmet with a glowing visor" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={leave} onPointerCancel={() => { drag.current = null }} />}
        {status === 'loading' && <p role="status">Loading the 3D mask</p>}
      </div>
      {status === 'none' ? <p>Your browser cannot show 3D, so this is a still image.</p> : (
        <div className="studio-controls">
          {slider('explode', 'Take apart', 0, 100)}{slider('turn', 'Turn', -180, 180)}{slider('light', 'Move the light', -120, 120)}{slider('power', 'Power', 0, 150)}
          <fieldset className="tints"><legend>Light</legend>{tints.map(([name, c]) => <button key={c} type="button" aria-pressed={v.tint === c} style={{ '--t': c } as React.CSSProperties} onClick={() => set({ ...v, tint: c })}>{name}</button>)}</fieldset>
          <div className="row"><button type="button" className="button plain" aria-pressed={v.wire} onClick={() => set({ ...v, wire: !v.wire })}>{v.wire ? 'Show metal' : 'Show wireframe'}</button><button type="button" className="link" onClick={() => set(start)}>Reset</button></div>
        </div>
      )}
    </div>
  )
}
