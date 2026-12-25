import { useEffect, useRef, type ReactNode } from 'react'
import { prefersStill } from '@/lib/env'
import { drive, type Hand } from './driver'

interface Props { auto?: boolean; className: string; label: string; script: (h: Hand) => Promise<void>; onReset: () => void; children: ReactNode }

/** Frame shared by both demos. With `auto` it plays by itself and ignores the visitor; without, the visitor uses it. */
export function Demo({ auto, className, label, script, onReset, children }: Props) {
  const root = useRef<HTMLDivElement>(null), cursor = useRef<HTMLDivElement>(null)
  const latest = useRef({ script, onReset })
  latest.current = { script, onReset }
  useEffect(() => {
    if (!auto || prefersStill()) return
    return drive(root.current!, cursor.current!, (h) => latest.current.script(h), () => latest.current.onReset())
  }, [auto])
  return (
    <div ref={root} className={`demo ${className}`} {...(auto ? { 'aria-hidden': true, inert: true } : { role: 'group', 'aria-label': label })}>
      {children}
      {auto && !prefersStill() && <div ref={cursor} className="demo-cursor"><svg width="30" height="36" viewBox="0 0 20 24"><path d="M2 1.5v17.200l4.300-4 2.900 6.800 3.200-1.400-2.900-6.600h6Z" fill="#111" stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" /></svg></div>}
    </div>
  )
}
