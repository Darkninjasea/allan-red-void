import { useEffect, useRef, useState } from 'react'
import { skills } from '@/data/skills'
import { prefersStill } from '@/lib/env'

const items = skills.flatMap((g) => g.tech.map((t) => ({ name: t.name, note: t.note, state: t.exploring ? 'Exploring' : 'In use' })))

/** Every tool is a plate with weight. They fall in, pile up, and can be picked up and thrown. */
export default function Pile() {
  const box = useRef<HTMLUListElement>(null)
  const [pick, setPick] = useState(items[0].name), [run, setRun] = useState(0)
  useEffect(() => {
    if (prefersStill()) return
    const el = box.current!
    let stop: (() => void) | undefined, gone = false
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); void import('./pile-physics').then(({ pour }) => { if (!gone) stop = pour(el) }) }, { threshold: 0.25 })
    io.observe(el)
    return () => { gone = true; io.disconnect(); stop?.() }
  }, [run])
  const now = items.find((i) => i.name === pick)!
  return (
    <div className="pile">
      <ul ref={box} className="bin" key={run}>{items.map((i) => <li key={i.name}><button type="button" className="chip" aria-pressed={pick === i.name} onClick={() => setPick(i.name)}>{i.name}</button></li>)}</ul>
      <div className="pile-foot"><p aria-live="polite"><b>{now.name}</b> {now.note} {now.state}.</p><button type="button" className="button plain again" onClick={() => setRun(run + 1)}>Drop them again</button></div>
    </div>
  )
}
