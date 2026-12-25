import { useRef, useState } from 'react'
import { MLink } from '@/app/morph'
import { Monitor } from '@/console/Monitor'
import { Decode, Pane } from '@/console/Pane'
import { Reel, Status } from '@/console/Reel'
import { useStage } from '@/console/stage'
import { projects } from '@/data/projects'
import { demos } from '@/demos'
import { useTilt } from '@/motion/useTilt'

export default function Work() {
  const [on, setOn] = useState(0), grid = useRef<HTMLDivElement>(null)
  useTilt(grid, '.work')
  useStage(projects[on].shape, projects[on].colour, { size: 0.24, y: 0.16, x: 0.27, phone: { x: 0.29, y: 0.345, size: 0.17 } })
  return (
    <main id="main" className="wrap page">
      <section className="page-top short"><Decode text="Work" /><p className="lead">Seven projects, from a rescue platform to a planet that fits in a pocket. Open one to see how it works.</p></section>
      <div ref={grid} className="works">{projects.map((p, i) => {
        const Live = demos[p.slug]
        return (
          <Pane as="article" key={p.slug} className="work" delay={i * 120} data-project={p.slug} onPointerEnter={() => setOn(i)}>
            {Live ? <Monitor><Live auto /></Monitor> : <Reel shots={p.screenshots} />}
            <div className="work-copy"><Status p={p} /><h2><MLink to={`/work/${p.slug}`}>{p.name}</MLink></h2><p className="work-kind">{p.kind}</p><p>{p.summary}</p><ul className="tags" aria-label="Built with">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul><span className="button" aria-hidden="true">Open case study</span></div>
          </Pane>
        )
      })}</div>
      <p className="quiet note">Safe Paws and CODEX7 show small working demos with sample data, made for this site. The others are captures of the real apps.</p>
    </main>
  )
}
