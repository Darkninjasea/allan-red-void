import { Decode, Pane, Title } from '@/console/Pane'
import { colours, useStage } from '@/console/stage'
import { Suspense, useEffect, useRef, useState } from 'react'
import { experiments, nextExperiments, type Experiment } from '@/lab/registry'

function Piece({ item }: { item: Experiment }) {
  const ref = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '300px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <section ref={ref} id={item.id} className="piece" aria-labelledby={`${item.id}-name`}>
      <div className="piece-copy"><h2 id={`${item.id}-name`}>{item.name}</h2><p>{item.note}</p><p className="quiet">{item.madeWith}</p></div>
      <div className="piece-view free">{near && <Suspense fallback={<p role="status">Loading</p>}><item.View /></Suspense>}</div>
    </section>
  )
}

export default function Lab() {
  useStage('atom', colours.orange, { size: 0.27, phone: { y: 0.27, size: 0.27 } })
  return (
    <main id="main" className="wrap page">
      <section className="page-top"><Decode text="Lab" /><p className="lead">Small experiments I make to understand something. They all run live, so try them.</p></section>
      {experiments.map((e) => <Piece key={e.id} item={e} />)}
      <section><Title>Not started yet</Title><ul className="cells">{nextExperiments.map((c) => <Pane as="li" key={c.name}><b>{c.name}</b><p>{c.note}</p></Pane>)}</ul></section>
    </main>
  )
}
