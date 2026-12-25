import { useLayoutEffect, useRef, type RefObject } from 'react'
import { prefersStill } from '@/lib/env'
import { springEasing } from './spring'

/** When children with data-key move, appear or change place, they travel there on a spring. */
export function useReflow(ref: RefObject<HTMLElement | null>, key: unknown) {
  const boxes = useRef(new Map<string, { x: number; y: number }>())
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const next = new Map<string, { x: number; y: number }>()
    const move = springEasing(230, 25), appear = springEasing(260, 27)
    root.querySelectorAll<HTMLElement>('[data-key]').forEach((el, i) => {
      const id = el.dataset.key!, now = { x: el.offsetLeft, y: el.offsetTop }, was = boxes.current.get(id)
      next.set(id, now)
      if (prefersStill() || !boxes.current.size) return
      if (was && (was.x !== now.x || was.y !== now.y)) el.animate([{ transform: `translate(${was.x - now.x}px, ${was.y - now.y}px)` }, { transform: 'none' }], move)
      else if (!was) el.animate([{ transform: 'scale(0.94)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], { ...appear, delay: i * 18, fill: 'backwards' })
    })
    boxes.current = next
  }, [ref, key])
}
