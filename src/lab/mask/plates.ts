/**
 * Geometry for the signature mask.
 *
 * Every armour plate is a 2D outline (front view, right half of the face) that is
 * tessellated, wrapped over one shared face surface, then given a chamfer and depth.
 * Nothing here is downloaded: the mask is original and costs no network requests.
 */
import * as THREE from 'three'

export type PlateGroup = 'frontend' | 'backend' | 'database' | 'creative' | 'tools'
export type Finish = 'bone' | 'iron'
type P = [number, number]

export interface PlateSpec {
  id: string
  group: PlateGroup
  finish: Finish
  /** 'mid' outlines are mirrored into one closed plate; 'pair' outlines make a left and a right plate. */
  side: 'mid' | 'pair'
  lift?: number
  points: P[]
}

/** Smooth minimum: where two flat faces meet, the crease gets a small machined bevel. */
const smin = (a: number, b: number, k = 0.05) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25 }

/** Height of the face at a point of the front view: flat machined faces, folded around a keel down the middle. */
export function faceZ(x: number, y: number): number {
  const ax = Math.abs(x)
  let z = smin(1.2 - 0.42 * ax, 1.72 - 1.3 * ax)
  z = smin(z, 3.1 - 2.75 * ax)
  z = smin(z, 1.46 - 0.3 * ax - 0.52 * y)
  z = smin(z, 1.62 - 0.75 * ax + 0.42 * y)
  return Math.max(z, -0.2)
}

/** One band of glass from ear to ear, dropping to a point at the nose. */
export const VISOR: P[] = [[0, 0.13], [0.3, 0.19], [0.8, 0.42], [1.09, 0.64], [1.1, 0.4], [0.88, 0.14], [0.42, -0.07], [0.15, -0.13], [0, -0.26]]

const slat = (i: number): PlateSpec => ({ id: `slat-${i}`, group: 'backend', finish: i % 2 ? 'bone' : 'iron', side: 'pair', lift: 0.03 - i * 0.012,
  points: ([[0.035, -0.98], [0.16, -0.86], [0.33, -0.73], [0.4, -0.8], [0.2, -0.95], [0.035, -1.08]] as P[]).map(([x, y]): P => [x + (x > 0.1 ? i * 0.025 : 0), y - i * 0.145]) })

export const PLATES: PlateSpec[] = [
  { id: 'crest', group: 'database', finish: 'iron', side: 'mid', lift: 0.09, points: [[0, 1.8], [0.07, 1.36], [0.17, 1.02], [0.12, 0.62], [0.17, 0.35], [0, 0.2]] },
  { id: 'forehead', group: 'frontend', finish: 'bone', side: 'pair', lift: 0.02, points: [[0.19, 1.0], [0.36, 1.2], [0.52, 1.06], [0.62, 0.84], [0.5, 0.56], [0.2, 0.4], [0.14, 0.62]] },
  { id: 'crown', group: 'frontend', finish: 'iron', side: 'pair', lift: 0, points: [[0.55, 1.06], [0.76, 0.98], [0.94, 0.72], [0.55, 0.55], [0.67, 0.84]] },
  { id: 'brow', group: 'tools', finish: 'bone', side: 'pair', lift: 0.12, points: [[0.03, 0.17], [0.3, 0.23], [0.8, 0.46], [1.1, 0.68], [1.3, 1.06], [0.95, 0.68], [0.5, 0.45], [0.19, 0.34]] },
  { id: 'side', group: 'tools', finish: 'iron', side: 'pair', lift: 0.02, points: [[0.92, 0.13], [1.09, 0.32], [1.12, -0.05], [1.06, -0.44], [0.93, -0.2]] },
  { id: 'nose', group: 'database', finish: 'iron', side: 'mid', lift: 0.07, points: [[0, -0.31], [0.13, -0.19], [0.21, -0.42], [0.13, -0.8], [0, -0.92]] },
  { id: 'cheek', group: 'frontend', finish: 'bone', side: 'pair', lift: 0.05, points: [[0.18, -0.18], [0.42, -0.12], [0.87, 0.09], [0.89, -0.2], [1.02, -0.45], [0.7, -0.44], [0.34, -0.62], [0.25, -0.42]] },
  { id: 'gill-a', group: 'backend', finish: 'iron', side: 'pair', lift: 0.03, points: [[0.38, -0.65], [0.7, -0.49], [1.02, -0.5], [1.0, -0.62], [0.72, -0.6], [0.44, -0.74]] },
  { id: 'jaw', group: 'backend', finish: 'iron', side: 'pair', lift: 0.05, points: [[0.47, -0.79], [0.73, -0.65], [0.98, -0.67], [0.88, -1.06], [0.6, -1.42], [0.52, -1.1]] },
  slat(0), slat(1), slat(2),
  { id: 'chin', group: 'backend', finish: 'bone', side: 'mid', lift: 0.08, points: [[0, -1.55], [0.2, -1.42], [0.44, -1.24], [0.57, -1.47], [0.3, -1.7], [0.12, -1.9], [0, -2.08]] },
]

function densify(points: P[], max: number): P[] {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length]
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / max))
    return Array.from({ length: n }, (_, k): P => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
  })
}

function inset(points: P[], d: number): P[] {
  const n = points.length
  return points.map((p, i) => {
    const a = points[(i + n - 1) % n], b = points[(i + 1) % n]
    const l1 = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, l2 = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
    const nx = -(p[1] - a[1]) / l1 - (b[1] - p[1]) / l2, ny = (p[0] - a[0]) / l1 + (b[0] - p[0]) / l2
    const l = Math.hypot(nx, ny) || 1
    return [p[0] + (nx / l) * d, p[1] + (ny / l) * d]
  })
}

