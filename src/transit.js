import { T, V, s, c, pi, cream, iron, tau } from './kit.js'
import { level, site, road, shore } from './site.js'
import { air } from './climate.js'
import { mapped, lines } from './geography.js'

// Centre line in the same local metres as the underlying OSM road surfaces.
const knots = mapped
  ? [
      ...lines[112785156].slice().reverse(),
      [81.84, -134.24],
      [79.52, -130.48],
      lines[38627134][5],
      [78.9, -117],
      ...lines[38627134].slice(1, 5).reverse(),
      [81.63, 44],
      [82.8, 47.5],
      [86, 48.73],
      ...lines[174295377].slice(1),
    ]
  : Array.from({ length: 99 }, (_, i) => [road(3 * i - 147), 3 * i - 147])
const centre = new T.CatmullRomCurve3(knots.map(([x, z]) => V(x, 0, z)))
centre.arcLengthDivisions = 1200
const length = centre.getLength()
const lanes = new Map()
const wrap = (x) => T.MathUtils.euclideanModulo(x, length)
let crossing = 0
if (mapped) {
  let best = Infinity
  for (let a = 0; a < length; a += 0.1) {
    const p = centre.getPointAt(a / length),
      dist = Math.hypot(p.x - 81.31, p.z - 39.97)
    if (dist < best) {
      best = dist
      crossing = a
    }
  }
}
export function drive(body, side, slot, count) {
  const d = mapped ? 1.39 : 1.75
  if (!lanes.has(side)) lanes.set(side, [])
  const lane = lanes.get(side)
  const origin = (side * length * (slot + 0.23)) / count
  let last = -1,
    rate = 1
  lane[slot] = wrap(origin)
  return (t, dt, eye) => {
    const travel = (t) => 4.4 * t + 1.17 * s(0.69 * t)
    if (last < 0 || t < last || t - last > 0.25 || !mapped) {
      lane[slot] = wrap(origin + travel(t))
      rate = 1
    } else {
      const at = lane[slot],
        gap = wrap(lane[(slot + side + count) % count] - at)
      const pedestrian = eye && eye.y < 3 && Math.abs(eye.x - 81.31) < 11 && Math.abs(eye.z - 39.97) < 3
      const ahead = wrap(side * crossing - at)
      const stop = pedestrian && ahead > 3.9 ? ahead - 4.35 : Infinity
      const room = Math.max(0, Math.min(stop, gap - 6))
      rate = Math.min(1, Math.sqrt(room / 4), rate + dt * 1.1)
      lane[slot] = wrap(at + Math.min(room, (travel(t) - travel(last)) * rate))
    }
    last = t
    const u = wrap(side * lane[slot]) / length
    const pos = centre.getPointAt(u),
      dir = centre.getTangentAt(u).multiplyScalar(side)
    const x = pos.x - dir.z * d,
      z = pos.z + dir.x * d
    body.position.set(x, level(z) - 0.016, z)
    const slope = (level(z + dir.z) - level(z - dir.z)) / 2
    body.rotation.set(-Math.atan(slope), Math.atan2(dir.x, dir.z), 0, 'YXZ')
  }
}
export function motorboat(scene, solid) {
  const cabin = solid(scene, (b) => {
    b.ball('#0d5572', 0, 0.19, 0, 1.22, 0.63, 3.54)
    b.ball(cream, 0, 0.49, 0, 1.255, 0.5, 3.62)
    b.ball('#13a8ae', 0, 0.48, 0, 1.27, 0.2, 3.66)
    b.box('#955d40', 0, 0.78, -0.55, 2.1, 0.1, 3.7)
    b.box(cream, 0, 1.16, 0.22, 1.91, 0.73, 2.56)
    b.box('#234863', 0, 1.43, 0.22, 1.95, 0.49, 2.61)
    b.box(cream, 0, 1.76, 0.05, 2.18, 0.16, 3.12)
    b.box('#ec5a30', 0, 1.86, 0.05, 2.07, 0.064, 3.06)
    b.box(iron, 0, 0.61, -3.04, 0.72, 1.04, 0.53)
    for (const j of [-1, 1]) {
      for (let k = -1; k <= 1; k++) b.box(cream, j * 0.978, 1.43, 0.22 + k * 1.25, 0.04, 0.5, 0.079)
      b.rod(cream, [j * 0.98, 0.73, -2], [j * 0.98, 1.16, -2], 0.03)
      b.rod(cream, [j * 0.98, 1.16, -2], [j * 0.98, 1.16, 2], 0.03)
      b.rod(cream, [j * 0.98, 1.16, 2], [0, 1.12, 3.1], 0.03)
      b.rod(cream, [j * 0.98, 0.73, 2], [j * 0.98, 1.16, 2], 0.03)
      b.hoop('#ff5c1f', j * 1.1, 1.05, -0.65, 0.298, 0.298, 0.082, pi / 2)
      b.ball(cream, j * 0.62, 1.981, 0.72, 0.127, 0.13, 0.127)
    }
    b.rod(iron, [0, 1.87, 0], [0, 2.85, 0], 0.025)
    b.ball(cream, 0, 2.51, 0, 0.15, 0.13, 0.15)
  })
  const white = new T.MeshBasicMaterial({
    color: '#defcfe',
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  })
  const foam = new T.InstancedMesh(new T.CircleGeometry(1, 8).rotateX(-pi / 2), white, 216)
  foam.frustumCulled = false
  scene.add(foam)
  const m = new T.Matrix4(),
    v = V()
  const wave = (x, z, t) =>
    (0.126 * s(0.59 * x + 0.23 * z - 1.52 * t) + 0.056 * s(1.13 * x - 0.49 * z - 1.83 * t)) *
    (0.57 + 0.43 * air.gust.value) *
    (1 - T.MathUtils.smoothstep(shore(z) - x, 30, 130))
  const route = (z) => (mapped ? -65.6 + 1.5 * s(0.022 * z) : -30 + 4 * s(0.022 * z))
  return {
    position: cabin.position,
    update(t) {
      const z = ((t * 4.85 + 95) % 400) - 200,
        x = route(z)
      cabin.position.set(x, site.sea + 0.03 + wave(x, z, t) * 0.68, z)
      cabin.rotation.set(
        -0.039 + 0.018 * s(2.42 * t),
        Math.atan(0.088 * c(0.022 * z)),
        0.032 * s(1.83 * t),
        'YXZ',
      )
      for (let i = 0; i < foam.count; i++) {
        const u = (i * 0.618034 + t * 0.183) % 1,
          Z = z - 1.7 - u * 26
        const width = i % 3 ? 0.69 + 6.6 * u : 1.55 * u
        const X = route(Z) + (i % 2 ? -1 : 1) * (width + 0.51 * s(i * 124)) + 0.23 * s(i + u * 13)
        const r = (0.69 + 0.38 * s(i * 43)) * (1 - u) * (0.82 + 0.18 * c(3 * t + i))
        m.makeScale(r * 0.77, 1, r * 1.51).setPosition(v.set(X, site.sea + 0.052 + wave(X, Z, t), Z))
        foam.setMatrixAt(i, m)
      }
      foam.instanceMatrix.needsUpdate = true
    },
  }
}
