import { useState } from 'react'
import { MLink } from '@/app/morph'
import { Monitor } from '@/console/Monitor'
import { Decode, Pane } from '@/console/Pane'
import { colours, useStage } from '@/console/stage'
import { projects } from '@/data/projects'
import { demos } from '@/demos'

export default function Work() {
  const [on, setOn] = useState(0)
  useStage(on ? 'book' : 'paw', on ? colours.green : colours.amber, { size: 0.24, y: 0.16, x: 0.27, phone: { x: 0.29, y: 0.345, size: 0.17 } })
  return (
    <main id="main" className="wrap page">
      <section className="page-top short"><Decode text="Work" /><p className="lead">Two systems, each with its own database, server and interface. Both screens below are running live.</p></section>
      <div className="works">{projects.map((p, i) => {
        const Live = demos[p.slug]
        return (
          <Pane as="article" key={p.slug} className="work" delay={i * 120} data-project={p.slug} onPointerEnter={() => setOn(i)}>
            <Monitor><Live auto /></Monitor>
            <div className="work-copy"><h2><MLink to={`/work/${p.slug}`}>{p.name}</MLink></h2><p className="work-kind">{p.kind}</p><p>{p.summary}</p><ul className="tags" aria-label="Built with">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul><span className="button" aria-hidden="true">Open case study</span></div>
          </Pane>
        )
      })}</div>
      <p className="quiet note">The screens are small working demos with sample data, made for this site.</p>
    </main>
  )
}
