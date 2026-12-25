import { useEffect, useRef } from 'react'

const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', second: '2-digit' })

/** The actual time where Allan is. */
export function LocalTime() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => { const tick = () => { ref.current!.textContent = clock.format(new Date()) }; tick(); const id = window.setInterval(tick, 1000); return () => window.clearInterval(id) }, [])
  return <p className="local"><span>Antipolo City</span> <span ref={ref} role="timer" aria-label="Local time" /></p>
}
