const made = new Map<string, HTMLCanvasElement>()

/** A soft point of light, painted once per colour and then only stamped. */
export function glow(colour: string, core = 0.16) {
  const key = colour + core
  let s = made.get(key)
  if (!s) {
    s = document.createElement('canvas'); s.width = s.height = 96
    const c = s.getContext('2d')!, g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    if (core) { g.addColorStop(0, '#fff'); g.addColorStop(core, colour) } else g.addColorStop(0, colour)
    g.addColorStop(1, `color-mix(in srgb, ${colour} 0%, transparent)`)
    c.fillStyle = g; c.fillRect(0, 0, 96, 96); made.set(key, s)
  }
  return s
}
