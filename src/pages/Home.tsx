import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { MLink } from '@/app/morph'
import { Decode, Pane } from '@/console/Pane'
import type { ShapeName } from '@/console/shapes'
import { sound } from '@/console/sound'
import { colours, setStage, stage } from '@/console/stage'
import { projects, type Project } from '@/data/projects'
import { site } from '@/data/site'
import { skills } from '@/data/skills'
import { experiments } from '@/lab/registry'
import { Status } from '@/console/Reel'
import { asset, prefersStill } from '@/lib/env'

interface Entry { id: string; name: string; hint: string; shape: ShapeName; tint: string; title: string; text: string; facts: [string, string][]; to: string; go: string; work?: Project }
const p = site.person, tools = skills.flatMap((g) => g.tech)
const entries: Entry[] = [
  { id: 'allan', name: 'Allan', hint: 'Who I am', shape: 'mask', tint: colours.red, title: 'Creative developer', text: 'I am learning the full stack by building it. I make web systems that people use to keep track of things.', facts: [['Direction', p.direction], ['Experience', p.experience], ['Based in', p.location]], to: '/about', go: 'About me' },
  ...projects.map((w): Entry => ({ id: w.slug, name: w.name, hint: w.hint, shape: w.shape, tint: w.colour, title: w.slogan ?? w.kind, text: w.summary, facts: [['Built with', w.tech.join(', ')]], to: `/work/${w.slug}`, go: `Open ${w.name}`, work: w })),
  { id: 'skills', name: 'Skills', hint: 'What I build with', shape: 'layers', tint: colours.blue, title: 'Interface, server, data', text: 'The three layers of a full-stack system, and the tools I use on each of them.', facts: [['In use', tools.filter((t) => !t.exploring).map((t) => t.name).slice(0, 7).join(', ')], ['Exploring', tools.filter((t) => t.exploring).map((t) => t.name).join(', ')]], to: '/skills', go: 'Open the skills map' },
  { id: 'lab', name: 'Lab', hint: 'Experiments you can play with', shape: 'atom', tint: colours.orange, title: 'Made to understand something', text: 'Small live experiments. Take my mask apart, throw some glass, bend a word.', facts: [['Running', experiments.map((e) => e.name).join(', ')]], to: '/lab', go: 'Enter the lab' },
  { id: 'contact', name: 'Contact', hint: 'Write to me', shape: 'letter', tint: colours.red, title: 'Tell me about your project', text: 'A project, a collaboration, an opportunity, or a question about my work.', facts: [['Email', site.email]], to: '/contact', go: 'Write a message' },
]

/** The whole homepage is one screen: choose on the left, see it in the middle, read about it on the right. */
export default function Home() {
  const [at, setAt] = useState(0), touched = useRef(false), list = useRef<HTMLDivElement>(null), swipe = useRef<{ x: number; y: number } | null>(null)
  const now = entries[at], [auto, setAuto] = useState(() => !prefersStill())
  useEffect(() => { setStage({ shape: now.shape, tint: now.tint, x: -0.03, y: 0.04, size: 0.285, phone: { y: 0.2, size: 0.29 } }) }, [now])
  // Until someone takes the controls, the console shows its contents by itself.
  useEffect(() => {
    if (prefersStill()) return
    const id = window.setInterval(() => { if (!touched.current && !document.hidden && !stage.arriving) setAt((n) => (n + 1) % entries.length) }, 8000)
    const hold = () => { touched.current = true; setAuto(false) }
    window.addEventListener('pointerdown', hold); window.addEventListener('keydown', hold)
    return () => { window.clearInterval(id); window.removeEventListener('pointerdown', hold); window.removeEventListener('keydown', hold) }
  }, [])
  useEffect(() => { const l = list.current!, b = l.children[at] as HTMLElement; if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2, behavior: prefersStill() ? 'auto' : 'smooth' }) }, [at])
  const pick = (n: number) => { touched.current = true; setAuto(false); if (n !== at) sound.play('tick'); setAt(n) }
  const keys = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault(); const n = (at + step + entries.length) % entries.length; pick(n); (list.current!.children[n] as HTMLElement).focus()
  }
  return (
    <main id="main" className="deck" data-auto={auto || undefined}>
      <div className="deck-who"><Decode text={p.name} /><p className="lead">Creative developer in {p.location}</p></div>
      <div ref={list} className="deck-list" role="tablist" aria-label="Choose what to show" onKeyDown={keys}>
        {entries.map((e, i) => <button key={e.id} type="button" role="tab" id={`tab-${e.id}`} aria-selected={i === at} aria-controls="deck-panel" tabIndex={i === at ? 0 : -1} style={{ '--own': e.tint, '--i': i } as React.CSSProperties} onClick={() => pick(i)} onPointerEnter={(ev) => { if (ev.pointerType === 'mouse' && list.current!.scrollWidth <= list.current!.clientWidth) pick(i) }}><b>{e.name}</b><span>{e.hint}</span><i className="deck-time" aria-hidden="true" /></button>)}
      </div>
      <p className="deck-hint" aria-hidden="true">Hold to break it apart. Drag to turn it.</p>
      <div className="deck-side" onPointerDown={(e) => { swipe.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY } }} onPointerUp={(e) => { const s = swipe.current; swipe.current = null; if (!s) return; const d = e.clientX - s.x; if (Math.abs(d) > 45 && Math.abs(e.clientY - s.y) < 60) pick((at + (d < 0 ? 1 : -1) + entries.length) % entries.length) }}>
      <i key={now.id} className="deck-link" aria-hidden="true" />
      <Pane className="deck-panel" delay={350} role="tabpanel" id="deck-panel" aria-labelledby={`tab-${now.id}`}>
        <div key={now.id} className="deck-swap">
          {now.work && <div className="deck-shot"><img src={asset(now.work.thumb)} alt="" width="1280" height="800" />{now.work.screenshots.length === 0 && <span>Demo</span>}</div>}
          {now.work && <Status p={now.work} />}
          <Decode as="h2" text={now.title} /><p>{now.text}</p>
          <dl>{now.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <MLink className="button" to={now.to}>{now.go}</MLink>
        </div>
      </Pane>
      </div>
    </main>
  )
}
