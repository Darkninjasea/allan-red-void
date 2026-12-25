import { lazy, type ComponentType } from 'react'

const load = {
  '/work': () => import('@/pages/Work'),
  '/work/:slug': () => import('@/pages/CaseStudy'),
  '/about': () => import('@/pages/About'),
  '/skills': () => import('@/pages/Skills'),
  '/lab': () => import('@/pages/Lab'),
  '/contact': () => import('@/pages/Contact'),
  '*': () => import('@/pages/NotFound'),
} satisfies Record<string, () => Promise<{ default: ComponentType }>>
type Key = keyof typeof load

const ready = new Map<Key, ComponentType>()
const get = (k: Key) => load[k]().then((m) => { ready.set(k, m.default); return m })

/** A page that has been preloaded renders at once, with no loading state, so transitions can photograph it. */
export const pageRoutes = (Object.keys(load) as Key[]).map((path) => {
  const Late = lazy(() => get(path))
  return { path, Page: () => { const Now = ready.get(path); return Now ? <Now /> : <Late /> } }
})

export function preload(path: string) {
  if (path === '/') return Promise.resolve()
  const key = (path in load ? path : path.startsWith('/work/') ? '/work/:slug' : '*') as Key
  return ready.has(key) ? Promise.resolve() : get(key).then(() => undefined, () => undefined)
}
