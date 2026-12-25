import * as THREE from 'three'
import { Spring } from '@/motion/spring'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { PLATES, VISOR, bladeGeometry, closeMid, mirror, wrapPlate, type Finish, type PlateGroup } from './plates'
import { armourMaps, glowTexture, rng } from './textures'

interface Part {
  node: THREE.Object3D
  home: THREE.Vector3
  drift: THREE.Vector3
  spin: THREE.Vector3
  /** Each part has its own weight, so big plates lag behind small ones. */
  spring: Spring
}

/** Dark glass with a slash of light over each eye, fine display rows, and a pulse that runs outward from the nose. */
const GLASS = {
  vertexShader: 'varying vec2 at; varying vec3 n, e; void main(){ at = vec2(uv.x * 2.6 - 1.3, uv.y * 3.9 - 2.1); vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; e = -m.xyz; gl_Position = projectionMatrix * m; }',
  fragmentShader: `varying vec2 at; varying vec3 n, e; uniform vec3 tint; uniform float t, power;
void main(){
  float x = abs(at.x), d = at.y - (0.02 + (x - 0.16) * 0.47), w = 0.052 * smoothstep(0.1, 0.42, x) * (1.0 - 0.75 * smoothstep(0.45, 1.05, x));
  float slash = smoothstep(w, w * 0.45, abs(d)) * step(0.13, x), near = exp(-abs(d) * 17.0) * smoothstep(0.02, 0.3, x);
  float rows = 0.35 + 0.65 * step(0.45, fract(at.y * 46.0)), run = fract(t * 0.32) * 1.9 - 0.2, pulse = exp(-pow((x - run) * 9.0, 2.0));
  float dip = 1.0 - 0.45 * step(0.985, fract(sin(floor(t * 14.0) * 12.99) * 43758.5));
  float rim = pow(1.0 - abs(dot(normalize(n), normalize(e))), 3.0);
  vec3 c = vec3(0.006, 0.009, 0.014) + tint * (near * 0.5 * rows + pulse * 0.42 * rows + 0.045 * rows) * power * dip;
  c += (tint * 3.0 + vec3(0.9, 0.55, 0.6)) * slash * power * dip * (1.0 + pulse * 0.7) + vec3(0.35, 0.55, 0.75) * rim * 0.45;
  gl_FragColor = vec4(c, 1.0);
}`,
}

