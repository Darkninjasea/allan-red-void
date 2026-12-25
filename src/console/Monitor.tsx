import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'

const W = 1040, H = 650
/** A screen in the console: the running demo, laid out at one size and scaled to fit. */
export function Monitor({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0), [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current!, ro = new ResizeObserver(() => setK(el.clientWidth / W)), io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '200px' })
    ro.observe(el); io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [])
  return <div ref={ref} className="monitor" style={{ aspectRatio: `${W} / ${H}` }}>{k > 0 && near && <div className="monitor-fit" style={{ width: W, height: H, transform: `scale(${k})` }}><Suspense>{children}</Suspense></div>}</div>
}
