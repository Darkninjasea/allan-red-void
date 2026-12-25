import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { MLink, MNavLink } from '@/app/morph'
import { navRoutes, site } from '@/data/site'
import { askedForLess, finePointer, prefersStill } from '@/lib/env'
import { LocalTime } from './LocalTime'
import { sound } from './sound'
import { stage } from './stage'
import { Stayed, VoidLine } from './VoidLine'

export function Header({ still, onStill }: { still: boolean; onStill: (still: boolean) => void }) {
  const { pathname } = useLocation()
  const nav = useRef<HTMLElement>(null), mark = useRef<HTMLElement>(null)
  const [loud, setLoud] = useState(false)
  useEffect(() => {
    const place = () => {
      const now = nav.current?.querySelector<HTMLElement>('.active'), p = mark.current!
      p.style.opacity = now ? '1' : '0'
      if (now) p.style.transform = `translateX(${now.offsetLeft}px) scaleX(${now.offsetWidth / 100})`
    }
    place(); void document.fonts.ready.then(place)
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [pathname])
  return (
    <header className="top">
      <MLink to="/" className="name">{site.person.name}</MLink>
      <nav ref={nav} aria-label="Main"><i ref={mark} className="mark" aria-hidden="true" />{navRoutes.map((r) => <MNavLink key={r.path} to={r.path}>{r.label}</MNavLink>)}</nav>
      <div className="top-end"><LocalTime /><button type="button" className="sound motion" data-asked={askedForLess() || still || undefined} aria-pressed={!still} onClick={() => onStill(!still)}>{still ? 'Motion off' : 'Motion on'}</button><button type="button" className="sound" aria-pressed={loud} onClick={() => setLoud(sound.toggle())}>{loud ? 'Sound on' : 'Sound off'}</button></div>
    </header>
  )
}

/** A sight that trails the mouse and closes on anything that can be pressed. */
export function Sight() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!finePointer() || prefersStill()) return
    const el = ref.current!; let x = -99, y = -99, tx = -99, ty = -99, raf = 0
    const loop = () => { x += (tx - x) * 0.2; y += (ty - y) * 0.2; el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.2 ? requestAnimationFrame(loop) : 0 }
    const move = (e: PointerEvent) => { if (tx < 0) { x = e.clientX; y = e.clientY } tx = e.clientX; ty = e.clientY; el.dataset.on = (e.target as Element).closest?.('a, button, input, textarea, .work') ? 'lock' : ''; if (!raf) raf = requestAnimationFrame(loop) }
    const out = () => { delete el.dataset.on }
    window.addEventListener('pointermove', move, { passive: true }); document.documentElement.addEventListener('pointerleave', out)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', out) }
  }, [])
  return <div ref={ref} className="sight" aria-hidden="true"><i /></div>
}

/** The edge of the screen, with readouts. Every number is measured in this browser, right now. */
export function Frame() {
  const rate = useRef<HTMLElement>(null), points = useRef<HTMLElement>(null), size = useRef<HTMLElement>(null), time = useRef<HTMLElement>(null), bar = useRef<HTMLElement>(null)
  useEffect(() => {
    const since = performance.now()
    const tick = () => {
      const s = Math.floor((performance.now() - since) / 1000), { live } = stage
      rate.current!.textContent = live.rate ? String(Math.round(live.rate)) : 'still'
      points.current!.textContent = live.points ? live.points.toLocaleString('en-US') : 'none'
      size.current!.textContent = `${window.innerWidth} x ${window.innerHeight}`
      time.current!.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
    }
    const scroll = () => { const m = document.documentElement.scrollHeight - window.innerHeight; bar.current!.style.transform = `scaleY(${m > 4 ? window.scrollY / m : 0})` }
    tick(); scroll()
    const id = window.setInterval(tick, 500)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => { window.clearInterval(id); window.removeEventListener('scroll', scroll) }
  }, [])
  return (
    <div className="frame" aria-hidden="true">
      <i /><i /><i /><i /><span className="rail"><b ref={bar as React.RefObject<HTMLElement>} /></span>
      <dl><div><dt>Frames a second</dt><dd ref={rate as React.RefObject<HTMLElement>} /></div><div><dt>Points of light</dt><dd ref={points as React.RefObject<HTMLElement>} /></div><div><dt>Your window</dt><dd ref={size as React.RefObject<HTMLElement>} /></div><div><dt>Time on board</dt><dd ref={time as React.RefObject<HTMLElement>} /></div></dl>
    </div>
  )
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState(label)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('Copied') } catch { setState('Could not copy. Select the text instead.') }
    window.setTimeout(() => setState(label), 2600)
  }
  return <button type="button" className="link" onClick={() => void copy()}><span aria-live="polite">{state}</span></button>
}

export function Footer() {
  const { pathname } = useLocation()
  return (
    <footer className="foot wrap">
      {pathname !== '/contact' && <div className="foot-call"><h2>Have a project in mind, or a question about one of mine?</h2><div className="row"><MLink to="/contact" className="button">Write to me</MLink><CopyButton text={site.email} label="Copy my email address" /></div></div>}
      <VoidLine />
      <div className="foot-end"><p>{site.person.fullName}, {site.person.location}</p><Stayed />{site.socials.length > 0 && <ul>{site.socials.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="me noreferrer">{s.label}</a></li>)}</ul>}</div>
    </footer>
  )
}
