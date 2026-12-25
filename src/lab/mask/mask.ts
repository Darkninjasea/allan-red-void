import * as THREE from 'three'
import { Spring } from '@/motion/spring'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { EYE, PLATES, closeMid, faceZ, hornGeometry, mirror, wrapPlate, type Finish, type PlateGroup } from './plates'
import { armourMaps, glowTexture, rng } from './textures'

interface Part {
  node: THREE.Object3D
  home: THREE.Vector3
  drift: THREE.Vector3
  spin: THREE.Vector3
  /** Each part has its own weight, so big plates lag behind small ones. */
  spring: Spring
}

/** The mask as a set of separable armour parts. `update` places them for a given state. */
export class Mask {
  readonly root = new THREE.Group()
  private parts: Part[] = []
  private materials = new Map<string, THREE.MeshStandardMaterial>()
  private eyes: THREE.Mesh[] = []
  private halos: THREE.Sprite[] = []
  private eyeMaterial = new THREE.MeshBasicMaterial({ toneMapped: false })
  private haloMaterial: THREE.SpriteMaterial
  private maps: ReturnType<typeof armourMaps>

  constructor(textureSize: number) {
    this.maps = armourMaps(textureSize)
    this.haloMaterial = new THREE.SpriteMaterial({
      map: glowTexture(), color: '#ff1d3f', blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    })
    this.buildPlates()
    this.buildHorns()
    this.buildSides()
    this.buildCore()
    this.buildEyes()
  }

  private material(group: PlateGroup, finish: Finish) {
    const key = `${group}-${finish}`
    let m = this.materials.get(key)
    if (!m) {
      const bone = finish === 'bone'
      m = new THREE.MeshStandardMaterial({
        color: bone ? '#d6d7dd' : '#2a262c', metalness: bone ? 0.82 : 0.95, roughness: bone ? 0.55 : 0.62,
        bumpMap: this.maps.bump, bumpScale: bone ? 3.2 : 2.6, roughnessMap: this.maps.rough,
        envMapIntensity: bone ? 0.95 : 1.5,
      })
      this.materials.set(key, m)
    }
    return m
  }

