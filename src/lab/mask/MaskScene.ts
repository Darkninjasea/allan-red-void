import gsap from 'gsap'
import * as THREE from 'three'
import { Spring } from '@/motion/spring'
import { Mask } from './mask'

export interface MaskOptions { lite: boolean; still: boolean }

/** The mask on its own, lit like a studio photograph. The canvas is transparent, so the page supplies the backdrop. */
export class MaskScene {
  /** What the controls change. */
  readonly state = { explode: 0, turn: 0, light: 0 }
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60)
  private mask: Mask
  private key = new THREE.DirectionalLight('#ffffff', 2.6)
  private env: THREE.WebGLRenderTarget
  private blink = 1
  private nextBlink = 3
  private time = 0
  private running = false
  private yaw = new Spring(-0.35, 46, 8.5, 1.1)
  private lamp = new Spring(0, 60, 14)

  constructor(private canvas: HTMLCanvasElement, private options: MaskOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.lite ? 1.5 : 2))
    this.env = this.studio()
    this.scene.environment = this.env.texture
    this.mask = new Mask(options.lite ? 512 : 1024)
    this.mask.root.position.y = -0.5
    this.scene.add(this.mask.root, this.key, this.key.target)
    this.resize()
  }

  /** Softboxes above and to the sides, reflected in the metal. */
  private studio() {
    const room = new THREE.Scene()
    room.background = new THREE.Color('#2a0a10')
    const box = new THREE.BoxGeometry(), mats: THREE.Material[] = []
    for (const [k, p, s] of [[8, [1.5, 6, 3.5], [5, 1.4, 0.1]], [5, [-6, 1, 1.5], [1.3, 6, 0.1]], [3.4, [6, 1, 2], [0.8, 5, 0.1]], [2, [0, -6, 2], [6, 1.5, 0.1]], [1.6, [-2.5, 1.5, 7], [1.4, 3.5, 0.1]]] as const) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(k), side: THREE.DoubleSide })
      const panel = new THREE.Mesh(box, mat)
      panel.position.fromArray(p as unknown as number[]); panel.scale.fromArray(s as unknown as number[]); panel.lookAt(0, 0, 0)
      room.add(panel); mats.push(mat)
    }
    const pm = new THREE.PMREMGenerator(this.renderer)
    const target = pm.fromScene(room, 0.03)
    pm.dispose(); box.dispose(); mats.forEach((m) => m.dispose())
    return target
  }

  resize = () => {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // Fit the horns (height 5.4) and the width (4.4) whatever the shape of the frame.
    const half = Math.tan(THREE.MathUtils.degToRad(14))
    this.camera.position.z = Math.max(2.85 / half, 2.3 / (half * this.camera.aspect)) + 1
    this.camera.updateProjectionMatrix()
    this.draw()
  }

  setWire(on: boolean) { this.mask.setWire(on); if (!this.running) this.draw() }
  setFinish(v: number) { this.mask.setFinish(v); if (!this.running) this.draw() }

  /** Renders one frame. Called by the loop, or by the controls when motion is reduced. */
  draw(dt = 0) {
    const t = this.time, { explode } = this.state
    // The mask has weight: it takes a moment to start turning and swings slightly past where it stops.
    const turn = dt > 0 ? this.yaw.step(this.state.turn, dt) : (this.yaw.value = this.state.turn)
    const light = dt > 0 ? this.lamp.step(this.state.light, dt) : (this.lamp.value = this.state.light)
    this.mask.root.rotation.set(Math.sin(t * 0.6) * 0.02, turn + Math.sin(t * 0.43) * 0.05, 0)
    this.key.position.set(2.2 + Math.sin(light) * 7, 3.4, 5 * Math.cos(light * 0.6))
    this.mask.update(t, dt, { explode, blink: this.blink })
    this.renderer.render(this.scene, this.camera)
  }

  /** Only runs while the canvas is on screen. */
  play(on: boolean) {
    if (this.options.still || on === this.running) return
    this.running = on
    if (on) gsap.ticker.add(this.tick); else gsap.ticker.remove(this.tick)
  }

  private tick = (_: number, ms: number) => {
    const dt = Math.min(ms / 1000, 0.05)
    this.time += dt; this.nextBlink -= dt
    if (this.nextBlink < 0) {
      this.nextBlink = 3.5 + Math.random() * 5
      gsap.timeline().to(this, { blink: 0.06, duration: 0.09 }).to(this, { blink: 1, duration: 0.22 })
    }
    this.draw(dt)
  }

  dispose() {
    this.play(false); gsap.killTweensOf(this); gsap.killTweensOf(this.state)
    this.mask.dispose(); this.env.dispose(); this.renderer.dispose()
  }
}
