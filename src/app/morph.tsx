import { useCallback, type MouseEvent, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { Link, NavLink, useNavigate, type LinkProps, type NavLinkProps } from 'react-router'
import { sound } from '@/console/sound'
import { stage } from '@/console/stage'
import { prefersStill } from '@/lib/env'
import { preload } from './pages'

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))
let trip = 0

/** Changing page: the plates fold shut, the next page opens, and the hologram carries on in between. */
export function useMorph() {
  const navigate = useNavigate()
  return useCallback(async (to: string) => {
    if (prefersStill()) { navigate(to); return }
    const mine = ++trip, html = document.documentElement
    sound.play('warp'); stage.warp = 1; html.classList.add('leaving')
    await Promise.all([preload(to), wait(260)])
    if (mine !== trip) return
    flushSync(() => navigate(to))
    window.scrollTo(0, 0); html.classList.remove('leaving')
  }, [navigate])
}

const plain = (e: MouseEvent) => !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey

function useClick(to: unknown) {
  const morph = useMorph()
  return {
    onClick: (e: MouseEvent<HTMLAnchorElement>) => { if (plain(e) && typeof to === 'string') { e.preventDefault(); void morph(to) } },
    onPointerEnter: () => { if (typeof to === 'string') void preload(to) },
  }
}

export function MLink(props: LinkProps & { ref?: Ref<HTMLAnchorElement> }) { return <Link {...props} {...useClick(props.to)} /> }
export function MNavLink(props: NavLinkProps) { return <NavLink {...props} {...useClick(props.to)} /> }
