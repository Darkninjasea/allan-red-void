import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, MemoryRouter, useLocation, useNavigate } from 'react-router'

/** Preview builds are served from one file, so routes are kept as plain #names: /work/safe-paws is #work-safe-paws. */
const toHash = (path: string) => (path === '/' ? '' : path.slice(1).replace('/', '-'))
const toPath = (hash: string) => '/' + hash.replace(/^#/, '').replace(/^(work|archive)-/, '$1/')

function HashSync() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  useEffect(() => { if (location.hash.slice(1) !== toHash(pathname)) location.hash = toHash(pathname) }, [pathname])
  useEffect(() => {
    const change = () => { if (location.hash !== '#main') navigate(toPath(location.hash)) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [navigate])
  return null
}

export function Router({ children }: { children: ReactNode }) {
  if (import.meta.env.MODE !== 'preview') return <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>{children}</BrowserRouter>
  return <MemoryRouter initialEntries={[toPath(location.hash)]}><HashSync />{children}</MemoryRouter>
}
