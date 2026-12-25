import { useRef, useState, type FormEvent } from 'react'
import { asset } from '@/lib/env'
import { useReflow } from '@/motion/useReflow'
import { Demo } from './Demo'
import type { Hand } from './driver'

interface Pet { id: string; name: string; kind: 'Dog' | 'Cat'; age: string; look: string; ready: boolean; records: [string, string][] }
const pets: Pet[] = [
  { id: 'mocha', name: 'Mocha', kind: 'Dog', age: '2 years', look: 'Brown with a white blaze', ready: true, records: [['Anti-rabies vaccine', 'Given'], ['Deworming', 'Given'], ['General check-up', 'Clear']] },
  { id: 'ulap', name: 'Ulap', kind: 'Cat', age: '1 year', look: 'Grey tabby', ready: true, records: [['Anti-rabies vaccine', 'Given'], ['Deworming', 'Given'], ['General check-up', 'Clear']] },
  { id: 'bantay', name: 'Bantay', kind: 'Dog', age: '4 years', look: 'Cream with a black patch', ready: false, records: [['Anti-rabies vaccine', 'Given'], ['Deworming', 'Due'], ['General check-up', 'Due']] },
  { id: 'kahel', name: 'Kahel', kind: 'Cat', age: '3 years', look: 'Orange tabby', ready: true, records: [['Anti-rabies vaccine', 'Given'], ['Deworming', 'Given'], ['General check-up', 'Clear']] },
  { id: 'luna', name: 'Luna', kind: 'Dog', age: '1 year', look: 'Black, long coat', ready: false, records: [['Anti-rabies vaccine', 'Due'], ['Deworming', 'Given'], ['General check-up', 'Clear']] },
  { id: 'pandan', name: 'Pandan', kind: 'Cat', age: '2 years', look: 'Black and white', ready: true, records: [['Anti-rabies vaccine', 'Given'], ['Deworming', 'Given'], ['General check-up', 'Clear']] },
]
const stages = ['Reported', 'In care', 'Passport', 'Ready', 'Application', 'Home']
type View = { name: 'adopt' | 'report' | 'mine' } | { name: 'pet'; id: string }

const script = async (h: Hand) => {
  await h.click('[data-d="Cat"]'); await h.wait(1300)
  await h.click('[data-d="kahel"]'); await h.wait(2300)
  await h.click('[data-d="apply"]'); await h.wait(1500)
  await h.click('[data-d="mine"]'); await h.wait(2000)
  await h.click('[data-d="adopt"]'); await h.wait(600)
  await h.click('[data-d="All"]')
}

const Photo = ({ pet, big }: { pet: Pet; big?: boolean }) => <img src={asset(`pets/${pet.id}.webp`)} alt={`${pet.name}: ${pet.kind.toLowerCase()}, ${pet.look.toLowerCase()}`} width="660" height="440" className={big ? 'paws-big' : undefined} draggable={false} />

