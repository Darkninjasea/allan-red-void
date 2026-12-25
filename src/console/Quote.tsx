import { useEffect, useRef } from 'react'
import { prefersStill } from '@/lib/env'

/** A line worth stopping for. Its words light up one after another as the visitor scrolls through it. */
export function Quote({ text, by }: { text: string; by?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!, words = [...el.querySelectorAll<HTMLElement>('.w')]
    if (prefersStill()) { words.forEach((w) => { w.dataset.lit = '' }); el.style.setProperty('--q', '1'); return }
    let raf = 0
    const read = () => {
      raf = 0
      const r = el.getBoundingClientRect(), h = window.innerHeight, q = Math.min(1, Math.max(0, (h * 0.86 - r.top) / (h * 0.42 + r.height * 0.55)))
      el.style.setProperty('--q', q.toFixed(3))
      words.forEach((w, i) => { if (i < q * (words.length + 1) - 0.5) w.dataset.lit = ''; else delete w.dataset.lit })
    }
    const ask = () => { if (!raf) raf = requestAnimationFrame(read) }
    read(); window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask) }
  }, [])
  return (
    <figure ref={ref} className="quote">
      <blockquote><p>{text.split(' ').map((w, i) => <span key={i}><span className="w">{w}</span> </span>)}</p></blockquote>
      {by && <figcaption>{by}</figcaption>}
    </figure>
  )
}
