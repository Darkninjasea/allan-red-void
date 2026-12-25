import { program, rgb } from './gl'
import { shapes, type Shape, type ShapeName } from './shapes'

const PLACE = `uniform vec2 view, mid; uniform float size, turn, tilt, t; uniform vec3 acc; uniform float glitch;
vec3 spin(vec3 p, float a, float b){ p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz; p.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.yz; return p; }
vec2 flat2(vec3 p, out float near){
  near = 4.2 / max(0.4, 4.2 - p.z); vec2 q = p.xy * size * near;
  // Interference: whole slices of the picture slip sideways for a moment.
  float row = floor(q.y / size * 9.0), n = fract(sin(row * 78.2 + floor(t * 11.0) * 12.9) * 43758.5); q.x += (n - 0.5) * step(0.55, n) * glitch * size * 0.8; return q;
}`
const POINTS = `
layout(location=0) in vec3 p0; layout(location=1) in vec3 c0; layout(location=2) in vec3 p1; layout(location=3) in vec3 c1; layout(location=4) in float seed;
${PLACE} uniform float u, dpr, alpha, tilt0, blast; uniform vec2 hand; uniform vec3 wave; out vec4 tone; out float soft;
void main(){
  // The new form is printed from the ground up by a sheet of light; each point leaves the old one as the light reaches it.
  float front = u * 2.9 - 1.45, k = smoothstep(-0.16, 0.16, front - p1.y - (seed - 0.5) * 0.25), fly = sin(k * 3.14159);
  vec3 p = mix(p0, p1, k), c = mix(c0, c1, k);
  p += vec3(sin(seed * 60.0 + t), cos(seed * 90.0), sin(seed * 130.0)) * (0.3 * fly + 0.006);
  // Broken apart: every point flies out along its own line and keeps turning.
  vec3 rnd = fract(sin(vec3(seed * 91.3, seed * 47.7, seed * 173.1)) * 43758.5) - 0.5; float b = blast * (0.35 + 1.9 * fract(seed * 17.3));
  p += (normalize(p + rnd * 0.6 + 1e-3) + rnd * 0.9) * b; p = spin(p, b * (seed - 0.5) * 2.4, 0.0); p += vec3(sin(t * 0.5 + seed * 50.0), cos(t * 0.4 + seed * 70.0), 0.0) * 0.05 * b;
  p = spin(p, turn, mix(tilt0, tilt, k));
  float near; vec2 q = flat2(p, near);
  vec2 away = q + mid - hand; float l = length(away); q += normalize(away + 1e-4) * exp(-l * l / (size * size * 0.06)) * size * 0.3 * seed * seed;
  vec2 from = q + mid - wave.xy; float far = length(from), ring = exp(-pow((far - wave.z * size * 3.2) / (size * 0.15), 2.0)) * exp(-wave.z * 1.9); q += normalize(from + 1e-4) * ring * size * 0.18 * (0.4 + seed);
  gl_Position = vec4((q + mid) / view * 2.0, 0, 1);
  soft = step(0.965, fract(seed * 91.7));
  gl_PointSize = dpr * (1.7 + 1.7 * seed * seed + fly) * near * clamp(size / 260.0, 0.75, 1.5) * mix(1.0, 11.0, soft);
  // Horizontal lines and a slow sweep: it is light, not matter.
  float y = q.y / size, line = 0.72 + 0.28 * sin(q.y * 1.35), sweep = exp(-pow((y - (fract(t * 0.16) * 3.2 - 1.6)) * 9.0, 2.0));
  c = c * line * (0.5 + 0.5 * smoothstep(0.76, 1.2, near)) * (0.9 + 0.1 * sin(t * 2.0 + seed * 40.0)) + acc * (sweep * 0.35 + fly * 0.9 + ring * 1.4 + min(1.0, blast) * 0.35);
  tone = vec4(c, alpha * mix(1.0, 0.085, soft));
}`
const DOT = `in vec4 tone; in float soft; out vec4 o; void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, mix(0.26, 0.0, soft), length(q)) * tone.a; o = vec4(tone.rgb * a, a * mix(0.5, 0.0, soft)); }`
/** Rings, floor and beam. kind: 0 floor, 1 and up = a ring that turns at its own speed, -1 = beam. */
const LINES = `layout(location=0) in vec4 at; ${PLACE} uniform float alpha, u; out vec4 tone;
void main(){
  vec3 p = at.xyz; float kind = at.w, a = 0.0; vec3 c = acc;
  if (kind > 0.5) { p = spin(p, t * (kind < 1.5 ? 0.12 : kind < 2.5 ? -0.2 : 0.34), 0.0); a = kind < 1.5 ? 0.5 : 0.85; }
  else if (kind < -0.5) { a = 0.2 * smoothstep(0.9, -1.2, p.y) * (0.8 + 0.2 * sin(t * 3.0)); }
  else { c = vec3(0.16, 0.34, 0.48); a = 0.75 * smoothstep(7.0, 0.8, length(p.xz)); }
  if (kind > 3.5) { p.y = u * 2.9 - 1.45; a = 0.9 * step(u, 0.995) * step(0.005, u); }
  float ease = 0.17; p = spin(p, 0.0, ease); float near; vec2 q = flat2(p, near);
  if (4.2 - p.z < 0.5) a = 0.0;
  gl_Position = vec4((q + mid) / view * 2.0, 0, 1); tone = vec4(c * a * alpha, a * alpha * 0.3);
}`
/** Stars. Slow dust at rest; when the visitor travels they stretch into lines. */
const STARS = `layout(location=0) in vec4 at; uniform vec2 view; uniform float travel, stretch, alpha; uniform vec3 acc; out vec4 tone;
void main(){ float z = mod(at.z + travel, 9.0) - 8.4, back = z - at.w * stretch, d = 4.2 / max(0.12, 4.2 - 4.0 - back + 0.6); vec2 q = at.xy * d;
  gl_Position = vec4(q / vec2(view.x / view.y, 1.0), 0, 1); float a = smoothstep(-8.4, -4.0, z) * (1.0 - 0.75 * at.w) * smoothstep(0.6, -0.4, z);
  tone = vec4(mix(vec3(0.55, 0.75, 0.9), acc + 0.35, min(1.0, stretch)) * a * alpha, 0.0); }`