export default function SafePawsDemo({ auto }: { auto?: boolean }) {
  const [view, setView] = useState<View>({ name: 'adopt' })
  const [kind, setKind] = useState<'All' | 'Dog' | 'Cat'>('All')
  const [applied, setApplied] = useState<string[]>([])
  const [reports, setReports] = useState<{ kind: string; place: string }[]>([])
  const [place, setPlace] = useState(''), [found, setFound] = useState('Dog'), [error, setError] = useState(false)
  const grid = useRef<HTMLUListElement>(null)
  useReflow(grid, kind + view.name)
  const reset = () => { setView({ name: 'adopt' }); setKind('All'); setApplied([]); setReports([]) }
  const pet = view.name === 'pet' ? pets.find((p) => p.id === view.id)! : null
  const stage = pet ? (applied.includes(pet.id) ? 4 : pet.ready ? 3 : pet.records.some(([, s]) => s === 'Due') ? 2 : 1) : 0
  const report = (e: FormEvent) => {
    e.preventDefault()
    if (!place.trim()) { setError(true); return }
    setReports([{ kind: found, place: place.trim() }, ...reports]); setPlace(''); setError(false); setView({ name: 'mine' })
  }
  return (
    <Demo auto={auto} className="paws" label="Safe Paws demo" script={script} onReset={reset}>
      <header>
        <b>Safe Paws</b>
        <nav aria-label="Safe Paws demo">
          {([['adopt', 'Adopt'], ['report', 'Report'], ['mine', 'Requests']] as const).map(([id, label]) => (
            <button key={id} type="button" data-d={id} aria-current={view.name === id || (id === 'adopt' && pet) ? 'true' : undefined} onClick={() => setView({ name: id })}>{label}{id === 'mine' && applied.length + reports.length > 0 && <span className="paws-count">{applied.length + reports.length}</span>}</button>
          ))}
        </nav>
      </header>

      {view.name === 'adopt' && (
        <div className="paws-adopt">
          <div className="paws-side"><p className="demo-title">Looking for a home</p>
            <div role="group" aria-label="Show">{(['All', 'Dog', 'Cat'] as const).map((k) => <button key={k} type="button" data-d={k} aria-pressed={kind === k} onClick={() => setKind(k)}>{k === 'All' ? 'All' : `${k}s`}</button>)}</div>
          </div>
          <ul ref={grid}>{pets.filter((p) => kind === 'All' || p.kind === kind).map((p) => (
            <li key={p.id} data-key={p.id}><button type="button" data-d={p.id} onClick={() => setView({ name: 'pet', id: p.id })}><span className="paws-photo"><Photo pet={p} /></span><span className="paws-line"><b>{p.name}</b><i data-ok={p.ready}>{p.ready ? 'Ready' : 'In care'}</i></span><small>{p.kind}, {p.age}</small></button></li>
          ))}</ul>
        </div>
      )}

      {pet && (
        <div className="paws-pet" key={pet.id}>
          <Photo pet={pet} big />
          <div>
            <p className="demo-title">{pet.name}</p><p>{pet.kind}, {pet.age}. {pet.look}.</p>
            <p className="demo-sub">Medical passport</p>
            <dl>{pet.records.map(([k, v]) => <div key={k}><dt>{k}</dt><dd data-due={v === 'Due'}>{v}</dd></div>)}</dl>
            <p className="demo-sub">Lifecycle</p>
            <ol style={{ '--at': stage } as React.CSSProperties}>{stages.map((s, i) => <li key={s} data-done={i <= stage} aria-current={i === stage ? 'step' : undefined}>{s}</li>)}</ol>
            <div className="paws-actions">
              {applied.includes(pet.id) ? <p role="status" className="paws-sent">Application sent. The shelter will review it.</p>
                : pet.ready ? <button type="button" data-d="apply" className="demo-main" onClick={() => setApplied([...applied, pet.id])}>Apply to adopt {pet.name}</button>
                  : <p className="paws-sent">{pet.name} is still in care and can’t be adopted yet.</p>}
            </div>
          </div>
        </div>
      )}

      {view.name === 'report' && (
        <form className="paws-report" onSubmit={report} noValidate>
          <p className="demo-title">Report a stray animal</p>
          <fieldset><legend>What did you see?</legend>{['Dog', 'Cat'].map((k) => <label key={k}><input type="radio" name="paws-found" checked={found === k} onChange={() => setFound(k)} />{k}</label>)}</fieldset>
          <label className="demo-field"><span>Where?</span><input value={place} onChange={(e) => { setPlace(e.target.value); setError(false) }} placeholder="Street or landmark" aria-invalid={error} maxLength={60} /></label>
          {error && <p role="alert">Enter a street or landmark so the shelter can find the animal.</p>}
          <button className="demo-main">Send report</button>
        </form>
      )}

      {view.name === 'mine' && (
        <div className="paws-mine"><p className="demo-title">My requests</p>
          {applied.length + reports.length === 0 ? <p>Nothing yet. Apply for an animal or report a stray, and it will appear here.</p> : (
            <ul>{applied.map((id) => { const p = pets.find((q) => q.id === id)!; return <li key={id}><Photo pet={p} /><span><b>{p.name}</b><small>Adoption application</small></span><i>Waiting for review</i></li> })}
              {reports.map((r, i) => <li key={i}><span><b>{r.kind} near {r.place}</b><small>Stray report</small></span><i>Reported</i></li>)}</ul>
          )}
        </div>
      )}
    </Demo>
  )
}
