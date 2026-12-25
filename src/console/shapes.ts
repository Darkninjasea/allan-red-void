import maskPoints from './mask-points.json'

export type ShapeName = 'mask' | 'paw' | 'book' | 'layers' | 'atom' | 'letter' | 'dust' | 'name' | 'dial' | 'isles' | 'twin' | 'pig' | 'planet'
export interface Shape { p: Float32Array<ArrayBuffer>; c: Float32Array<ArrayBuffer>; tilt: number }

const noise = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const lamp = (x: number, y: number, z: number) => { const l = Math.hypot(x, y, z) || 1; return Math.max(0, (x * -0.55 + y * 0.6 + z * 0.6) / l) }
type V = [number, number, number]
const make = (n: number, tilt: number, at: (i: number, r: (k: number) => number) => [V, V]): Shape => {
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) { const [a, b] = at(i, (k) => noise(i + k * 0.137)); p.set(a, i * 3); c.set(b, i * 3) }
  return { p, c, tilt }
}
const ice = (l: number): V => [0.42 * l, 0.72 * l, 0.95 * l]
const hot: V = [1.5, 0.12, 0.24]

const paw = (n: number) => {
  const pads = [[0, -0.36, 0.6, 0.47], [-0.66, 0.2, 0.22, 0.31], [-0.25, 0.62, 0.23, 0.34], [0.25, 0.62, 0.23, 0.34], [0.66, 0.2, 0.22, 0.31]], share = [0.46, 0.6, 0.74, 0.87, 1]
  return make(n, 0.1, (_, r) => {
    const k = share.findIndex((s) => r(0) <= s), [cx, cy, rx, ry] = pads[k], z = r(1) * 2 - 1, a = r(2) * Math.PI * 2, s = Math.sqrt(1 - z * z), nx = Math.cos(a) * s, ny = Math.sin(a) * s
    let x = nx, y = ny
    if (k === 0) { x *= 1 - 0.3 * y; y += 0.3 * Math.max(0, -ny) * (1 - 2.2 * nx * nx) } // a rounded triangle with two soft lobes below
    const lean = k === 0 ? 0 : -cx * 0.5, l = 0.22 + 0.95 * lamp(nx, ny, z)
    return [[cx + (x * Math.cos(lean) - y * Math.sin(lean) * (ry / rx)) * rx, cy + (y * Math.cos(lean) + x * Math.sin(lean) * (rx / ry)) * ry, z * 0.24], [1.05 * l, 0.58 * l, 0.12 * l]]
  })
}
/** Several leaves on each side, fanned a little, with lines of text; a cover underneath; leaning back to face the reader. */
const book = (n: number) => make(n, 0.1, (_, r) => {
  const side = r(0) < 0.5 ? -1 : 1, q = r(1), u = r(2), cover = q < 0.16, leaf = cover ? 0 : Math.floor(r(4) * 5), a = 0.28 + leaf * 0.085, text = !cover && leaf === 4 && q > 0.45
  let x = u, y = r(3) * 2 - 1
  if (text) { const row = Math.floor(r(5) * 9); y = 0.72 - row * 0.18; x = 0.16 + u * (row % 4 === 3 ? 0.42 : 0.7) }
  if (!cover && !text && q < 0.4) { if (q < 0.3) y = Math.sign(y); else x = 1 }
  const cx = side * (x * Math.cos(a) * 0.98 + (cover ? x * 0.06 : 0)), cz = x * Math.sin(a) + Math.sin(x * Math.PI) * 0.13 - 0.28 - (cover ? 0.05 : 0), lean = -0.62, yy = y * (cover ? 0.76 : 0.72), l = 0.35 + 0.5 * (side < 0 ? 0.55 : 1) + 0.12 * leaf
  return [[cx, yy * Math.cos(lean) - cz * Math.sin(lean) - 0.05, yy * Math.sin(lean) + cz * Math.cos(lean)], text ? [0.16, 1.15, 0.62] : cover ? [0.08, 0.42, 0.3] : [0.45 * l, 0.75 * l, 0.66 * l]]
})
const mask = (n: number): Shape => {
  const d = new Int16Array(Uint8Array.from(atob(maskPoints), (c) => c.charCodeAt(0)).buffer), all = d.length / 4
  return make(n, 0.1, (i, r) => {
    const j = (i % all) * 4, jig = i >= all ? 0.008 : 0, kind = Math.floor(d[j + 3] / 1000), l = (d[j + 3] % 1000) / 999
    return [[d[j] / 20000 + jig * (r(1) - 0.5), d[j + 1] / 20000 + jig * (r(2) - 0.5), d[j + 2] / 20000 + 0.05], kind === 0 ? [0.16 + 0.95 * l, 0.22 + 1.0 * l, 0.28 + 1.05 * l] : kind === 1 ? [0.12 + 0.3 * l, 0.26 + 0.55 * l, 0.4 + 0.75 * l] : [1.7 * l, 0.14 * l, 0.27 * l]]
  })
}
/** The full stack: a page on top, a processor with its routes in the middle, three stores of data below. */
const layers = (n: number) => make(n, 0.5, (_, r) => {
  const k = r(0) < 0.3 ? 0 : r(0) < 0.6 ? 1 : 2, top = 0.58 - k * 0.58, W = 0.9, D = 0.6, q = r(1), u = r(2) * 2 - 1, v = r(3) * 2 - 1
  if (q < (k === 2 ? 0.2 : 0.34)) { const e = r(4) < 0.6; return [[e ? u * W : Math.sign(u) * W, top + (r(5) - 0.5) * 0.05, e ? Math.sign(v) * D : v * D], ice(1.15)] }
  if (q < (k === 2 ? 0.27 : 0.46)) return [[u * W, top, v * D], ice(0.3)]
  if (k === 0) { const b = [[-0.45, 0.08, 0.4, 0.42], [0.47, -0.2, 0.4, 0.17], [0.47, 0.2, 0.4, 0.12], [0, -0.55, 0.9, 0.04]], i = Math.floor(r(4) * 4), [x, z, w, d] = b[i], edge = r(6) < 0.6, s = r(7) < 0.5; return [[x + (edge && s ? Math.sign(u) : u) * w, top + 0.07, z + (edge && !s ? Math.sign(v) : v) * d], i === 2 ? hot : ice(0.95)] }
  if (k === 1) { if (r(4) < 0.35) return [[u * 0.24, top + 0.09 * r(5), v * 0.2], ice(1.2)]; const i = Math.floor(r(6) * 7) - 3, t = r(7), s = Math.sign(u), x = 0.26 + t * 0.66, z = i * (0.055 + 0.1 * Math.min(1, Math.max(0, (t - 0.25) * 3))); return [[s * x, top + 0.02, z], i === s ? hot : ice(0.95)] }
  const i = Math.floor(r(4) * 3) - 1, a = r(5) * 6.283, disc = Math.floor(r(6) * 3), rim = r(7) < 0.7, R = 0.24 * (rim ? 1 : Math.sqrt(r(8)))
  return [[i * 0.6 + Math.cos(a) * R, top + 0.06 + disc * 0.13 + (rim ? r(9) * 0.09 : 0.09), Math.sin(a) * R], i === 0 && disc === 1 ? hot : ice(1.25)]
})
const atom = (n: number) => make(n, 0.25, (_, r) => {
  if (r(0) < 0.3) { const z = r(1) * 2 - 1, a = r(2) * 6.283, s = Math.sqrt(1 - z * z), l = 0.3 + lamp(Math.cos(a) * s, Math.sin(a) * s, z); return [[Math.cos(a) * s * 0.3, Math.sin(a) * s * 0.3, z * 0.3], [1.3 * l, 0.5 * l, 0.16 * l]] }
  const k = Math.floor(r(3) * 3), a = r(4) * 6.283, R = 0.94 + (r(5) - 0.5) * 0.05, x = Math.cos(a) * R, y = Math.sin(a) * R * 0.36, w = (k * Math.PI) / 3 + 0.3, bead = Math.abs(Math.atan2(Math.sin(a - k * 2), Math.cos(a - k * 2))) < 0.13
  return [[x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w), Math.sin(a) * 0.6 + (bead ? (r(6) - 0.5) * 0.14 : 0)], bead ? [1.5, 0.8, 0.3] : [0.95, 0.42, 0.15]]
})
const letter = (n: number) => make(n, 0.1, (_, r) => {
  const q = r(0), u = r(1) * 2 - 1, v = r(2) * 2 - 1, z = (r(3) < 0.5 ? -1 : 1) * 0.09, t = r(4), s = Math.sign(u), j = (r(5) - 0.5) * 0.035
  if (q < 0.4) { const e = r(6) < 0.6; return [[e ? u : s, e ? Math.sign(v) * 0.66 : v * 0.66, z], ice(1.05)] }
  if (q < 0.68) return [[s * (1 - t), 0.66 - t * 0.78 + j, 0.09 + t * 0.05], hot]
  if (q < 0.8) return [[s * (1 - t * 0.62), -0.66 + t * 0.55 + j, 0.1], ice(0.8)]
  return [[u, v * 0.66, z], ice(0.32)]
})
const dust = (n: number) => make(n, 0.1, (_, r) => { const R = 0.6 + r(0) * 1.5, a = r(1) * 6.283, z = r(2) * 2 - 1, s = Math.sqrt(1 - z * z); return [[Math.cos(a) * s * R * 1.4, z * R, Math.sin(a) * s * R], ice(0.5)] })

