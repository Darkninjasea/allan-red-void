/** Damped springs: motion described by mass, stiffness and friction instead of a duration and a curve. */
export class Spring {
  velocity = 0
  constructor(public value: number, public stiffness = 170, public damping = 22, public mass = 1) {}

  /** Advances by `dt` seconds towards `target`. Fixed sub-steps keep it stable on slow devices. */
  step(target: number, dt: number) {
    for (let left = Math.min(dt, 0.064); left > 0; left -= 1 / 240) {
      const h = Math.min(left, 1 / 240)
      this.velocity += ((-this.stiffness * (this.value - target) - this.damping * this.velocity) / this.mass) * h
      this.value += this.velocity * h
    }
    return this.value
  }

  settled(target: number, eps = 0.0005) { return Math.abs(this.value - target) < eps && Math.abs(this.velocity) < eps * 10 }
}

/** The same spring as a CSS easing, for the Web Animations API. */
export function springEasing(stiffness: number, damping: number, mass = 1) {
  const s = new Spring(0, stiffness, damping, mass), points = [0]
  let t = 0
  while (t < 2.5 && !(t > 0.1 && s.settled(1, 0.002))) { s.step(1, 1 / 60); t += 1 / 60; points.push(+s.value.toFixed(4)) }
  points.push(1)
  return { easing: CSS.supports('animation-timing-function', 'linear(0, 1)') ? `linear(${points.join(',')})` : 'ease-out', duration: t * 1000 }
}
