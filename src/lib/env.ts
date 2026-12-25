export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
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
