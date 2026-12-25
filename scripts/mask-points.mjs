/**
 * Scatters the hologram's points over the real mask geometry, so both are always the same mask.
 * Start `npm run dev -- --port 5173` first, then: node scripts/mask-points.mjs
 */
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' }), page = await browser.newPage()
await page.goto('http://localhost:5173/lab')
const data = await page.evaluate(async () => {
  const N = 18000, THREE = await import('/scripts/three.ts'), { Mask } = await import('/src/lab/mask/mask.ts'), mask = new Mask(64)
  mask.update(0, 0, { explode: 0 }); mask.root.updateMatrixWorld(true)
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const faces = [], edges = [], v = () => new THREE.Vector3(), light = new THREE.Vector3(-0.55, 0.6, 0.6).normalize()
  mask.root.traverse((o) => {
    if (!o.isMesh || o.parent.name === 'orbit' || o.material === mask.seam || o.material.emissiveMap === undefined && !o.material.isMeshBasicMaterial && o.name !== 'visor' || o.material === mask.materials.get('core')) return
    const hot = o.material.isMeshBasicMaterial, visor = o.name === 'visor', pale = [...mask.materials].some(([k, m]) => m === o.material && k.endsWith('bone')), kind = hot || visor ? 2 : pale ? 0 : 1
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.getAttribute('position')
    for (let i = 0; i < p.count; i += 3) {
      const t = [0, 1, 2].map((k) => v().fromBufferAttribute(p, i + k).applyMatrix4(o.matrixWorld)), n = v().crossVectors(t[1].clone().sub(t[0]), t[2].clone().sub(t[0])), area = n.length(); if (!area) continue
      n.normalize(); if (n.z < -0.25 && kind !== 2) continue
      const m = t[0].clone().add(t[1]).add(t[2]).divideScalar(3), x = Math.abs(m.x), slash = Math.max(0, 1 - Math.abs(m.y - (0.02 + (x - 0.16) * 0.47)) / 0.07) * (x > 0.16 ? 1 : 0)
      faces.push({ t, kind, w: area * (visor ? 1.2 + slash * 16 : hot ? 5 : kind ? 0.55 : 0.9), l: visor ? 0.22 + 0.78 * slash : hot ? 0.75 : 0.62 * Math.max(0, n.dot(light)) ** 1.4 })
    }
    // Every plate is drawn by its own outline: that is what makes it read as machined.
    if (kind !== 2) { const e = new THREE.EdgesGeometry(g, 24).getAttribute('position'); for (let i = 0; i < e.count; i += 2) { const a = v().fromBufferAttribute(e, i).applyMatrix4(o.matrixWorld), b = v().fromBufferAttribute(e, i + 1).applyMatrix4(o.matrixWorld); if ((a.z + b.z) / 2 < -0.7) continue; edges.push({ a, b, kind, w: a.distanceTo(b) }) } }
  })
  const pick = (list) => { let sum = 0; const c = list.map((f) => (sum += f.w)); return () => { const q = r() * sum; let a = 0, b = c.length - 1; while (a < b) { const m = (a + b) >> 1; if (c[m] < q) a = m + 1; else b = m } return list[a] } }
  const face = pick(faces), edge = pick(edges), out = []
  for (let i = 0; i < N; i++) {
    if (r() < 0.42) { const { a, b, kind } = edge(), p = a.clone().lerp(b, r()); out.push([p, kind, 0.95]) }
    else { const { t, kind, l } = face(), q = Math.sqrt(r()), u = r(), p = t[0].clone().multiplyScalar(1 - q).addScaledVector(t[1], q * (1 - u)).addScaledVector(t[2], q * u); out.push([p, kind, l]) }
  }
  const box = new THREE.Box3().setFromPoints(out.map((o) => o[0])), mid = box.getCenter(v()), half = (box.max.y - box.min.y) / 2, d = new Int16Array(N * 4)
  out.forEach(([p, kind, l], i) => d.set([...p.sub(mid).divideScalar(half).toArray().map((c) => Math.round(c * 20000)), kind * 1000 + Math.round(l * 999)], i * 4))
  let bin = ''; new Uint8Array(d.buffer).forEach((b) => { bin += String.fromCharCode(b) }); return btoa(bin)
})
writeFileSync(new URL('../src/console/mask-points.json', import.meta.url), JSON.stringify(data)); await browser.close(); console.log('18000 points written')
