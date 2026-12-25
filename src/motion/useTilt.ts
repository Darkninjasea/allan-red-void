import { useEffect, type RefObject } from 'react'
import { finePointer, prefersStill } from '@/lib/env'

/** Cards inside lean toward the mouse, and a light follows it across their surface. */
export function useTilt(root: RefObject<HTMLElement | null>, cards: string) {
  useEffect(() => {
    const el = root.current
    if (!el || !finePointer() || prefersStill()) return
    let on: HTMLElement | null = null
    const drop = () => { on?.style.setProperty('--rx', '0deg'); on?.style.setProperty('--ry', '0deg'); on = null }
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>(cards)
      if (card !== on) drop()
      if (!card) return
      on = card; const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, soft = Math.min(1, 640 / r.width)
      card.style.setProperty('--rx', `${((0.5 - y) * 6 * soft).toFixed(2)}deg`); card.style.setProperty('--ry', `${((x - 0.5) * 8 * soft).toFixed(2)}deg`); card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }
    el.addEventListener('pointermove', move, { passive: true }); el.addEventListener('pointerleave', drop)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', drop) }
  }, [root, cards])
}
