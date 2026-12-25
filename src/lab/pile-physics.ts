import Matter from 'matter-js'

const { Bodies, Body, Composite, Engine } = Matter

/** Turns the chips into rigid bodies. The DOM elements stay real buttons; only their transform is simulated. */
export function pour(bin: HTMLElement) {
  const chips = [...bin.querySelectorAll<HTMLElement>('.chip')]
  let w = bin.clientWidth, h = bin.clientHeight
  const sizes = chips.map((c) => ({ w: c.offsetWidth, h: c.offsetHeight }))
  bin.dataset.live = ''
  const engine = Engine.create({ gravity: { x: 0, y: 1 }, enableSleeping: true })
  const solid = { isStatic: true, friction: 0.6, restitution: 0.15 }
  const floor = Bodies.rectangle(w / 2, h + 100, 6000, 200, solid), left = Bodies.rectangle(-100, h / 2, 200, h * 8, solid), right = Bodies.rectangle(w + 100, h / 2, 200, h * 8, solid)
  const bodies = sizes.map((s, i) => {
    const b = Bodies.rectangle(s.w / 2 + 10 + ((i * 0.618) % 1) * Math.max(1, w - s.w - 20), -60 - i * 62, s.w, s.h, { chamfer: { radius: s.h / 2 - 0.5 }, friction: 0.35, frictionAir: 0.012, restitution: 0.32, density: 0.0016 })
    Body.setAngle(b, (((i * 37) % 100) / 100 - 0.5) * 0.9)
    return b
  })
  Composite.add(engine.world, [floor, left, right, ...bodies])

  let raf = 0, last = 0, on = true, rest = 0, moved = 0
  let held: { b: Matter.Body; dx: number; dy: number; x: number; y: number; id: number } | null = null
  const wake = () => { rest = 0; bodies.forEach((b) => Matter.Sleeping.set(b, false)); if (!raf && on) { last = performance.now(); raf = requestAnimationFrame(loop) } }
  const loop = (t: number) => {
    let dt = Math.min(48, t - last); last = t
    if (held) {
      // The hand is a stiff spring on the point that was grabbed, so a piece swings from where it is held.
      const { b } = held, cos = Math.cos(b.angle), sin = Math.sin(b.angle)
      const px = b.position.x + held.dx * cos - held.dy * sin, py = b.position.y + held.dx * sin + held.dy * cos
      const fx = held.x - px, fy = held.y - py
      Body.setVelocity(b, { x: b.velocity.x * 0.72 + fx * 0.19, y: b.velocity.y * 0.72 + fy * 0.19 })
      Body.setAngularVelocity(b, b.angularVelocity * 0.9 + ((px - b.position.x) * fy - (py - b.position.y) * fx) * 0.0000045)
    }
    while (dt > 0) { Engine.update(engine, Math.min(8, dt)); dt -= 8 }
    bodies.forEach((b, i) => {
      if (b.position.y > h + 250) { Body.setPosition(b, { x: w / 2, y: -60 }); Body.setVelocity(b, { x: 0, y: 0 }) }
      chips[i].style.transform = `translate(${(b.position.x - sizes[i].w / 2).toFixed(2)}px, ${(b.position.y - sizes[i].h / 2).toFixed(2)}px) rotate(${b.angle.toFixed(4)}rad)`
    })
    rest = bodies.every((b) => b.isSleeping) && !held ? rest + 1 : 0
    raf = on && rest < 5 ? requestAnimationFrame(loop) : 0
  }
  const point = (e: PointerEvent) => { const r = bin.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const down = (e: PointerEvent) => {
    const i = chips.indexOf((e.target as Element).closest('.chip') as HTMLElement)
    if (i < 0) return
    const p = point(e), b = bodies[i], cos = Math.cos(-b.angle), sin = Math.sin(-b.angle), dx = p.x - b.position.x, dy = p.y - b.position.y
    held = { b, dx: dx * cos - dy * sin, dy: dx * sin + dy * cos, ...p, id: e.pointerId }; moved = 0
    wake()
  }
  const move = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return
    const p = point(e); moved += Math.abs(p.x - held.x) + Math.abs(p.y - held.y)
    held.x = Math.max(4, Math.min(w - 4, p.x)); held.y = Math.min(h - 4, p.y)
    rest = 0
  }
  const up = () => { held = null }
  // A throw should not also count as a click.
  const click = (e: MouseEvent) => { if (moved > 12) { e.stopPropagation(); e.preventDefault() } moved = 0 }
  const size = new ResizeObserver(() => {
    if (Math.abs(bin.clientWidth - w) < 2) return
    w = bin.clientWidth; h = bin.clientHeight
    Body.setPosition(right, { x: w + 100, y: h / 2 }); Body.setPosition(floor, { x: w / 2, y: h + 100 })
    bodies.forEach((b) => { if (b.position.x > w - 40) Body.setPosition(b, { x: w - 80, y: b.position.y - 40 }) })
    wake()
  })
  const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) wake() })
  size.observe(bin); seen.observe(bin)
  bin.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); bin.addEventListener('click', click, true)
  wake()
  return () => {
    on = false; cancelAnimationFrame(raf); size.disconnect(); seen.disconnect()
    bin.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); bin.removeEventListener('click', click, true)
    chips.forEach((c) => { c.style.transform = '' }); delete bin.dataset.live
    Composite.clear(engine.world, false); Engine.clear(engine)
  }
}