const FULL = `out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; gl_Position = vec4(v * 2.0 - 1.0, 0, 1); }`
const BLUR = `in vec2 v; out vec4 o; uniform sampler2D a; uniform vec2 way; void main(){ vec3 c = texture(a, v).rgb * 0.19; for (int i = 1; i < 6; i++) { float w = exp(-float(i * i) / 11.0) * 0.19; c += (texture(a, v + way * float(i)).rgb + texture(a, v - way * float(i)).rgb) * w; } o = vec4(c, 1); }`
const GLOW = `in vec2 v; out vec4 o; uniform sampler2D a; uniform float k; void main(){ vec2 s = (v - 0.5) * 0.006; vec3 c = vec3(texture(a, v + s).r, texture(a, v).g, texture(a, v - s).b); o = vec4(c * k, 0); }`
const LINE = `in vec4 tone; out vec4 o; void main(){ o = tone; }`

function lineWork() {
  const v: number[] = [], y = -1.22, seg = (a: number[], b: number[], k: number) => v.push(...a, k, ...b, k)
  for (let i = -14; i <= 14; i++) { for (let j = -14; j < 14; j++) { seg([i * 0.5, y, j * 0.5], [i * 0.5, y, (j + 1) * 0.5], 0); seg([j * 0.5, y, i * 0.5], [(j + 1) * 0.5, y, i * 0.5], 0) } }
  const ring = (R: number, k: number, gap = 0, yy = y) => { for (let i = 0; i < 120; i++) { if (gap && i % gap > gap * 0.62) continue; const a = (i / 120) * 6.2832, b = ((i + 1) / 120) * 6.2832; seg([Math.cos(a) * R, yy, Math.sin(a) * R], [Math.cos(b) * R, yy, Math.sin(b) * R], k) } }
  ring(0.82, 1); ring(0.86, 1); ring(1.05, 2, 30); ring(1.08, 2, 30); ring(1.32, 3, 60); ring(1.0, 4)
  for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.2832, L = i % 6 ? 0.04 : 0.11; seg([Math.cos(a) * 1.16, y, Math.sin(a) * 1.16], [Math.cos(a) * (1.16 + L), y, Math.sin(a) * (1.16 + L)], 1) }
  for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.2832; seg([Math.cos(a) * 0.82, y, Math.sin(a) * 0.82], [Math.cos(a) * 1.02, 0.9, Math.sin(a) * 1.02], -1) }
  return new Float32Array(v)
}

