import * as THREE from 'three'

function canvas(w: number, h = w) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return [c, c.getContext('2d')!] as const
}

/** Small seeded generator so the mask's scratches are the same on every visit. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Machined panel lines, bolts and fine wear, and the thin channels of light, drawn once and shared by every plate. */
export function armourMaps(size: number) {
  const r = rng(29), tall = Math.round(size * 1.5)
  const [bump, b] = canvas(size, tall), [rough, q] = canvas(size / 2, tall / 2), [light, e] = canvas(size, tall)
  const W = size, H = tall, X = (x: number) => ((x + 1.3) / 2.6) * W, Y = (y: number) => (1 - (y + 2.1) / 3.9) * H
  b.fillStyle = '#909090'; b.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H)
  const line = (c: CanvasRenderingContext2D, w: number, colour: string, ...pts: number[][]) => {
    c.strokeStyle = colour; c.lineWidth = (w * W) / 1024; c.lineJoin = 'miter'
    for (const s of [1, -1]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(X(x * s), Y(y)) : c.moveTo(X(x * s), Y(y)))); c.stroke() }
  }
  const cut = (...p: number[][]) => line(b, 5, '#1c1c1c', ...p), glow = (...p: number[][]) => { line(b, 11, '#2a2a2a', ...p); line(e, 5.5, '#fff', ...p) }
  // Channels of light.
  glow([0.25, 0.52], [0.25, 0.78], [0.36, 0.98], [0.46, 0.98]); glow([0.33, 0.33], [0.78, 0.55], [1.0, 0.7])
  glow([0.4, -0.24], [0.62, -0.15], [0.76, -0.2], [0.8, -0.32]); glow([0.62, -0.84], [0.76, -0.78], [0.76, -0.98], [0.64, -1.2])
  glow([0.98, 0.1], [1.03, -0.08], [1.0, -0.26]); glow([0.045, 0.45], [0.045, 1.2]); glow([0.16, -1.62], [0.38, -1.44])
  // Panel joints.
  cut([0.33, 0.52], [0.33, 0.7], [0.46, 0.86], [0.56, 0.86]); cut([0.36, 1.12], [0.42, 1.0]); cut([0.68, 0.94], [0.76, 0.8], [0.7, 0.68]); cut([0.26, -0.28], [0.36, -0.36], [0.36, -0.52])
  cut([0.5, -0.45], [0.58, -0.3], [0.74, -0.3]); cut([0.86, -0.04], [0.74, -0.04], [0.66, -0.1]); cut([0.55, -0.98], [0.7, -1.06], [0.8, -1.0]); cut([0.08, -0.44], [0.12, -0.6], [0.07, -0.76]); cut([0.12, -1.52], [0.26, -1.6], [0.26, -1.68])
  for (let i = 0; i < 4; i++) line(b, 9, '#141414', [0.55 + i * 0.045, -0.23 + i * 0.012], [0.58 + i * 0.045, -0.36 + i * 0.012])
  for (const [x, y] of [[0.22, 0.95], [0.55, 0.62], [0.84, 0.72], [0.93, -0.36], [0.31, -0.5], [0.84, -0.74], [0.6, -1.32], [0.44, -1.35], [0.46, 0.34]]) for (const s of [1, -1]) { b.fillStyle = '#222'; b.beginPath(); b.arc(X(x * s), Y(y), W * 0.0085, 0, 7); b.fill(); b.fillStyle = '#ddd'; b.beginPath(); b.arc(X(x * s), Y(y), W * 0.005, 0, 7); b.fill() }
  q.fillStyle = '#8a8a8a'; q.fillRect(0, 0, rough.width, rough.height)
  for (let i = 0; i < 160; i++) {
    const x = r() * rough.width, y = r() * rough.height, s = (0.02 + r() * 0.12) * rough.width, gr = q.createRadialGradient(x, y, 0, x, y, s)
    gr.addColorStop(0, r() > 0.5 ? 'rgba(230,230,230,.1)' : 'rgba(20,20,20,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(x - s, y - s, s * 2, s * 2)
  }
  const wrap = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t }
  return { bump: wrap(bump), rough: wrap(rough), light: wrap(light) }
}

export function glowTexture() {
  const [c, x] = canvas(128)
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.42)')
  gr.addColorStop(0.5, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