const ball = (r: (k: number) => number, k: number): V => { const z = r(k) * 2 - 1, a = r(k + 1) * 6.283, s = Math.sqrt(1 - z * z); return [Math.cos(a) * s, Math.sin(a) * s, z] }
const paint = (c: V, l: number): V => [c[0] * l, c[1] * l, c[2] * l]
/** A day as a dial: twenty-four blocks of hours, minutes inside them, and a hand on the present. */
const dial = (n: number) => make(n, 0.12, (_, r) => {
  const q = r(0), a = r(1) * 6.283, h = Math.floor((a / 6.283) * 24), z = (r(2) - 0.5) * 0.16
  if (q < 0.56) { const t = (h + 0.07 + r(3) * 0.86) * 0.2618, R = r(4) < 0.4 ? (r(5) < 0.5 ? 0.86 : 1) : 0.86 + r(5) * 0.14, past = h < 17; return [[Math.sin(t) * R, Math.cos(t) * R, z], past ? [0.2, 1.05, 1.2] : [0.1, 0.34, 0.46]] }
  if (q < 0.7) { const m = Math.floor(r(3) * 60) * 0.10472, L = 0.72 + r(4) * (Math.floor(r(3) * 60) % 5 ? 0.03 : 0.08); return [[Math.sin(m) * L, Math.cos(m) * L, 0], ice(0.8)] }
  if (q < 0.8) { const t = 17 * 0.2618, L = r(3) * 0.8, w = (r(4) - 0.5) * 0.025; return [[Math.sin(t) * L + Math.cos(t) * w, Math.cos(t) * L - Math.sin(t) * w, 0.06], hot] }
  if (q < 0.88) { const b = ball(r, 3), t = 17 * 0.2618; return [[Math.sin(t) * 0.93 + b[0] * 0.09, Math.cos(t) * 0.93 + b[1] * 0.09, b[2] * 0.09 + 0.08], [1.3, 1.4, 1.45]] }
  if (q < 0.94) { const L = r(3) * 0.5, w = (r(4) - 0.5) * 0.035; return [[-L * 0.8 + w * 0.6, L * 0.6 + w * 0.8, 0.05], ice(1.2)] }
  const R = Math.sqrt(r(3)) * 0.68; return [[Math.cos(a) * R, Math.sin(a) * R, -0.08], [0.05, 0.2, 0.3]]
})
/** Seven six-sided districts, each with its own towers. */
const isles = (n: number) => make(n, 0.6, (_, r) => {
  const k = Math.floor(r(0) * 7), at = k ? (k * Math.PI) / 3 : 0, cx = k ? Math.sin(at) * 0.72 : 0, cz = k ? Math.cos(at) * 0.72 : 0, q = r(1), side = Math.floor(r(2) * 6), t = r(3), corner = (i: number): [number, number] => [Math.cos((i * Math.PI) / 3) * 0.37, Math.sin((i * Math.PI) / 3) * 0.37], [ax, az] = corner(side), [bx, bz] = corner(side + 1), ex = ax + (bx - ax) * t, ez = az + (bz - az) * t
  const violet: V = [0.72, 0.5, 1.25], cyan: V = [0.25, 0.95, 1.2]
  if (q < 0.36) return [[cx + ex, r(4) < 0.6 ? 0 : -0.1 * r(5), cz + ez], paint(k % 2 ? cyan : violet, 1)]
  if (q < 0.5) { const m = Math.sqrt(r(4)); return [[cx + ex * m, 0, cz + ez * m], paint(violet, 0.3)] }
  if (!k) { const b = ball(r, 4); return [[b[0] * 0.2, 0.24 + b[1] * 0.2, b[2] * 0.2], paint(cyan, 0.4 + lamp(...b))] }
  const tower = Math.floor(r(4) * 3), tx = cx + [-0.13, 0.12, 0.02][tower], tz = cz + [0.06, 0.1, -0.13][tower], H = 0.16 + (((k * 7 + tower * 5) % 6) / 6) * 0.34, W = 0.065, e = r(5) < 0.6, u = r(6) * 2 - 1, y = r(7) * H, s = r(8) < 0.5 ? -1 : 1, o = r(9) < 0.5 ? -1 : 1
  return [[tx + (e ? s * W : u * W), y, tz + (e ? o * W : s * W)], r(6) > 0.93 ? hot : paint(k % 2 ? cyan : violet, e ? 1 : 0.5)]
})
/** Someone at work with headphones on, and the robot who floats beside him. */
const twin = (n: number) => make(n, 0.06, (_, r) => {
  const q = r(0), b = ball(r, 1), l = 0.25 + lamp(...b), red: V = [1.35, 0.2, 0.32]
  if (q < 0.24) { const hair = b[1] > 0.12 || b[2] < -0.1; return [[-0.18 + b[0] * 0.34, 0.42 + b[1] * 0.4, b[2] * 0.34], hair ? [0.3 * l, 0.36 * l, 0.5 * l] : ice(0.95 * l + 0.15)] }
  if (q < 0.33) { const a = r(4) * 3.1416; return [[-0.18 + Math.cos(a) * 0.4, 0.46 + Math.sin(a) * 0.45, (r(5) - 0.5) * 0.07], red] }
  if (q < 0.41) { const s = r(6) < 0.5 ? -1 : 1; return [[-0.18 + s * 0.37 + b[0] * 0.06, 0.42 + b[1] * 0.13, b[2] * 0.12], red] }
  if (q < 0.46) { const s = r(6) < 0.5 ? -1 : 1, a = r(4) * 6.283; return [[-0.18 + s * 0.14 + Math.cos(a) * 0.1, 0.4 + Math.sin(a) * 0.09, 0.34], [1.25, 1.3, 1.35]] }
  if (q < 0.49) { const a = r(4) * 6.283; return [[-0.18 + Math.cos(a) * 0.13, 0.08 - r(5) * 0.14, Math.sin(a) * 0.13], ice(0.6)] }
  if (q < 0.72) { const w = b[1] > 0 ? 0.62 : 0.62 - b[1] * 0.02, y = b[1] > 0 ? b[1] * 0.3 : b[1] * 0.62; return [[-0.18 + b[0] * w, -0.3 + y, b[2] * 0.28], r(7) < 0.08 ? red : paint([0.5, 0.62, 0.85], l * 0.8)] }
  if (q < 0.76) { const y = r(5) * 0.8, z = 0.29 * Math.sqrt(Math.max(0, 1 - (y / 0.62 - 0.3) ** 2)); return [[-0.18 + (r(4) - 0.5) * 0.015, -0.12 - y, z], red] }
  if (q < 0.88) { const e = Math.max(Math.abs(b[0]), Math.abs(b[1]), Math.abs(b[2])); return [[0.68 + (b[0] / e) * 0.21, 0.42 + (b[1] / e) * 0.16, (b[2] / e) * 0.16], ice(0.35 + l * 0.8)] }
  if (q < 0.91) { const s = r(6) < 0.5 ? -1 : 1; return [[0.68 + s * 0.09 + b[0] * 0.035, 0.42 + b[1] * 0.05, 0.19], red] }
  if (q < 0.98) return [[0.68 + b[0] * 0.14, 0.09 + b[1] * 0.14, b[2] * 0.12], ice(0.3 + l * 0.7)]
  return [[0.68, 0.58 + r(4) * 0.13, 0], red]
})
const pig = (n: number) => make(n, 0.1, (_, r) => {
  const q = r(0), b = ball(r, 1), l = 0.3 + lamp(...b), cream: V = [1.15, 1.0, 0.86], ginger: V = [1.15, 0.52, 0.16], pink: V = [1.4, 0.55, 0.85]
  // Three-quarter view: the body runs back, the head comes forward to the right.
  if (q < 0.5) { const x = b[0] * 0.78, coat = x < -0.28 ? ginger : x < 0.12 ? cream : ginger; return [[x - 0.16, b[1] * (0.5 - 0.06 * b[0]) - 0.05, b[2] * 0.48], paint(coat, l)] }
  if (q < 0.76) return [[0.58 + b[0] * 0.38, 0.1 + b[1] * (0.36 - 0.06 * b[0]), b[2] * 0.36], paint(Math.abs(b[2]) < 0.3 ? cream : ginger, l)]
  if (q < 0.83) { const s = r(4) < 0.5 ? -1 : 1; return [[0.42 + b[0] * 0.13, 0.42 + b[1] * 0.12, s * (0.24 + b[2] * 0.05)], paint(pink, 0.4 + l * 0.6)] }
  if (q < 0.87) { const s = r(4) < 0.5 ? -1 : 1; return [[0.74 + b[0] * 0.05, 0.2 + b[1] * 0.055, s * 0.3 + b[2] * 0.03], [0.2, 1.1, 1.4]] }
  if (q < 0.9) return [[0.95 + b[0] * 0.03, 0.06 + b[1] * 0.04, b[2] * 0.07], pink]
  if (q < 0.95) { const f = Math.floor(r(4) * 4); return [[(f < 2 ? -0.55 : 0.28) + b[0] * 0.13, -0.55 + b[1] * 0.05, (f % 2 ? -1 : 1) * 0.26 + b[2] * 0.08], pink] }
  // The headset of someone on duty.
  const a = r(4) * 3.1416; return [[0.5 + (r(5) - 0.5) * 0.04, 0.12 + Math.sin(a) * 0.41, Math.cos(a) * 0.4], [0.3, 1.0, 1.3]]
})
const planet = (n: number) => make(n, 0.3, (_, r) => {
  if (r(0) < 0.07) { const b = ball(r, 1); return [[1.12 + b[0] * 0.11, 0.42 + b[1] * 0.11, 0.1 + b[2] * 0.11], ice(0.3 + lamp(...b))] }
  if (r(0) < 0.13) { const a = r(1) * 6.283; return [[Math.cos(a) * 1.2, Math.sin(a) * 0.45, Math.sin(a) * 1.1], [0.12, 0.4, 0.42]] }
  const b = ball(r, 1), [x, y, z] = b, h = Math.sin(x * 3.1 + y * 1.7 + 0.6) + Math.sin(y * 4.3 - z * 2.6) + Math.sin(z * 3.7 + x * 2.2 + 1.9) + 0.5 * Math.sin(x * 9 + z * 7) + 0.4 * Math.sin(y * 13 - x * 8), land = h > 0.35, l = 0.18 + lamp(x, y, z) * 1.05, R = 0.84 + (land ? 0.02 + Math.max(0, h - 1) * 0.02 : 0)
  if (r(4) < 0.12 && Math.sin(y * 9 + Math.sin(x * 4)) > 0.4) return [[x * 0.9, y * 0.9, z * 0.9], ice(l * 1.2)]
  return [[x * R, y * R, z * R], Math.abs(y) > 0.86 ? ice(l * 1.3) : land ? [0.5 * l, 1.15 * l, 0.5 * l] : [0.08 * l, 0.42 * l, 0.85 * l]]
})

