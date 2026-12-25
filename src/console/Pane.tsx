import { useEffect, useRef, type HTMLAttributes, type JSX, type ReactNode } from 'react'
import { prefersStill } from '@/lib/env'

/** A plate of the console. It draws its edge, opens, then shows what is on it, the first time it is seen. */
export function Pane({ as: Tag = 'div', className = '', delay = 0, children, ...rest }: { as?: 'div' | 'section' | 'li' | 'article' | 'form'; delay?: number; children: ReactNode } & HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (prefersStill()) { el.dataset.seen = ''; return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.seen = ''; io.disconnect() } }, { rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const T = Tag as 'div'
  return <T ref={ref as React.RefObject<HTMLDivElement>} className={`pane ${className}`} {...rest} style={{ '--delay': `${delay}ms`, ...rest.style } as React.CSSProperties}>{children}</T>
}

const GLYPHS = '/\\<>[]{}=+*#01'
/** A heading that resolves out of code. The real words are there for assistive technology from the start. */
export function Decode({ as: Tag = 'h1', text, className, seen: late }: { as?: 'h1' | 'h2'; text: string; className?: string; seen?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (prefersStill()) { el.textContent = text; return }
    const box = el.parentElement!, h = box.offsetHeight; box.style.minHeight = `${h}px`
    let raf = 0, start = 0; const len = Math.min(700, 260 + text.length * 12)
    const step = (t: number) => {
      const n = Math.floor(((t - start) / len) * (text.length + 6)) - 6
      el.textContent = [...text].map((c, i) => (i <= n || c === ' ' ? c : i <= n + 6 ? GLYPHS[(i * 7 + Math.floor(t / 45)) % GLYPHS.length] : '\u00a0')).join('')
      if (n < text.length) raf = requestAnimationFrame(step); else { el.textContent = text; box.style.minHeight = '' }
    }
    const go = () => { start = performance.now(); raf = requestAnimationFrame(step) }
    const io = late ? new IntersectionObserver(([e]) => { if (e.isIntersecting) { io!.disconnect(); go() } }) : null
    if (io) io.observe(box); else go()
    return () => { io?.disconnect(); cancelAnimationFrame(raf); el.textContent = text; box.style.minHeight = '' }
  }, [text, late])
  const T = Tag as keyof JSX.IntrinsicElements as 'h1'
  return <T className={className} tabIndex={Tag === 'h1' ? -1 : undefined}><span className="hidden">{text}</span><span ref={ref} aria-hidden="true">{text}</span></T>
}

/** A section heading: decodes when it scrolls into view. */
export const Title = ({ children }: { children: string }) => <Decode as="h2" text={children} seen />
