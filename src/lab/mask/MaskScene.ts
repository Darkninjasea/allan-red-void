import gsap from 'gsap'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { Spring } from '@/motion/spring'
import { Mask } from './mask'

export interface MaskOptions { lite: boolean; still: boolean }

/** The mask in a dark hangar: cold light from above, coloured light from its own lamps, and a bloom around everything that shines. */
export class MaskScene {
  /** What the controls and the pointer change. */
  readonly state = { explode: 0, turn: 0, light: 0, lookX: 0, lookY: 0 }
  private renderer: THREE.WebGLRenderer
  private composer: EffectComposer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60)
  private mask: Mask
  private key = new THREE.DirectionalLight('#dcecff', 2.4)
  private glow = [new THREE.PointLight('#ff2246', 15, 9), new THREE.PointLight('#ff2246', 16, 9)]
  private bloom: UnrealBloomPass
  private seen = 0
  private slow = 0
  private env: THREE.WebGLRenderTarget
  private reach = 12
  private back = 0
  private time = 0
  private running = false
  private yaw = new Spring(-0.35, 46, 8.5, 1.1)
  private pitch = new Spring(0, 40, 9)
  private gaze = new Spring(0, 40, 9)
  private lamp = new Spring(0, 60, 14)

  constructor(private canvas: HTMLCanvasElement, private options: MaskOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.1
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, options.lite ? 1.5 : 1.75))
    this.env = this.studio()
    this.scene.environment = this.env.texture
    this.scene.background = this.backdrop()
    this.mask = new Mask(options.lite ? 512 : 1024)
    this.mask.root.position.y = -0.33
    this.glow[0].position.set(-3.6, -2.2, 0.4); this.glow[1].position.set(3.2, 1.6, -1.8)
    this.scene.add(this.mask.root, this.key, this.key.target, ...this.glow)
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: options.lite ? 2 : 4 }))
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.composer.addPass(this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.4, 0.5, 1.5))
    this.composer.addPass(new OutputPass())
    this.resize()
  }

  /** Long cold strips above and beside it, reflected as clean lines in the armour. */
  private studio() {
    const room = new THREE.Scene()
    room.background = new THREE.Color('#070d16')
    const box = new THREE.BoxGeometry(), mats: THREE.Material[] = []
    for (const [k, c, p, s] of [[9, '#e6f2ff', [1.5, 6, 3.5], [5, 0.7, 0.1]], [5, '#e6f2ff', [0, 6, -1], [6, 0.5, 0.1]], [6, '#9fd0ff', [-6, 1.5, 1.5], [0.7, 7, 0.1]], [4, '#ffffff', [6, 1, 2.4], [0.5, 6, 0.1]], [2.2, '#ff2a4c', [5, -2, -1], [1.5, 4, 0.1]], [1.6, '#5a86b8', [0, -6, 2], [6, 1.5, 0.1]], [1.5, '#ffffff', [-2.5, 2.5, 7], [2.6, 0.7, 0.1]]] as const) {
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })
      const panel = new THREE.Mesh(box, mat)
      panel.position.fromArray(p as unknown as number[]); panel.scale.fromArray(s as unknown as number[]); panel.lookAt(0, 0, 0)
      room.add(panel); mats.push(mat)
    }
    const pm = new THREE.PMREMGenerator(this.renderer), target = pm.fromScene(room, 0.015)
    pm.dispose(); box.dispose(); mats.forEach((m) => m.dispose())
    return target
  }

  /** Cold haze behind the mask, so its dark armour keeps an outline. */
  private backdrop() {
    const c = document.createElement('canvas'); c.width = c.height = 256
    const x = c.getContext('2d')!, g = x.createRadialGradient(128, 120, 0, 128, 128, 180)
    g.addColorStop(0, '#22384c'); g.addColorStop(0.5, '#0f1c29'); g.addColorStop(1, '#060b12'); x.fillStyle = g; x.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
  }

  resize = () => {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(w, h)
    this.camera.aspect = w / h
    // Fit the blades (height 5) and the width (4) whatever the shape of the frame.
    const half = Math.tan(THREE.MathUtils.degToRad(14))
    this.reach = Math.max(2.72 / half, 2.0 / (half * this.camera.aspect)) + 1
    this.camera.updateProjectionMatrix()
    this.draw()
  }

  setWire(on: boolean) { this.mask.setWire(on); if (!this.running) this.draw() }
  setPower(v: number) { this.mask.setPower(v); this.glow[0].intensity = 15 * v; this.glow[1].intensity = 16 * v; if (!this.running) this.draw() }
  setTint(c: string) { this.mask.setTint(c); this.glow.forEach((l) => l.color.set(c)); if (!this.running) this.draw() }

  /** Renders one frame. Called by the loop, or by the controls when motion is reduced. */
  draw(dt = 0) {
    const t = this.time, { explode } = this.state, go = (s: Spring, to: number) => (dt > 0 ? s.step(to, dt) : (s.value = to))
    // The mask has weight: it takes a moment to start turning and swings slightly past where it stops.
    const turn = go(this.yaw, this.state.turn), light = go(this.lamp, this.state.light), gx = go(this.gaze, this.state.lookX), gy = go(this.pitch, this.state.lookY)
    this.mask.root.rotation.set(Math.sin(t * 0.6) * 0.02 + gy * 0.16, turn + Math.sin(t * 0.43) * 0.05 + gx * 0.3, 0)
    this.key.position.set(2.2 + Math.sin(light) * 7, 3.4, 5 * Math.cos(light * 0.6))
    // Step back as it comes apart, so every piece stays in view.
    this.back += (explode - this.back) * (dt > 0 ? 1 - Math.exp(-dt * 4) : 1); this.camera.position.z = this.reach * (1 + this.back * 0.62)
    this.mask.update(t, dt, { explode })
    this.composer.render(dt)
  }

  /** Only runs while the canvas is on screen. */
  play(on: boolean) {
    if (this.options.still || on === this.running) return
    this.running = on
    if (on) gsap.ticker.add(this.tick); else gsap.ticker.remove(this.tick)
  }

  private tick = (_: number, ms: number) => {
    const dt = Math.min(ms / 1000, 0.05); this.time += dt; this.draw(dt)
    // A device that cannot keep up gets a coarser picture without the bloom.
    this.seen++; if (ms > 42) this.slow++
    if (this.seen === 40) { if (this.slow > 24 && this.bloom.enabled) { this.bloom.enabled = false; this.renderer.setPixelRatio(Math.min(1, window.devicePixelRatio || 1)); this.resize() } this.seen = this.slow = 0 }
  }

  dispose() {
    this.play(false)
    ;(this.scene.background as THREE.Texture).dispose(); this.mask.dispose(); this.env.dispose(); this.composer.passes.forEach((p) => p.dispose()); this.composer.dispose(); this.renderer.dispose()
  }
}
