import { MLink } from '@/app/morph'
import { Decode, Pane, Title } from '@/console/Pane'
import { colours, useStage } from '@/console/stage'
import { journey, type Stage } from '@/data/journey'
import { site } from '@/data/site'
import { ageFrom } from '@/lib/env'

const stages: { id: Stage; name: string; note: string }[] = [{ id: 'completed', name: 'Done', note: 'Finished work' }, { id: 'ongoing', name: 'Now', note: 'In progress' }, { id: 'planned', name: 'Next', note: 'Only planned' }]

export default function About() {
  useStage('mask', colours.red, { x: 0.25, y: 0.02, size: 0.33, phone: { y: 0.24, size: 0.3 } })
  const p = site.person
  const facts = [['Full name', p.fullName], ['Age', String(ageFrom(p.birthday))], ['Born', new Date(`${p.birthday}T12:00:00`).toLocaleDateString('en-US', { dateStyle: 'long' })], ['Based in', p.location], ['Direction', p.direction], ['Experience', p.experience]]
  return (
    <main id="main" className="wrap page">
      <section className="page-top">
        <Decode text="I learn by building things I can’t build yet" />
        <p className="lead">I am an aspiring developer who enjoys turning ideas into functional, creative digital experiences.</p>
      </section>
      <div className="grid about">
        <Pane as="section" className="facts"><h2>Personal file</h2>{site.portrait && <img src={site.portrait.src} alt={site.portrait.alt} />}<dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></Pane>
        <Pane as="section" delay={120}><h2>What drives me</h2><p>I am interested in websites, applications, automation, artificial intelligence, UI/UX design and experimental technology. I keep learning by exploring tools I do not know and taking on ambitious projects.</p><p>I believe development is more than writing code. It is about creativity, experimentation, problem-solving, and turning imagination into reality.</p></Pane>
      </div>
      <section><Title>My journey so far</Title>
        <div className="log">{stages.map((s, k) => (
          <Pane as="section" key={s.id} data-stage={s.id} delay={k * 140}><h3>{s.name}</h3><p className="quiet">{s.note}</p>
            <ol>{journey.filter((j) => j.stage === s.id).map((j) => <li key={j.title}><b>{j.title}</b>{j.when && <time>{j.when}</time>}<p>{j.body}</p>{j.challenge && <p>The challenge: {j.challenge.charAt(0).toLowerCase() + j.challenge.slice(1)}</p>}{j.to && <MLink className="link" to={j.to}>{j.linkText}</MLink>}</li>)}</ol>
          </Pane>
        ))}</div>
      </section>
    </main>
  )
}
