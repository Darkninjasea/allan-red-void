import { useRef, useState, type PointerEvent } from 'react'

export default function HeavyLetters() {
  const [word, setWord] = useState('Antipolo')
  const line = useRef<HTMLDivElement>(null)
  const weigh = (x: number | null) => {
    for (const el of line.current!.children as HTMLCollectionOf<HTMLElement>) {
      const r = el.getBoundingClientRect()
      const near = x === null ? 0 : Math.max(0, 1 - Math.abs(x - r.left - r.width / 2) / 240)
      el.style.fontWeight = String(Math.round(400 + near * near * 500))
    }
  }
  const over = (e: PointerEvent) => weigh(e.clientX)
  return (
    <div className="letters">
      <div ref={line} className="letters-line" role="img" aria-label={word || 'Empty'} onPointerMove={over} onPointerDown={over} onPointerLeave={() => weigh(null)}>
        {[...word].map((c, i) => <span key={i}>{c === ' ' ? '\u00a0' : c}</span>)}
      </div>
      <div className="field"><label htmlFor="lab-word">Your word</label><input id="lab-word" value={word} maxLength={12} autoComplete="off" onChange={(e) => setWord(e.target.value)} /></div>
    </div>
  )
}