/** Splits every edge longer than `max`, keeping neighbouring triangles joined. */
function tessellate(verts: P[], tris: number[][], max: number): number[][] {
  for (let pass = 0; pass < 6; pass++) {
    const mids = new Map<string, number>()
    let split = false
    const mid = (a: number, b: number) => {
      const [p, q] = [verts[a], verts[b]]
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) <= max) return -1
      const key = a < b ? `${a},${b}` : `${b},${a}`
      let m = mids.get(key)
      if (m === undefined) {
        m = verts.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]) - 1
        mids.set(key, m)
      }
      split = true
      return m
    }
    const next: number[][] = []
    for (const [a, b, c] of tris) {
      const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a)
      const ring = [a, ab, b, bc, c, ca].filter((v) => v >= 0)
      if (ring.length === 3) next.push([a, b, c])
      else if (ring.length === 6) next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca])
      else {
        // Fan from a midpoint so no zero-area triangle appears along a split edge.
        const s = ring.findIndex((v) => v === ab || v === bc || v === ca)
        const r = [...ring.slice(s), ...ring.slice(0, s)]
        for (let i = 1; i < r.length - 1; i++) next.push([r[0], r[i], r[i + 1]])
      }
    }
    tris = next
    if (!split) break
  }
  return tris
}

const uvOf = (x: number, y: number) => [(x + 1.3) / 2.6, (y + 2.1) / 3.9]

export function wrapPlate(outline: P[], lift = 0, depth = 0.13, chamfer = 0.022, max = 0.05): THREE.BufferGeometry {
  let pts = outline
  if (THREE.ShapeUtils.area(pts.map(([x, y]) => new THREE.Vector2(x, y))) < 0) pts = [...pts].reverse()
  const outer = densify(pts, max)
  const inner = inset(outer, chamfer)
  const verts = inner.map((p): P => [...p])
  const tris = tessellate(verts, THREE.ShapeUtils.triangulateShape(verts.map(([x, y]) => new THREE.Vector2(x, y)), []), max * 1.6)

  const pos: number[] = [], nor: number[] = [], uv: number[] = []
  const e = 0.01
  for (const t of tris) for (const i of t) {
    const [x, y] = verts[i]
    const nx = (faceZ(x - e, y) - faceZ(x + e, y)) / (2 * e), ny = (faceZ(x, y - e) - faceZ(x, y + e)) / (2 * e)
    const l = Math.hypot(nx, ny, 1)
    pos.push(x, y, faceZ(x, y) + lift)
    nor.push(nx / l, ny / l, 1 / l)
    uv.push(...uvOf(x, y))
  }
  const v = (p: P, z: number) => new THREE.Vector3(p[0], p[1], z)
  const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize()
    for (const q of [a, b, c, a, c, d]) {
      pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); uv.push(...uvOf(q.x, q.y))
    }
  }
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    const z = (p: P) => faceZ(p[0], p[1]) + lift
    const [a, b, A, B] = [inner[i], inner[j], outer[i], outer[j]]
    quad(v(A, z(A) - chamfer * 1.3), v(B, z(B) - chamfer * 1.3), v(b, z(b)), v(a, z(a)))
    quad(v(A, z(A) - depth), v(B, z(B) - depth), v(B, z(B) - chamfer * 1.3), v(A, z(A) - chamfer * 1.3))
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return geo
}

export const mirror = (points: P[]): P[] => points.map(([x, y]) => [-x, y])
export const closeMid = (points: P[]): P[] => [...points, ...points.filter(([x]) => x > 0).reverse().map(([x, y]): P => [-x, y])]

/** One length of a blade swept along a curve: a flat diamond in section, thickest at the root, with hard edges. */
export function bladeGeometry(curve: THREE.Curve<THREE.Vector3>, radius: (t: number) => number, t0: number, t1: number, seg = 16) {
  const frames = curve.computeFrenetFrames(200, false), pos: number[] = [], uv: number[] = [], rows: THREE.Vector3[][] = []
  for (let i = 0; i <= seg; i++) {
    const t = t0 + ((t1 - t0) * i) / seg, c = curve.getPointAt(t), k = Math.round(t * 200), cap = i === 0 || i === seg ? 0.86 : 1
    const r = radius(t) * cap, forward = new THREE.Vector3(0, 0, 1).addScaledVector(frames.tangents[k], -frames.tangents[k].z).normalize(), across = new THREE.Vector3().crossVectors(frames.tangents[k], forward)
    rows.push([[0, 1], [1.05, 0.18], [0.55, -0.75], [-0.55, -0.75], [-1.05, 0.18]].map(([a, b]) => c.clone().addScaledVector(across, a * r).addScaledVector(forward, b * r * 0.9)))
  }
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { for (const p of [a, b, c]) { pos.push(p.x, p.y, p.z); uv.push(0.02, 0.02) } }
  const n = rows[0].length
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = rows[i][j], b = rows[i][(j + 1) % n], c = rows[i + 1][(j + 1) % n], d = rows[i + 1][j]; tri(a, b, c); tri(a, c, d) }
  for (let j = 1; j < n - 1; j++) { tri(rows[0][0], rows[0][j + 1], rows[0][j]); tri(rows[seg][0], rows[seg][j], rows[seg][j + 1]) }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals()
  return geo
}
