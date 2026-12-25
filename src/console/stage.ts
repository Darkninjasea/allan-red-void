import { useEffect } from 'react'
import type { ShapeName } from './shapes'

/** Where the hologram stands and what it shows. x and y are fractions of the window from its middle; size is a fraction of its height (width on phones). */
export interface Scene { shape: ShapeName; tint: string; x: number; y: number; size: number; phone: { x?: number; y: number; size: number } }
const side: Omit<Scene, 'shape' | 'tint'> = { x: 0.24, y: 0.02, size: 0.3, phone: { y: 0.25, size: 0.3 } }

export const colours = { red: '#ff3355', amber: '#ffb02e', green: '#35e0a1', blue: '#5cb6ff', orange: '#ff8a3c' }
export const stage = {
  now: { ...side, shape: 'mask', tint: colours.red } as Scene,
  listeners: new Set<() => void>(),
  /** Momentary forces, each fading by itself: travelling between pages, and interference when the picture changes. */
  warp: 0, glitch: 0,
  /** While the site arrives, the hologram spells the name in the middle of the screen. */
  arriving: false,
  /** Measured, never invented: the readouts on the frame show these. */
  live: { rate: 0, points: 0 },
}
export function setStage(s: Partial<Scene> & Pick<Scene, 'shape' | 'tint'>) {
  stage.now = { ...side, ...s }
  document.documentElement.style.setProperty('--acc', stage.now.tint)
  stage.glitch = Math.max(stage.glitch, 0.55)
  stage.listeners.forEach((f) => f())
}
export function useStage(shape: ShapeName, tint: string, more: Partial<Scene> = {}) {
  useEffect(() => setStage({ shape, tint, ...more }), [shape, tint]) // eslint-disable-line react-hooks/exhaustive-deps
}
