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

const g = (d: number, s: number) => Math.exp(-(d * d) / (s * s))

/** Height of the face at a point of the front view. */
export function faceZ(x: number, y: number): number {
  const ax = Math.abs(x)
  let z = 1.05 * Math.sqrt(Math.max(0.015, 1 - (ax / 1.24) ** 2 - (y / 2.15) ** 2))
  z += 0.3 * g(x, 0.13) * g(y + 0.32, 0.34)
  z += 0.13 * g(y - (0.16 + ax * 0.5), 0.13) * g(ax - 0.4, 0.5)
  z += 0.15 * g(ax - 0.56, 0.24) * g(y + 0.17, 0.2)
  z -= 0.17 * g(ax - 0.44, 0.22) * g(y + 0.7, 0.24)
  z -= 0.16 * g(ax - 0.4, 0.2) * g(y - 0.12, 0.12)
  z += 0.12 * g(x, 0.36) * g(y + 0.8, 0.26)
  z += 0.2 * g(x, 0.2) * g(y + 1.5, 0.32)
  z += 0.07 * g(x, 0.1) * g(y - 0.8, 0.5)
  return z
}

export const EYE: P[] = [
  [0.155, -0.015], [0.27, 0.105], [0.48, 0.215], [0.7, 0.315], [0.62, 0.17], [0.5, 0.075], [0.34, 0.005],
]

export const PLATES: PlateSpec[] = [
  { id: 'crest', group: 'database', finish: 'iron', side: 'mid', lift: 0.07,
    points: [[0, 1.72], [0.07, 1.3], [0.17, 1.06], [0.115, 0.72], [0.12, 0.45], [0.05, 0.2], [0, 0.1]] },
  { id: 'nose', group: 'database', finish: 'bone', side: 'mid', lift: 0.03,
    points: [[0, 0.06], [0.055, 0.12], [0.1, -0.02], [0.13, -0.28], [0.2, -0.44], [0.11, -0.52], [0, -0.63]] },
  { id: 'forehead', group: 'frontend', finish: 'bone', side: 'pair',
    points: [[0.19, 1.02], [0.33, 1.2], [0.42, 1.0], [0.6, 0.98], [0.72, 0.72], [0.46, 0.5], [0.15, 0.3], [0.145, 0.7]] },
  { id: 'brow', group: 'tools', finish: 'iron', side: 'pair', lift: 0.09,
    points: [[0.075, 0.13], [0.16, 0.27], [0.46, 0.46], [0.78, 0.66], [1.14, 0.98], [0.93, 0.5], [0.74, 0.36], [0.47, 0.25], [0.26, 0.14], [0.13, 0.01]] },
  { id: 'temple', group: 'tools', finish: 'iron', side: 'pair',
    points: [[0.97, 0.5], [1.09, 0.56], [1.12, 0.12], [1.06, -0.26], [0.84, 0.02], [0.78, 0.3]] },
  { id: 'cheekbone', group: 'frontend', finish: 'bone', side: 'pair', lift: 0.03,
    points: [[0.13, -0.05], [0.33, -0.035], [0.52, 0.035], [0.66, 0.14], [0.75, 0.29], [0.8, 0.0], [1.03, -0.3], [0.93, -0.55], [0.72, -0.36], [0.52, -0.34], [0.23, -0.41], [0.16, -0.27]] },
  { id: 'cheek', group: 'frontend', finish: 'iron', side: 'pair', lift: -0.01,
    points: [[0.25, -0.46], [0.52, -0.39], [0.7, -0.41], [0.9, -0.6], [0.84, -0.95], [0.66, -1.3], [0.56, -0.92], [0.4, -0.7]] },
  { id: 'lip', group: 'backend', finish: 'bone', side: 'mid', lift: 0.05,
    points: [[0, -0.67], [0.12, -0.565], [0.22, -0.48], [0.37, -0.71], [0.53, -0.94], [0.56, -1.12], [0.38, -0.93], [0.2, -0.82], [0, -0.79]] },
  { id: 'fang-a', group: 'backend', finish: 'bone', side: 'pair', lift: 0.0,
    points: [[0.015, -0.81], [0.115, -0.825], [0.1, -0.93], [0.065, -1.0], [0.03, -0.93]] },
  { id: 'fang-b', group: 'backend', finish: 'bone', side: 'pair', lift: 0.03,
    points: [[0.13, -0.825], [0.255, -0.87], [0.25, -1.0], [0.205, -1.2], [0.16, -1.0]] },
  { id: 'fang-c', group: 'backend', finish: 'bone', side: 'pair', lift: 0.0,
    points: [[0.275, -0.88], [0.37, -0.945], [0.37, -1.05], [0.345, -1.13], [0.3, -1.03]] },
  { id: 'fang-d', group: 'backend', finish: 'bone', side: 'pair', lift: -0.01,
    points: [[0.39, -0.955], [0.47, -1.04], [0.47, -1.13], [0.45, -1.2], [0.405, -1.1]] },
  { id: 'chin', group: 'backend', finish: 'iron', side: 'mid', lift: 0.05,
    points: [[0, -1.1], [0.09, -1.15], [0.2, -1.27], [0.32, -1.19], [0.46, -1.26], [0.6, -1.2], [0.6, -1.42], [0.38, -1.62], [0.16, -1.76], [0, -2.08]] },
  { id: 'chinblade', group: 'backend', finish: 'bone', side: 'mid', lift: 0.13,
    points: [[0, -1.3], [0.08, -1.42], [0.05, -1.7], [0, -1.98]] },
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

export function wrapPlate(outline: P[], lift = 0, depth = 0.13, chamfer = 0.02, max = 0.075): THREE.BufferGeometry {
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

/** A ridged, tapering horn swept along a curve. */
export function hornGeometry(curve: THREE.Curve<THREE.Vector3>, radius: number, rings: number, seg = 72, radial = 14) {
  const frames = curve.computeFrenetFrames(seg, false)
  const pos: number[] = [], uv: number[] = [], index: number[] = []
  for (let i = 0; i <= seg; i++) {
    const t = i / seg
    const c = curve.getPointAt(t)
    const ridge = 1 + 0.13 * (1 - ((t * rings) % 1)) * Math.max(0, 1 - t * 1.25)
    const r = radius * Math.pow(1 - t, 0.72) * ridge + 0.002
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const p = c.clone()
        .addScaledVector(frames.normals[i], Math.cos(a) * r)
        .addScaledVector(frames.binormals[i], Math.sin(a) * r * 0.82)
      pos.push(p.x, p.y, p.z); uv.push(j / radial, t * 2)
      if (i < seg && j < radial) {
        const k = i * (radial + 1) + j
        index.push(k, k + 1, k + radial + 1, k + 1, k + radial + 2, k + radial + 1)
      }
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
