import { Suspense } from 'react'
import { useParams } from 'react-router'
import { MLink } from '@/app/morph'
import { Decode, Pane, Title } from '@/console/Pane'
import { Quote } from '@/console/Quote'
import { Screens, Status } from '@/console/Reel'
import { useStage } from '@/console/stage'
import { findProject, projects, type Project } from '@/data/projects'
import { demos } from '@/demos'
import NotFound from './NotFound'

function Study({ p }: { p: Project }) {
  useStage(p.shape, p.colour)
  const next = projects[(projects.indexOf(p) + 1) % projects.length], Try = demos[p.slug]
  return (
    <main id="main" className="wrap page case" data-project={p.slug}>
      <header className="page-top">
        <Decode text={p.name} /><p className="lead">{p.slogan ? `${p.kind}. “${p.slogan}”` : `${p.kind}.`}</p>
        <Pane as="section" className="facts" delay={200}><dl>
          <div><dt>Built with</dt><dd>{p.tech.join(', ')}</dd></div><div><dt>Status</dt><dd><Status p={p} /> <span className="status-more">{p.status}</span></dd></div>
          {p.madeWith && <div><dt>Made by</dt><dd>{p.madeWith}</dd></div>}
          {p.liveUrl && <div><dt>Live</dt><dd><a href={p.liveUrl} target="_blank" rel="noreferrer">Visit {p.name}</a></dd></div>}
        </dl></Pane>
      </header>
      <div className="grid">
        <Pane as="section"><h2>The problem</h2><p>{p.problem}</p></Pane>
        <Pane as="section" className="lit" delay={120}><h2>The solution</h2><p>{p.solution}</p></Pane>
      </div>
      <Quote text={p.line} />
      {p.screenshots.length > 0 && <section><Title>The real app</Title>
        <Screens shots={p.screenshots} />
        {p.liveUrl && <a className="button" href={p.liveUrl} target="_blank" rel="noreferrer">Open {p.name}</a>}
      </section>}
      {Try && <section className="try"><Title>Try it</Title>
        <p>{p.screenshots.length ? 'A small working version with sample data. Nothing you do here is saved.' : 'A small working version I made for this page, with sample data. It shows the idea, not the original screens, and nothing you do is saved.'}</p>
        <Suspense fallback={<div className="demo-wait" role="status">Loading the demo</div>}><div className="monitor big"><Try /></div></Suspense>
      </section>}
      <section><Title>{p.flowTitle}</Title>
        <ol className="chain" style={{ '--n': p.flow.length } as React.CSSProperties}>{p.flow.map((f, i) => <Pane as="li" key={f.name} delay={i * 110} style={{ '--i': i } as React.CSSProperties}><i aria-hidden="true">{i + 1}</i><b>{f.name}</b><p>{f.note}</p></Pane>)}</ol>
      </section>
      <section><Title>Main functions</Title><ul className="cells">{p.features.map((f, i) => <Pane as="li" key={f.name} delay={(i % 3) * 80}><b>{f.name}</b><p>{f.note}</p></Pane>)}</ul></section>
      <div className="grid">
        <Pane as="section"><h2>How it is built</h2><ol className="lines">{p.process.map((s) => <li key={s.name}><b>{s.name}</b><p>{s.note}</p></li>)}</ol></Pane>
        <Pane as="section" delay={120}><h2>Technical challenges</h2><ul className="lines">{p.challenges.map((s) => <li key={s.name}><b>{s.name}</b><p>{s.note}</p></li>)}</ul></Pane>
      </div>
      <Pane className="next" data-project={next.slug}><MLink to={`/work/${next.slug}`}><span>Next project</span><b>{next.name}</b><span>{next.kind}</span></MLink></Pane>
    </main>
  )
}

export default function CaseStudy() {
  const p = findProject(useParams().slug)
  return p ? <Study key={p.slug} p={p} /> : <NotFound />
}
