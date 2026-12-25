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

/** Engraved tracery, rivets and wear, drawn once and shared by every plate. */
export function armourMaps(size: number) {
  const r = rng(29)
  const [bump, b] = canvas(size, Math.round(size * 1.5))
  const [rough, q] = canvas(size / 2, Math.round(size * 0.75))
  const W = bump.width, H = bump.height
  const X = (x: number) => ((x + 1.3) / 2.6) * W, Y = (y: number) => (1 - (y + 2.1) / 3.9) * H
  b.fillStyle = '#909090'; b.fillRect(0, 0, W, H)
  b.lineCap = 'round'
  const line = (pts: number[][], w: number, c: string) => {
    for (const s of [1, -1]) {
      b.strokeStyle = c; b.lineWidth = (w * W) / 1024; b.beginPath()
      pts.forEach(([x, y], i) => (i ? b.lineTo(X(x * s), Y(y)) : b.moveTo(X(x * s), Y(y))))
      b.stroke()
    }
  }
  const curve = (p: number[], w: number, c: string) => {
    for (const s of [1, -1]) {
      b.strokeStyle = c; b.lineWidth = (w * W) / 1024; b.beginPath()
      b.moveTo(X(p[0] * s), Y(p[1])); b.bezierCurveTo(X(p[2] * s), Y(p[3]), X(p[4] * s), Y(p[5]), X(p[6] * s), Y(p[7])); b.stroke()
    }
  }
  const cut = '#2a2a2a'
  // Forehead: nested pointed arches, borrowed from window tracery.
  for (let i = 0; i < 4; i++) {
    const o = i * 0.05
    curve([0.2 + o, 0.42 + o * 0.7, 0.2 + o, 0.75, 0.26 + o * 0.6, 0.98 - o, 0.36, 1.1 - o * 1.7], 4, cut)
    curve([0.64 - o, 0.66 + o * 0.3, 0.62 - o, 0.8, 0.5 - o * 0.4, 0.96 - o, 0.36, 1.1 - o * 1.7], 4, cut)
  }
  // Cheekbones: swept gill lines.
  for (let i = 0; i < 5; i++) curve([0.42 + i * 0.09, -0.02 + i * 0.035, 0.46 + i * 0.09, -0.12, 0.44 + i * 0.09, -0.22, 0.36 + i * 0.1, -0.33 - i * 0.03], i === 0 ? 7 : 3.5, cut)
  line([[0.17, -0.12], [0.24, -0.32]], 5, cut)
  // Panel lines on the iron plates.
  line([[0.05, 1.45], [0.09, 1.05], [0.06, 0.7], [0.07, 0.4], [0.02, 0.2]], 5, cut)
  line([[0.2, 0.24], [0.5, 0.4], [0.82, 0.58], [1.05, 0.86]], 5, cut)
  line([[0.88, 0.32], [1.04, 0.36], [1.03, -0.1], [0.9, 0.06], [0.88, 0.32]], 5, cut)
  line([[0.5, -0.47], [0.68, -0.5], [0.8, -0.64], [0.76, -0.94], [0.68, -1.08]], 5, cut)
  for (let i = 0; i < 4; i++) line([[0.6 + i * 0.012, -0.6 - i * 0.09], [0.74, -0.68 - i * 0.075]], 8, cut)
  line([[0.12, -1.3], [0.3, -1.28], [0.5, -1.33], [0.34, -1.55], [0.14, -1.68]], 5, cut)
  for (const [x, y] of [[0.27, 0.36], [0.67, 0.72], [0.95, -0.38], [0.85, -0.55], [1.05, 0.46], [0.99, -0.15], [0.62, -0.46], [0.53, -1.3], [0.2, -1.36], [0.28, -0.4]]) {
    for (const s of [1, -1]) {
      b.fillStyle = cut; b.beginPath(); b.arc(X(x * s), Y(y), W * 0.0095, 0, 7); b.fill()
      b.fillStyle = '#e8e8e8'; b.beginPath(); b.arc(X(x * s), Y(y), W * 0.006, 0, 7); b.fill()
    }
  }
  q.fillStyle = '#8a8a8a'; q.fillRect(0, 0, rough.width, rough.height)
  for (let i = 0; i < 240; i++) {
    const x = r() * rough.width, y = r() * rough.height, s = (0.02 + r() * 0.12) * rough.width
    const gr = q.createRadialGradient(x, y, 0, x, y, s)
    gr.addColorStop(0, r() > 0.5 ? 'rgba(230,230,230,.13)' : 'rgba(20,20,20,.13)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
    q.fillStyle = gr; q.fillRect(x - s, y - s, s * 2, s * 2)
  }
  for (let i = 0; i < 420; i++) {
    const x = r() * W, y = r() * H, a = r() * 6.3, l = r() * W * 0.05
    b.strokeStyle = `rgba(${r() > 0.5 ? '190,190,190' : '80,80,80'},.5)`; b.lineWidth = 0.8
    b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); b.stroke()
  }
  const wrap = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c)
    t.anisotropy = 4
    return t
  }
  return { bump: wrap(bump), rough: wrap(rough) }
}

export function glowTexture() {
  const [c, x] = canvas(128)
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,.42)')
  gr.addColorStop(0.5, 'rgba(255,255,255,.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