/** The word ALLAN, five plates deep, taken from the site's own typeface. */
const name = (n: number) => {
  const c = document.createElement('canvas'), x = c.getContext('2d')!; c.width = 700; c.height = 200
  x.font = "700 190px 'Chakra Petch', sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ALLAN', 350, 108)
  const d = x.getImageData(0, 0, 700, 200).data, on: number[] = []
  for (let i = 0; i < 140000; i++) if (d[i * 4 + 3] > 128) on.push(i)
  return make(n, 0.05, (_, r) => { const i = on[Math.floor(r(0) * on.length)] ?? 0, layer = Math.floor(r(1) * 5), front = layer === 4; return [[((i % 700) + r(2) - 350) / 205, (100 - Math.floor(i / 700) - r(3)) / 205, layer * 0.05 - 0.1], front ? [1.1, 1.2, 1.25] : [0.9, 0.1, 0.2]] })
}

const scaled = (f: (n: number) => Shape, k: number) => (n: number) => { const s = f(n); s.p.forEach((v, i) => { s.p[i] = v * k }); return s }
export const shapes: Record<ShapeName, (n: number) => Shape> = { mask, paw, book, layers, atom, letter, dust, name, dial: scaled(dial, 0.86), isles, twin: scaled(twin, 0.92), pig, planet: scaled(planet, 0.9) }
