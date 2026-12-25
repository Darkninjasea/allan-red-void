import { program } from './gl'

/**
 * A black hole, traced: every ray is bent by gravity on its way past, so the far side of the glowing disk is seen lifted over the top
 * and folded under the bottom of the shadow. Distances are in units of the hole's own radius.
 */
const VERT = `void main(){ vec2 v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; gl_Position = vec4(v * 2.0 - 1.0, 0, 1); }`
const FRAG = `out vec4 o; uniform vec2 res; uniform float t, pull;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p, float wrap){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = mod(i.y, wrap), b = mod(i.y + 1.0, wrap); return mix(mix(hash(vec2(i.x, a)), hash(vec2(i.x + 1.0, a)), f.x), mix(hash(vec2(i.x, b)), hash(vec2(i.x + 1.0, b)), f.x), f.y); }
void main(){
  vec2 p = (gl_FragCoord.xy * 2.0 - res) / res.y * 7.0; float c = cos(0.16), s = sin(0.16); p = mat2(c, s, -s, c) * p;
  float tip = 0.42; vec3 fwd = vec3(0, -sin(tip), -cos(tip)), up = vec3(0, cos(tip), -sin(tip)), pos = vec3(p.x, 0, 0) + up * p.y - fwd * 13.0, vel = fwd;
  vec3 h = cross(pos, vel); float h2 = dot(h, h), a = 0.0, seen = 9.0; vec3 col = vec3(0); bool eaten = false;
  for (int i = 0; i < 110; i++) {
    float r = length(pos); seen = min(seen, r); if (r < 1.0) { eaten = true; break; } if (r > 16.0) break;
    float dt = clamp((r - 0.7) * 0.16, 0.03, 0.9); vec3 was = pos; vel += -1.5 * h2 * pos / (r * r * r * r * r) * dt; pos += vel * dt;
    if (was.y * pos.y < 0.0) {
      vec3 q = mix(was, pos, was.y / (was.y - pos.y)); float R = length(q.xz);
      if (R > 2.1 && R < 5.9) {
        float turn = atan(q.z, q.x) / 6.28318 + t * (0.34 + pull * 0.9) * pow(2.4 / R, 1.5), streak = 0.45 + 0.75 * noise(vec2(R * 5.5, turn * 9.0), 9.0) * (0.5 + noise(vec2(R * 14.0, turn * 26.0), 26.0));
        float heat = pow(2.3 / R, 2.1), edge = smoothstep(2.1, 2.5, R) * smoothstep(5.9, 3.4, R), beam = 1.0 + 0.62 * dot(normalize(vec3(-q.z, 0, q.x)), -normalize(vel));
        vec3 glow = mix(vec3(1.0, 0.07, 0.13), vec3(1.0, 0.62, 0.36), smoothstep(0.25, 0.75, heat)); glow = mix(glow, vec3(1.0, 0.96, 0.92), smoothstep(0.6, 1.0, heat * beam));
        float k = edge * streak; col += (1.0 - a) * glow * k * heat * beam * beam * (3.4 + pull * 5.0); a += (1.0 - a) * min(1.0, k * 1.2);
      }
    }
  }
  if (eaten) a = 1.0; else { float ring = exp(-pow((seen - 1.52) * 7.0, 2.0)); col += (1.0 - a) * vec3(1.0, 0.8, 0.72) * ring * 1.1; a = max(a, ring * 0.8); }
  col = col / (1.0 + col * 0.55); float fade = smoothstep(7.0, 5.6, length(p)); o = vec4(pow(col, vec3(0.8)), a) * fade;
}`

export function createBlackHole(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })
  if (!gl) return null
  const { p, at } = program(gl, VERT, FRAG), array = gl.createVertexArray()
  return {
    size(quality: number) { const n = Math.max(2, Math.round(canvas.clientWidth * quality)); if (canvas.width !== n) canvas.width = canvas.height = n },
    draw(t: number, pull: number) { gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(p); gl.bindVertexArray(array); gl.uniform2f(at.res, canvas.width, canvas.height); gl.uniform1f(at.t, t); gl.uniform1f(at.pull, pull); gl.drawArrays(gl.TRIANGLES, 0, 3) },
  }
}
