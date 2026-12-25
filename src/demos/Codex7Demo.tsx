import { useEffect, useRef, useState, type FormEvent } from 'react'
import { prefersStill } from '@/lib/env'
import { useReflow } from '@/motion/useReflow'
import { Demo } from './Demo'
import type { Hand } from './driver'

const books = [
  { id: 'noli', title: 'Noli Me Tangere', author: 'José Rizal', cloth: '#7d2318' }, { id: 'fili', title: 'El Filibusterismo', author: 'José Rizal', cloth: '#1f4238' },
  { id: 'frank', title: 'Frankenstein', author: 'Mary Shelley', cloth: '#3e4356' }, { id: 'drac', title: 'Dracula', author: 'Bram Stoker', cloth: '#1c1a1d' },
  { id: 'moby', title: 'Moby-Dick', author: 'Herman Melville', cloth: '#28596a' }, { id: 'pride', title: 'Pride and Prejudice', author: 'Jane Austen', cloth: '#a87726' },
  { id: 'isle', title: 'Treasure Island', author: 'R. L. Stevenson', cloth: '#654126' },
]
const students = ['Maria Santos', 'Paolo Reyes', 'Bea Cruz']
type Loans = Record<string, string>
const first: Loans = { drac: 'Paolo Reyes' }
const hello = { from: 'cody', text: 'Hi, I’m CODY. Ask me if a book is on the shelf, or who has it.' }

/** Scripted answers for this demo. The real assistant in CODEX7 is not used here. */
function answer(q: string, loans: Loans) {
  const s = q.toLowerCase()
  const b = books.find((k) => s.includes(k.title.toLowerCase())) ?? books.find((k) => k.title.toLowerCase().split(/\W+/).some((w) => w.length > 3 && s.includes(w)))
  if (b) return loans[b.id] ? `${loans[b.id]} has ${b.title}. It is back on the shelf as soon as you record the return.` : `${b.title} by ${b.author} is on the shelf. You can lend it from the Books page.`
  if (/how many|loan|borrow/.test(s)) { const n = Object.keys(loans).length; return `${n} of ${books.length} books ${n === 1 ? 'is' : 'are'} on loan right now.` }
  return 'In this demo I can tell you where a book is. Try “Who has Dracula?”'
}

const script = async (h: Hand) => {
  await h.type('[data-d="search"]', 'rizal'); await h.wait(900)
  await h.click('[data-d="lend-noli"]'); await h.wait(700)
  await h.click('[data-d="student-0"]'); await h.wait(450)
  await h.click('[data-d="save"]'); await h.wait(1500)
  await h.click('[data-d="cody"]'); await h.wait(500)
  await h.type('[data-d="ask"]', 'Who has Noli Me Tangere?'); await h.click('[data-d="send"]'); await h.wait(3400)
  await h.click('[data-d="loans"]'); await h.wait(1700)
}

export default function Codex7Demo({ auto }: { auto?: boolean }) {
  const [tab, setTab] = useState<'books' | 'loans' | 'cody'>('books')
  const [q, setQ] = useState(''), [loans, setLoans] = useState(first), [lending, setLending] = useState<string | null>(null), [who, setWho] = useState(students[0])
  const [chat, setChat] = useState([hello]), [ask, setAsk] = useState(''), [thinking, setThinking] = useState(false)
  const list = useRef<HTMLUListElement>(null), log = useRef<HTMLDivElement>(null), timer = useRef(0)
  useReflow(list, `${tab}${q}${Object.keys(loans).join()}${lending}`)
  useEffect(() => { log.current?.scrollTo({ top: 9999, behavior: prefersStill() ? 'auto' : 'smooth' }) }, [chat, thinking])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const reset = () => { setTab('books'); setQ(''); setLoans(first); setLending(null); setWho(students[0]); setChat([hello]); setAsk('') }
  const shown = books.filter((b) => (tab === 'loans' ? loans[b.id] : `${b.title} ${b.author}`.toLowerCase().includes(q.trim().toLowerCase())))
  const giveBack = (id: string) => setLoans(Object.fromEntries(Object.entries(loans).filter(([k]) => k !== id)))
  const send = (e: FormEvent) => {
    e.preventDefault()
    const text = ask.trim()
    if (!text || thinking) return
    setChat((c) => [...c, { from: 'you', text }]); setAsk(''); setThinking(true)
    const reply = answer(text, loans)
    timer.current = window.setTimeout(() => { setThinking(false); setChat((c) => [...c, { from: 'cody', text: reply }]) }, 500 + reply.length * 9)
  }
  return (
    <Demo auto={auto} className="codex" label="CODEX7 demo" script={script} onReset={reset}>
      <nav aria-label="CODEX7 demo"><b>CODEX7</b>{([['books', 'Books'], ['loans', 'Loans'], ['cody', 'Ask CODY']] as const).map(([id, l]) => <button key={id} type="button" data-d={id} aria-current={tab === id ? 'true' : undefined} onClick={() => { setTab(id); setLending(null) }}>{l}{id === 'loans' && <span>{Object.keys(loans).length}</span>}</button>)}</nav>
      {tab !== 'cody' ? (
        <div className="codex-main">
          <div className="codex-head"><p className="demo-title">{tab === 'books' ? 'Books' : 'On loan'}</p>{tab === 'books' && <input data-d="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or author" aria-label="Search by title or author" />}</div>
          {shown.length === 0 && <p className="codex-none">{tab === 'loans' ? 'Every book is on the shelf.' : `No book matches “${q}”. Check the spelling or try the author.`}</p>}
          <ul ref={list}>{shown.map((b) => (
            <li key={b.id} data-key={b.id}>
              <span className="codex-cover" style={{ '--cloth': b.cloth } as React.CSSProperties} aria-hidden="true" />
              <span className="codex-book"><b>{b.title}</b><small>{loans[b.id] ? `With ${loans[b.id]}` : b.author}</small></span>
              <i data-out={Boolean(loans[b.id])}>{loans[b.id] ? 'On loan' : 'On shelf'}</i>
              {loans[b.id] ? <button type="button" onClick={() => giveBack(b.id)}>Return<span className="hidden"> {b.title}</span></button> : <button type="button" data-d={`lend-${b.id}`} aria-expanded={lending === b.id} onClick={() => setLending(lending === b.id ? null : b.id)}>Lend<span className="hidden"> {b.title}</span></button>}
              {lending === b.id && !loans[b.id] && (
                <div className="codex-lend"><span>Lend to</span>{students.map((s, i) => <button key={s} type="button" data-d={`student-${i}`} aria-pressed={who === s} onClick={() => setWho(s)}>{s}</button>)}<button type="button" data-d="save" className="demo-main" onClick={() => { setLoans({ ...loans, [b.id]: who }); setLending(null) }}>Save loan</button></div>
              )}
            </li>
          ))}</ul>
        </div>
      ) : (
        <div className="codex-main codex-cody">
          <p className="demo-title">CODY</p>
          <div ref={log} className="codex-log" role="log" aria-label="Conversation with CODY" tabIndex={auto ? undefined : 0}>{chat.map((m, i) => <p key={i} data-from={m.from}>{m.text}</p>)}{thinking && <p data-from="cody" className="codex-dots" aria-label="CODY is writing"><i /><i /><i /></p>}</div>
          <form onSubmit={send}><input data-d="ask" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Ask about a book" aria-label="Ask CODY about a book" maxLength={80} /><button data-d="send" className="demo-main">Send</button></form>
        </div>
      )}
    </Demo>
  )
}
