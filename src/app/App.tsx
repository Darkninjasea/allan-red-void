import { Component, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigationType } from 'react-router'
import { Footer, Frame, Header, Sight } from '@/console/Frame'
import { Hologram } from '@/console/Hologram'
import { findProject } from '@/data/projects'
import { moved, routes } from '@/data/site'
import Home from '@/pages/Home'
import { pageRoutes } from './pages'


class Catch extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidUpdate(prev: { resetKey: string }) { if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false }) }
  render() {
    if (!this.state.failed) return this.props.children
    return <main id="main" className="wrap intro"><h1>This page did not load</h1><p className="lead">Check your connection, then reload.</p><button className="button" type="button" onClick={() => location.reload()}>Reload the page</button></main>
  }
}

function usePageChange() {
  const { pathname, key } = useLocation()
  const kind = useNavigationType()
  const seen = useRef(key)
  useEffect(() => {
    const project = findProject(pathname.split('/')[2]), info = routes.find((r) => r.path === pathname)
    const title = project ? `${project.name} | Allan E. Arcilla Jr.` : (info?.title ?? 'Page not found | Allan E. Arcilla Jr.')
    const description = project?.summary ?? info?.description ?? 'This page does not exist.'
    document.title = title
    for (const [s, v] of [['meta[name="description"]', description], ['meta[property="og:title"]', title], ['meta[property="og:description"]', description]]) document.querySelector(s)?.setAttribute('content', v)
  }, [pathname])
  useEffect(() => {
    if (seen.current === key) return
    seen.current = key
    if (kind !== 'POP') window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [key, kind])
}

export function App({ still, onStill }: { still: boolean; onStill: (still: boolean) => void }) {
  const { pathname } = useLocation()
  usePageChange()
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Hologram />
      <Frame />
      <Sight />
      <Header still={still} onStill={onStill} />
      <Catch resetKey={pathname}>
        <Suspense fallback={<main className="wrap loading" role="status">Loading</main>}>
          <Routes>
            <Route path="/" element={<Home />} />
            {pageRoutes.map(({ path, Page }) => <Route key={path} path={path} element={<Page />} />)}
            {Object.entries(moved).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
          </Routes>
          {pathname !== '/' && <Footer />}
        </Suspense>
      </Catch>
    </>
  )
}
