import { nextTech, skills } from '@/data/skills'
import { Galaxy } from '@/console/Galaxy'
import { Decode, Pane, Title } from '@/console/Pane'
import { colours, useStage } from '@/console/stage'

const places = ['Safe Paws', 'CODEX7', 'This site'] as const

export default function Skills() {
  useStage('layers', colours.blue, { size: 0.27, phone: { y: 0.27, size: 0.26 } })
  return (
    <main id="main" className="wrap page">
      <section className="page-top"><Decode text="Skills" /><p className="lead">No percentages, because they would be made up. This is what I use, what I am still exploring, and the project where you can see it.</p></section>
      <Galaxy />
      <Pane as="section" className="matrix">
        <table>
          <thead><tr><th scope="col">Technology</th>{places.map((p) => <th key={p} scope="col">{p}</th>)}<th scope="col">Level</th></tr></thead>
          {skills.map((g) => (
            <tbody key={g.id}>
              <tr><th colSpan={5} scope="rowgroup">{g.name}</th></tr>
              {g.tech.map((t) => <tr key={t.name}><th scope="row">{t.name}<span>{t.note}</span></th>{places.map((p) => <td key={p}>{t.usedIn.includes(p) ? <i role="img" aria-label="Used" /> : <span className="hidden">Not used</span>}</td>)}<td>{t.exploring ? 'Exploring' : 'In use'}</td></tr>)}
            </tbody>
          ))}
        </table>
      </Pane>
      <section><Title>What I want to learn next</Title><ul className="cells">{nextTech.map((t, i) => <Pane as="li" key={t.name} delay={i * 80}><b>{t.name}</b><p>{t.note}</p></Pane>)}</ul></section>
    </main>
  )
}
