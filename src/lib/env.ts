/**
 * Motion is on for everyone until a visitor turns it off with the Motion button; the choice is remembered.
 * Windows turns off animation for the whole system with one switch, and many people do not know that they have pressed it.
 */
const KEY = 'motion'
export const prefersStill = () => document.documentElement.classList.contains('still')
export const askedForLess = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export function setStill(still: boolean) {
  document.documentElement.classList.toggle('still', still)
  try { localStorage.setItem(KEY, still ? 'off' : 'on') } catch { /* private mode: lasts for this visit */ }
}
try { document.documentElement.classList.toggle('still', localStorage.getItem(KEY) === 'off') } catch { /* private mode */ }
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
export const isLite = () =>
  !finePointer() || window.innerWidth < 820 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4

/** Session storage can be missing or blocked; the site must not depend on it. */
export const session = {
  get(key: string) { try { return sessionStorage.getItem(key) } catch { return null } },
  set(key: string, value: string) { try { sessionStorage.setItem(key, value) } catch { /* private mode */ } },
  remove(key: string) { try { sessionStorage.removeItem(key) } catch { /* private mode */ } },
}

export function ageFrom(iso: string, now = new Date()) {
  const [y, m, d] = iso.split('-').map(Number)
  const had = now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= d)
  return now.getFullYear() - y - (had ? 0 : 1)
}

export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')