  private add(node: THREE.Object3D, centre: THREE.Vector3, seed: number, reach = 1) {
    const r = rng(seed)
    const drift = centre.clone().sub(new THREE.Vector3(0, -0.15, -0.1))
    drift.z = drift.z * 0.9 + 0.2
    drift.multiplyScalar((0.95 + r() * 0.35) * reach)
    this.parts.push({
      node, home: node.position.clone(), drift,
      spring: new Spring(0, 95, 9.5, 0.55 + this.weight(node) * 1.5 + r() * 0.25),
      spin: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.9),
    })
    this.root.add(node)
  }

  private weight(node: THREE.Object3D) {
    const size = new THREE.Box3().setFromObject(node).getSize(new THREE.Vector3())
    return Math.min(1.6, size.x * size.y + size.z * 0.3)
  }

  /** Re-centres a geometry on its own middle, so a part spins about itself when it drifts. */
  private static centred(geo: THREE.BufferGeometry, mat: THREE.Material) {
    geo.computeBoundingBox()
    const c = geo.boundingBox!.getCenter(new THREE.Vector3())
    geo.translate(-c.x, -c.y, -c.z)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.copy(c)
    return mesh
  }

  private buildPlates() {
    PLATES.forEach((spec, i) => {
      const outlines = spec.side === 'mid' ? [closeMid(spec.points)] : [spec.points, mirror(spec.points)]
      outlines.forEach((o, k) => {
        const mesh = Mask.centred(wrapPlate(o, spec.lift), this.material(spec.group, spec.finish))
        this.add(mesh, mesh.position, i * 7 + k)
      })
    })
  }

  private buildHorns() {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const main = [v(0.6, 0.86, 0.42), v(0.86, 1.2, 0.36), v(1.2, 1.62, 0.12), v(1.36, 2.2, 0.02), v(1.14, 2.78, 0.2), v(0.84, 3.05, 0.42)]
    const small = [v(0.98, 0.3, 0.2), v(1.3, 0.42, 0.06), v(1.52, 0.78, -0.02), v(1.56, 1.2, 0.08)]
    for (const s of [1, -1]) {
      ;([[main, 0.235, 15], [small, 0.105, 8]] as const).forEach(([pts, r, rings], k) => {
        const curve = new THREE.CatmullRomCurve3(pts.map((p) => v(p.x * s, p.y, p.z)))
        const geo = hornGeometry(curve, r, rings)
        const mesh = Mask.centred(geo, this.material('creative', k ? 'bone' : 'iron'))
        this.add(mesh, mesh.position.clone().multiplyScalar(0.62), 90 + k + s, 0.9)
      })
    }
  }

  private buildSides() {
    const iron = this.material('tools', 'iron'), bone = this.material('tools', 'bone')
    for (const s of [1, -1]) {
      const hub = new THREE.Group()
      const disc = new THREE.CylinderGeometry(0.27, 0.31, 0.16, 8)
      const ring = new THREE.TorusGeometry(0.2, 0.026, 8, 24).rotateX(Math.PI / 2).translate(0, 0.09, 0)
      const cap = new THREE.CylinderGeometry(0.075, 0.11, 0.1, 6).translate(0, 0.11, 0)
      hub.add(new THREE.Mesh(disc, iron), new THREE.Mesh(mergeGeometries([ring, cap])!, bone))
      hub.rotation.z = -s * (Math.PI / 2)
      hub.position.set(s * 1.13, -0.02, -0.08)
      this.add(hub, hub.position, 120 + s)
      const tubes = [0, 1, 2].map((i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * (0.72 - i * 0.1), -1.02 - i * 0.12, 0.42), new THREE.Vector3(s * (1.02 - i * 0.05), -1.0 - i * 0.16, 0.12),
        new THREE.Vector3(s * (1.08 - i * 0.04), -0.55 - i * 0.12, -0.2), new THREE.Vector3(s * (0.95 - i * 0.06), -0.1 - i * 0.1, -0.35),
      ]), 26, 0.042, 8))
      const cable = new THREE.Mesh(mergeGeometries(tubes)!, this.material('backend', 'iron'))
      this.add(cable, new THREE.Vector3(s * 0.9, -0.7, -0.4), 140 + s, 0.8)
    }
  }

  /** The dark skull under the armour: hides the gaps and carries the crimson seam light. */
  private buildCore() {
    const outline = closeMid([[0, 1.12], [0.4, 0.98], [0.72, 0.8], [1.0, 0.5], [1.04, 0], [0.96, -0.4], [0.82, -0.9], [0.62, -1.25], [0.34, -1.52], [0, -1.7]])
    const geo = wrapPlate(outline, -0.16, 0.3, 0.05, 0.12)
    const mat = new THREE.MeshStandardMaterial({ color: '#080607', metalness: 0.4, roughness: 0.75, emissive: '#5c0412', emissiveIntensity: 0.35 })
    this.materials.set('core', mat)
    const mesh = new THREE.Mesh(geo, mat)
    this.root.add(mesh)
  }

  private buildEyes() {
    for (const s of [1, -1]) {
      const geo = wrapPlate(s > 0 ? EYE : mirror(EYE), -0.035, 0.05, 0.012, 0.06)
      const mesh = Mask.centred(geo, this.eyeMaterial)
      this.eyes.push(mesh)
      this.root.add(mesh)
      ;[[0.42, 0.13, 1.5, 0.75], [0.36, 0.09, 0.55, 0.3]].forEach(([x, y, w, h]) => {
        const halo = new THREE.Sprite(this.haloMaterial)
        halo.position.set(s * x, y, faceZ(x, y) + 0.12)
        halo.userData.size = [w, h]
        this.halos.push(halo)
        this.root.add(halo)
      })
    }
  }

  setWire(on: boolean) { for (const m of this.materials.values()) m.wireframe = on }

  setFinish(roughness: number) {
    for (const [key, m] of this.materials) if (key !== 'core') m.roughness = roughness * (key.endsWith('bone') ? 1 : 1.12)
  }

  update(time: number, dt: number, s: { explode: number; blink: number }) {
    this.parts.forEach((p, i) => {
      const e = dt > 0 ? p.spring.step(s.explode, dt) : (p.spring.value = s.explode)
      const hover = s.explode > 0.01 ? Math.sin(time * 0.7 + i * 1.7) * 0.035 * Math.min(1, s.explode * 2) : 0
      p.node.position.copy(p.home).addScaledVector(p.drift, e)
      p.node.position.y += hover
      if (p.node instanceof THREE.Group) return
      p.node.rotation.set(p.spin.x * e, p.spin.y * e, p.spin.z * e)
    })
    const k = 1
    this.eyeMaterial.color.setRGB(0.04 + 0.95 * k, 0.003 + 0.012 * k * k, 0.006 + 0.03 * k)
    this.haloMaterial.opacity = Math.min(1, k * 0.5)
    for (const e of this.eyes) e.scale.y = Math.max(0.06, s.blink)
    for (const h of this.halos) {
      const [w, hh] = h.userData.size as number[]
      h.scale.set(w * (0.8 + k * 0.25), hh * (0.8 + k * 0.25) * Math.max(0.2, s.blink), 1)
    }
  }

  dispose() {
    this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
    for (const m of this.materials.values()) m.dispose()
    this.eyeMaterial.dispose(); this.haloMaterial.map?.dispose(); this.haloMaterial.dispose()
    this.maps.bump.dispose(); this.maps.rough.dispose()
  }
}