export interface View { x: number; y: number; size: number; alpha: number; turn: number; tint: string; blast: number; glitch: number; warp: number }

export function createHologram(canvas: HTMLCanvasElement, count: number) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, depth: false, premultipliedAlpha: true })
  if (!gl) return null
  const dots = program(gl, POINTS, DOT), lines = program(gl, LINES, LINE), stars = program(gl, STARS, LINE), blur = program(gl, FULL, BLUR), glow = program(gl, FULL, GLOW)
  const load = (data: Float32Array<ArrayBuffer>) => { const b = gl.createBuffer()!; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b }
  const made = new Map<ShapeName, { p: WebGLBuffer; c: WebGLBuffer; tilt: number }>()
  const get = (name: ShapeName) => { let m = made.get(name); if (!m) { const s: Shape = shapes[name](count); m = { p: load(s.p), c: load(s.c), tilt: s.tilt }; made.set(name, m) } return m }
  const seeds = load(Float32Array.from({ length: count }, (_, i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x) }))
  const work = lineWork(), floorArray = gl.createVertexArray(), pointArray = gl.createVertexArray()
  gl.bindVertexArray(floorArray); load(work); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
  gl.bindVertexArray(pointArray); gl.bindBuffer(gl.ARRAY_BUFFER, seeds); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0)
  const sky = new Float32Array(900 * 8); for (let i = 0; i < 900; i++) { const r = (k: number) => { const x = Math.sin(i * 57.3 + k * 91.7) * 43758.5; return x - Math.floor(x) }, a = r(1) * 6.283, R = 0.35 + r(2) * 3.2; sky.set([Math.cos(a) * R, Math.sin(a) * R, r(3) * 9, 0, Math.cos(a) * R, Math.sin(a) * R, r(3) * 9, 1], i * 8) }
  const skyArray = gl.createVertexArray(); gl.bindVertexArray(skyArray); load(sky); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
  const none = gl.createVertexArray(), small = [0, 1].map(() => ({ t: gl.createTexture()!, f: gl.createFramebuffer()! }))
  let gw = 2, gh = 2, travel = 0
  const fitGlow = () => { gw = Math.max(2, Math.round(canvas.width / 5)); gh = Math.max(2, Math.round(canvas.height / 5)); for (const { t, f } of small) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, x); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0) } gl.bindFramebuffer(gl.FRAMEBUFFER, null) }
  const bind = (from: ShapeName, to: ShapeName) => { gl.bindVertexArray(pointArray); [get(from).p, get(from).c, get(to).p, get(to).c].forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0) }) }
  let from: ShapeName = 'dust', to: ShapeName = 'dust', next: ShapeName | null = null, u = 1, w = 1, h = 1, dpr = 1, share = 1
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  return {
    get count() { return Math.round(count * share) }, weak: /llvmpipe|softpipe|swiftshader|basic render/i.test(String(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER))),
    /** 0 is full quality; each step up draws fewer points on a coarser picture. */
    ease(level: number) { share = [1, 0.6, 0.4][level]; dpr = 0; this.size(level) },
    get shape() { return next ?? to },
    size(level = share < 0.5 ? 2 : share < 1 ? 1 : 0) { w = canvas.clientWidth; h = canvas.clientHeight; dpr = Math.min(devicePixelRatio, w < 860 ? 1.6 : 1.75, [2, 1.2, 1][level]); canvas.width = w * dpr; canvas.height = h * dpr; fitGlow() },
    show(name: ShapeName, now = false) { if (now) { from = to = name; next = null; u = 1; bind(from, to); return } if (name === (next ?? to)) return; if (u < 1) { next = name; return } from = to; to = name; u = 0; bind(from, to) },
    draw(v: View, dt: number, t: number, hand: [number, number], wave: [number, number, number]) {
      // A change of mind finishes the current print quickly, then starts the next.
      if (u < 1) u = Math.min(1, u + dt * (next ? 2.6 : 0.78))
      if (u >= 1 && next) { from = to; to = next; next = null; u = 0; bind(from, to) }
      const e = u * u * (3 - 2 * u), tint = rgb(v.tint).map((c) => c * 1.1 + 0.03)
      travel = (travel + dt * (0.12 + v.warp * 11)) % 9
      const scene = (scale: number) => {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND)
        gl.useProgram(stars.p); gl.bindVertexArray(skyArray); gl.uniform2f(stars.at.view, w, h); gl.uniform1f(stars.at.travel, travel); gl.uniform1f(stars.at.stretch, 0.035 + v.warp * 1.5); gl.uniform1f(stars.at.alpha, 0.4 + v.warp * 0.6); gl.uniform3f(stars.at.acc, tint[0], tint[1], tint[2])
        gl.drawArrays(gl.LINES, 0, share < 0.5 ? 600 : 1800)
        if (v.alpha < 0.01) return
        for (const { p, at } of [lines, dots]) {
          gl.useProgram(p)
          gl.uniform2f(at.view, w, h); gl.uniform2f(at.mid, v.x, v.y); gl.uniform1f(at.size, v.size); gl.uniform1f(at.turn, v.turn); gl.uniform1f(at.tilt, get(to).tilt); gl.uniform1f(at.t, t); gl.uniform1f(at.u, e); gl.uniform1f(at.alpha, v.alpha); gl.uniform3f(at.acc, tint[0], tint[1], tint[2]); gl.uniform1f(at.glitch, v.glitch)
          if (p === lines.p) { gl.bindVertexArray(floorArray); gl.drawArrays(gl.LINES, 0, work.length / 4) } else {
            gl.uniform1f(at.dpr, dpr * scale); gl.uniform1f(at.tilt0, get(from).tilt); gl.uniform1f(at.blast, v.blast); gl.uniform2f(at.hand, hand[0], hand[1]); gl.uniform3f(at.wave, wave[0], wave[1], wave[2])
            gl.bindVertexArray(pointArray); gl.drawArrays(gl.POINTS, 0, Math.round(count * share * (scale < 1 ? 0.5 : 1)))
          }
        }
      }
      const shine = share >= 0.5
      if (shine) {
        // The same scene, small and blurred, is added on top: light that spills over its own edges.
        gl.bindFramebuffer(gl.FRAMEBUFFER, small[0].f); gl.viewport(0, 0, gw, gh); scene(0.34)
        gl.disable(gl.BLEND); gl.useProgram(blur.p); gl.bindVertexArray(none); gl.activeTexture(gl.TEXTURE0)
        for (const [i, way] of [[0, [1.3 / gw, 0]], [1, [0, 1.3 / gh]], [0, [2.6 / gw, 0]], [1, [0, 2.6 / gh]]] as const) { gl.bindFramebuffer(gl.FRAMEBUFFER, small[1 - i].f); gl.bindTexture(gl.TEXTURE_2D, small[i].t); gl.uniform2f(blur.at.way, way[0], way[1]); gl.drawArrays(gl.TRIANGLES, 0, 3) }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      }
      gl.viewport(0, 0, canvas.width, canvas.height); scene(1)
      if (shine) { gl.useProgram(glow.p); gl.bindVertexArray(none); gl.bindTexture(gl.TEXTURE_2D, small[0].t); gl.uniform1f(glow.at.k, (w < 860 ? 0.55 : 0.9) + v.warp * 0.4); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    },
  }
}
