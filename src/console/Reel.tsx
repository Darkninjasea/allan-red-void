import { useEffect, useRef, useState } from 'react'
import type { Project } from '@/data/projects'
import { asset, prefersStill } from '@/lib/env'

export const stages = { live: 'Live', building: 'In progress', working: 'Working', built: 'Built' } as const
/** A small light and a word: how far a project is. */
export const Status = ({ p }: { p: Project }) => <span className="status" data-stage={p.stage}><i aria-hidden="true" />{stages[p.stage]}</span>

/** The real screens of one project, changing by themselves while they are in view. */
export function Reel({ shots }: { shots: Project['screenshots'] }) {
  const ref = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [all, setAll] = useState(false)
  useEffect(() => {
    if (prefersStill() || shots.length < 2) return
    let id = 0
    const io = new IntersectionObserver(([e]) => { window.clearInterval(id); if (e.isIntersecting) { setAll(true); id = window.setInterval(() => { if (!document.hidden) setAt((n) => (n + 1) % shots.length) }, 3600) } }, { threshold: 0.35 })
    io.observe(ref.current!)
    return () => { io.disconnect(); window.clearInterval(id) }
  }, [shots])
  return (
    <div ref={ref} className="monitor still reel" aria-hidden="true">
      {(all ? shots : shots.slice(0, 1)).map((s, i) => <img key={s.src} src={asset(s.src)} alt="" width={s.width} height={s.height} loading="lazy" data-on={i === at || undefined} />)}
      {shots.length > 1 && <ol>{shots.map((s, i) => <li key={s.src} data-on={i === at || undefined} />)}</ol>}
    </div>
  )
}

/** Screens that open to full size. Arrow keys and swipes move between them; Escape closes. */
export function Screens({ shots }: { shots: Project['screenshots'] }) {
  const box = useRef<HTMLDialogElement>(null), [at, setAt] = useState(0), from = useRef<number | null>(null)
  const go = (d: number) => setAt((n) => (n + d + shots.length) % shots.length), now = shots[at]
  return (
    <>
      <div className="shots">{shots.map((f, i) => (
        <figure key={f.src} className="shot"><button type="button" aria-label={`Enlarge: ${f.alt}`} onClick={() => { setAt(i); box.current!.showModal() }}><img src={asset(f.src)} alt="" width={f.width} height={f.height} loading="lazy" /><span aria-hidden="true">Enlarge</span></button><figcaption>{f.alt}</figcaption></figure>
      ))}</div>
      <dialog ref={box} className="viewer free" aria-label="Screen, full size" onClick={(e) => { if (e.target === box.current) box.current.close() }} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}
        onPointerDown={(e) => { from.current = e.clientX }} onPointerUp={(e) => { const d = from.current === null ? 0 : e.clientX - from.current; from.current = null; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
        <img key={now.src} src={asset(now.src)} alt={now.alt} width={now.width} height={now.height} draggable={false} />
        <div className="viewer-bar"><p aria-live="polite">{now.alt}</p><div className="row">{shots.length > 1 && <><button type="button" className="button plain" onClick={() => go(-1)}>Previous</button><button type="button" className="button plain" onClick={() => go(1)}>Next</button></>}<button type="button" className="button" onClick={() => box.current!.close()}>Close</button></div></div>
      </dialog>
    </>
  )
}
