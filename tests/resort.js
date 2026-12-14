import { mapped } from '../src/geography.js'
import { site, axis } from '../src/site.js'
import {
  northWalk,
  northLimit,
  northRoute,
  gateView,
  resortView,
  nearest,
  districtHint,
} from '../src/district.js'
import { walkable, Walker } from '../src/walk.js'
import { pointOfInterest } from '../src/stories.js'
import { V } from '../src/kit.js'
import { plan, clearPath, blocked } from '../src/flight.js'
export function checkResort() {
  if (!mapped) return { pass: northLimit === -108, skipped: 'art' }
  const errors = [],
    m = site.miniature,
    high = V()
      .setFromSphericalCoords(m.distance, Math.PI / 2 - m.elevation, m.angle)
      .add(V(...m.target))
  let samples = 0,
    flights = 0,
    travel = 0,
    gap = Infinity,
    bodyGap = Infinity
  function probe(x, z, fly = false) {
    const p = { x, z, y: site.eye },
      [a, b] = walkable(x, z)
    samples++
    if (blocked(p) || Math.hypot(x - a, z - b) > 0.025) errors.push(['landing', x, z])
    if (fly) {
      const trip = plan(high, p)
      if (!trip || !clearPath([...trip.path].reverse())) errors.push(['flight', x, z])
      else flights++
    }
  }
  for (const p of [resortView, gateView]) {
    probe(p.x, p.z, true)
    if (pointOfInterest(p.z, p.x) !== 2) errors.push('story')
  }
  for (let z = northLimit; z < -108; z += 0.5)
    for (let dx of [-2.3, 0, 1.8]) probe(axis(z) + dx, z, z % 4 === 0)
  for (let i = 1; i < northWalk.length; i++) {
    const [x, z] = northWalk[i - 1],
      [u, v] = northWalk[i],
      n = Math.ceil(10 * Math.hypot(u - x, v - z))
    for (let j = 0; j <= n; j++) probe(x + ((u - x) * j) / n, z + ((v - z) * j) / n, j % 130 === 0)
  }
  for (let z = -127; z <= -76; z += 0.25) probe(-13.98, z)
  const walker = new Walker()
  walker.keys.add('KeyW')
  walker.keys.add('ShiftLeft')
  const p = { x: northWalk[0][0], z: northWalk[0][1], y: site.eye }
  for (const [x, z] of [...northWalk.slice(1), ...northWalk.slice().reverse()]) {
    let k = 0
    while (Math.hypot(p.x - x, p.z - z) > 0.214 && k++ < 760) {
      p.yaw = Math.atan2(p.x - x, p.z - z)
      travel += walker.advance(p, 0.05)
    }
    if (k > 760) {
      errors.push(['walk', x, z, p.x, p.z])
      break
    }
    if (x === northWalk.at(-1)[0] && districtHint(p, northRoute) !== northRoute.finish) errors.push('route')
  }
  const eye = V(gateView.x, gateView.y, gateView.z)
  const last = new Map()
  let at
  for (let i = 0; i < 1800; i++) {
    window.crowd.step(i * 0.05, 0.05, eye)
    for (const car of window.crowd.transit.cars) {
      const prev = last.get(car)
      last.set(car, car.clone())
      if (car.z > -25 || car.x > 90) continue
      const [x, z] = walkable(car.x, car.z)
      const d = Math.hypot(car.x - x, car.z - z)
      // Sample the vehicle envelope only where it can approach the pavement.
      if (prev && d < 3.2 && prev.distanceTo(car) > 0.001) {
        const a = Math.atan2(car.x - prev.x, car.z - prev.z),
          c = Math.cos(a),
          s = Math.sin(a)
        for (const dx of [-0.99, 0.99])
          for (const dz of [-1.94, -0.9, 0, 0.9, 1.94]) {
            const u = car.x + dx * c + dz * s,
              v = car.z + dz * c - dx * s
            const [px, pz] = walkable(u, v)
            bodyGap = Math.min(bodyGap, Math.hypot(u - px, v - pz))
          }
      }
      if (d < gap) {
        gap = d
        at = [car.x, car.z, x, z]
      }
    }
  }
  if (!Number.isFinite(bodyGap) || bodyGap < 0.35) errors.push(['body', bodyGap])
  if (gap < 1.4) errors.push(['road', at])
  return {
    pass: errors.length === 0,
    samples,
    flights,
    travel,
    gap,
    bodyGap,
    length: nearest(...northWalk[0], northWalk).length,
    errors: errors.slice(0, 5),
  }
}