/** The mask as a set of separable armour parts. `update` places them for a given state. */
export class Mask {
  readonly root = new THREE.Group()
  private parts: Part[] = []
  private materials = new Map<string, THREE.MeshStandardMaterial>()
  private tint = new THREE.Color('#ff2246')
  /** Everything that shines, tinted together. */
  private neon = new THREE.MeshBasicMaterial({ toneMapped: false })
  private glass = new THREE.ShaderMaterial({ ...GLASS, uniforms: { tint: { value: this.tint }, t: { value: 0 }, power: { value: 1 } }, toneMapped: false })
  private halo = new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  /** The light that shows between the plates; it goes out as they leave. */
  private seam = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true })
  private seamMesh!: THREE.Mesh
  private rotors: THREE.Object3D[] = []
  private orbit = new THREE.Group()
  private orbitLight = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
  private maps: ReturnType<typeof armourMaps>
  private power = 1

  constructor(textureSize: number) {
    this.maps = armourMaps(textureSize)
    this.buildPlates(); this.buildHorns(); this.buildSides(); this.buildCore(); this.buildVisor(); this.buildOrbit()
  }

  private material(group: PlateGroup, finish: Finish) {
    const key = `${group}-${finish}`
    let m = this.materials.get(key)
    if (!m) {
      const pale = finish === 'bone'
      m = new THREE.MeshStandardMaterial({
        color: pale ? '#dfe6ee' : '#4a586a', metalness: pale ? 0.4 : 0.85, roughness: pale ? 0.5 : 0.46,
        bumpMap: this.maps.bump, bumpScale: 2.4, roughnessMap: this.maps.rough, emissiveMap: this.maps.light, envMapIntensity: pale ? 0.8 : 1.9,
      })
      this.materials.set(key, m)
    }
    return m
  }

  private add(node: THREE.Object3D, centre: THREE.Vector3, seed: number, reach = 1) {
    const r = rng(seed), drift = centre.clone().sub(new THREE.Vector3(0, -0.15, -0.1))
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
      outlines.forEach((o, k) => { const mesh = Mask.centred(wrapPlate(o, spec.lift), this.material(spec.group, spec.finish)); this.add(mesh, mesh.position, i * 7 + k) })
    })
  }

  /** Two blades a side, cut into lengths. Light runs through the core and shows at every cut and along the leading edge. */
  private buildHorns() {
    const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
    const main = { pts: [v(0.62, 0.9, 0.5), v(0.98, 1.2, 0.3), v(1.34, 1.66, 0.08), v(1.44, 2.18, 0.04), v(1.24, 2.74, 0.24)], r: 0.215, cuts: [0, 0.2, 0.42, 0.66, 1] }
    const small = { pts: [v(1.02, 0.3, 0.12), v(1.36, 0.36, -0.12), v(1.66, 0.66, -0.3), v(1.78, 1.12, -0.36)], r: 0.12, cuts: [0, 0.42, 1] }
    for (const s of [1, -1]) [main, small].forEach(({ pts, r, cuts }, k) => {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => v(p.x * s, p.y, p.z))), wide = (t: number) => r * Math.pow(1 - t, 0.8) + 0.004
      for (let i = 0; i < cuts.length - 1; i++) {
        const node = new THREE.Group(), last = i === cuts.length - 2, a = cuts[i] + (i ? 0.012 : 0), b = cuts[i + 1] - (last ? 0 : 0.012)
        const geo = bladeGeometry(curve, wide, a, b), centre = curve.getPointAt((a + b) / 2), edge: THREE.Vector3[] = []
        for (let q = 0; q <= 10; q++) { const t = a + 0.02 + ((b - a - 0.04) * q) / 10, T = curve.getTangentAt(t); edge.push(curve.getPointAt(t).add(v(0, 0, 1).addScaledVector(T, -T.z).normalize().multiplyScalar(wide(t) * 0.9 + 0.002))) }
        const strip = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 14, k ? 0.006 : 0.0095, 5), core = new THREE.TubeGeometry(new THREE.LineCurve3(curve.getPointAt(Math.max(0, a - 0.02)), curve.getPointAt(Math.min(1, a + 0.03))), 1, wide(a) * 0.62, 6)
        for (const g of [geo, strip, core]) g.translate(-centre.x, -centre.y, -centre.z)
        node.add(new THREE.Mesh(geo, this.material('creative', (i + k) % 2 ? 'bone' : 'iron')), new THREE.Mesh(strip, this.neon))
        if (i) node.add(new THREE.Mesh(core, this.neon))
        node.position.copy(centre)
        this.add(node, centre.clone().multiplyScalar(0.5), 90 + k * 10 + i + s, 0.9 + i * 0.18)
      }
    })
  }

  private buildSides() {
    const iron = this.material('tools', 'iron'), bone = this.material('tools', 'bone')
    const blank = <T extends THREE.BufferGeometry>(g: T) => { const u = g.getAttribute('uv'); for (let i = 0; i < u.count; i++) u.setXY(i, 0.02, 0.02); return g }
    for (const s of [1, -1]) {
      const hub = new THREE.Group(), rotor = new THREE.Group()
      hub.add(new THREE.Mesh(blank(new THREE.CylinderGeometry(0.27, 0.33, 0.16, 6)), iron), new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.013, 6, 40).rotateX(Math.PI / 2).translate(0, 0.085, 0), this.neon))
      const teeth = [0, 1, 2].map((i) => blank(new THREE.BoxGeometry(0.2, 0.05, 0.05)).translate(0.13, 0.1, 0).rotateY((i * Math.PI * 2) / 3))
      rotor.add(new THREE.Mesh(mergeGeometries([...teeth, blank(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 6)).translate(0, 0.11, 0)])!, bone))
      hub.add(rotor); this.rotors.push(rotor)
      hub.rotation.z = -s * (Math.PI / 2)
      hub.position.set(s * 1.13, -0.02, -0.12)
      this.add(hub, hub.position, 120 + s)
      const tubes = [0, 1, 2].map((i) => blank(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * (0.74 - i * 0.09), -1.05 - i * 0.12, 0.5), new THREE.Vector3(s * (1.0 - i * 0.05), -1.0 - i * 0.16, 0.15),
        new THREE.Vector3(s * (1.06 - i * 0.04), -0.55 - i * 0.12, -0.2), new THREE.Vector3(s * (0.95 - i * 0.06), -0.1 - i * 0.1, -0.4),
      ]), 26, 0.034, 8)))
      this.add(new THREE.Mesh(mergeGeometries(tubes)!, this.material('backend', 'iron')), new THREE.Vector3(s * 0.9, -0.7, -0.4), 140 + s, 0.8)
    }
  }

  /** The dark shell under the armour: hides the gaps and lets a little light out between the plates. */
  private buildCore() {
    const outline = closeMid([[0, 1.12], [0.4, 1.04], [0.72, 0.86], [1.0, 0.56], [1.05, 0], [0.96, -0.5], [0.82, -1.0], [0.56, -1.36], [0.3, -1.6], [0, -1.8]])
    const mat = new THREE.MeshStandardMaterial({ color: '#0a0e14', metalness: 0.7, roughness: 0.5, emissiveMap: this.maps.light })
    this.materials.set('core', mat)
    this.root.add(new THREE.Mesh(wrapPlate(outline, -0.12, 0.3, 0.05, 0.1), mat))
    const seam = new THREE.Mesh(wrapPlate(outline.map(([x, y]) => [x * 0.94, y * 0.95]), -0.1, 0.02, 0.01, 0.1), this.seam); this.seamMesh = seam; this.root.add(seam)
  }

  private buildVisor() {
    const mesh = new THREE.Mesh(wrapPlate(closeMid(VISOR), 0.0, 0.08, 0.015, 0.05), this.glass)
    mesh.name = 'visor'; this.root.add(mesh)
    for (const s of [1, -1]) { const h = new THREE.Sprite(this.halo); h.position.set(s * 0.5, 0.18, 1.12); h.scale.set(1.5, 0.62, 1); this.root.add(h) }
  }

  /** Broken rings of light turning slowly behind the head. */
  private buildOrbit() {
    for (const [R, w, parts, fill, dir] of [[1.92, 0.012, 3, 0.72, 1], [2.02, 0.05, 24, 0.4, -1], [2.16, 0.008, 2, 0.86, 1]] as const) {
      const g = mergeGeometries(Array.from({ length: parts }, (_, i) => new THREE.RingGeometry(R, R + w, Math.ceil(120 / parts), 1, (i / parts) * Math.PI * 2, (Math.PI * 2 * fill) / parts)))!
      const m = new THREE.Mesh(g, this.orbitLight); m.userData.dir = dir / R; this.orbit.add(m)
    }
    this.orbit.position.set(0, 0.25, -0.9); this.orbit.name = 'orbit'; this.root.add(this.orbit)
  }

  setWire(on: boolean) { for (const m of this.materials.values()) m.wireframe = on }
  setTint(colour: string) { this.tint.set(colour) }
  setPower(v: number) { this.power = v }

  update(time: number, dt: number, s: { explode: number }) {
    this.parts.forEach((p, i) => {
      const e = dt > 0 ? p.spring.step(s.explode, dt) : (p.spring.value = s.explode)
      const hover = s.explode > 0.01 ? Math.sin(time * 0.7 + i * 1.7) * 0.035 * Math.min(1, s.explode * 2) : 0
      p.node.position.copy(p.home).addScaledVector(p.drift, e)
      p.node.position.y += hover
      if (p.node.children.length > 2 && Math.abs(p.home.y + 0.02) < 0.01) return // the ear hubs keep facing outward
      p.node.rotation.set(p.spin.x * e, p.spin.y * e, p.spin.z * e)
    })
    const beat = this.power * (0.88 + 0.12 * Math.sin(time * 2.1))
    this.neon.color.copy(this.tint).multiplyScalar(0.12 + 2.6 * beat)
    this.halo.color.copy(this.tint); this.halo.opacity = Math.min(1, 0.32 * beat)
    this.orbitLight.color.copy(this.tint); this.orbitLight.opacity = 0.55 * Math.min(1, beat)
    this.glass.uniforms.t.value = time; this.glass.uniforms.power.value = this.power
    for (const [key, m] of this.materials) { m.emissive.copy(this.tint); m.emissiveIntensity = key === 'core' ? 1.6 * beat : 2.4 * beat }
    this.seam.color.copy(this.tint).multiplyScalar(0.34 * beat); this.seam.opacity = Math.max(0, 1 - s.explode * 2.2); this.seamMesh.visible = this.seam.opacity > 0.01
    this.rotors.forEach((r) => { r.rotation.y = time * 1.4 })
    this.orbit.children.forEach((r) => { r.rotation.z = time * 0.16 * (r.userData.dir as number) })
  }

  dispose() {
    this.root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose() })
    for (const m of [...this.materials.values(), this.neon, this.glass, this.orbitLight, this.seam]) m.dispose()
    this.halo.map?.dispose(); this.halo.dispose()
    this.maps.bump.dispose(); this.maps.rough.dispose(); this.maps.light.dispose()
  }
}
