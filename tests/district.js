// Use a freshly loaded ?debug page over HTTP. Advances the simulation clock.
import { mapped } from '../src/geography.js'
import {
  sidewalk,
  alley,
  world,
  floor,
  museumRoute,
  museumView,
  arrived,
  nearest,
} from '../src/district.js'
import { Walker, walkable } from '../src/walk.js'
import { blocked, plan, clearPath } from '../src/flight.js'
import { site } from '../src/site.js'
import { V } from '../src/kit.js'
export function checkDistrict() {
  if (!mapped) return { pass: true, skipped: 'art' }
  const errors = [],
    crowd = window.crowd
  const main = museumRoute.points,
    steps = [main.at(-1), world(0, 1.15), world(-13.2, 1.15), world(-14.6, 1.15), world(-14.6, 6)]
  let samples = 0
  for (const path of [main, sidewalk, alley, steps]) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i],
        n = Math.ceil(10 * Math.hypot(u - x, v - z))
      for (let j = 0; j <= n; j++) {
        const a = x + ((u - x) * j) / n,
          b = z + ((v - z) * j) / n,
          [X, Z] = walkable(a, b)
        samples++
        if (blocked({ x: a, z: b, y: site.eye + floor(a, b) }) || Math.hypot(a - X, b - Z) > 0.01) {
          errors.push(['path', a, b])
          break
        }
      }
    }
  }
  const walker = new Walker(),
    p = { x: main[0][0], z: main[0][1], y: site.eye }
  walker.keys.add('KeyW')
  walker.keys.add('ShiftLeft')
  let walked = 0
  for (const [x, z] of [
    ...main.slice(1),
    ...steps.slice(1),
    ...steps.slice().reverse(),
    ...main.slice().reverse(),
  ]) {
    let j = 0
    while (Math.hypot(p.x - x, p.z - z) > 0.22 && ++j <= 1200) {
      p.yaw = Math.atan2(p.x - x, p.z - z)
      walked += walker.advance(p, 0.05)
    }
    if (j > 1200) {
      errors.push(['walker', p.x, p.z])
      break
    }
    if (x === main.at(-1)[0] && !arrived(nearest(p.x, p.z, main))) errors.push('missed finish')
  }
  const m = site.miniature,
    high = V()
      .setFromSphericalCoords(m.distance, Math.PI / 2 - m.elevation, m.angle)
      .add(V(...m.target))
  let flights = 0
  for (const [x, z] of [...main, [museumView.x, museumView.z], ...alley, ...steps]) {
    const route = plan(high, { x, z, y: site.eye + floor(x, z) })
    if (!route || !clearPath([...route.path].reverse())) errors.push(['flight', x, z])
    else flights++
  }
  const eye = V(81.31, 1.65, 39.97),
    cars = crowd.transit.cars
  let gap = Infinity,
    queue = Infinity,
    waited = 0,
    resumed = 0
  for (let k = 0; k < 1850; k++) {
    if (k === 1540) eye.set(96, 1.65, 40)
    crowd.step(k * 0.05, 0.05, eye)
    for (const [i, a] of cars.entries()) {
      const d = Math.hypot(a.x - 81.31, a.z - 39.97)
      if (k > 100 && k < 1540) gap = Math.min(gap, d)
      if (k === 1539 && d < 5.8) waited++
      if (k > 1540 && d < 2) resumed++
      for (let j = 0; j < i; j++) queue = Math.min(queue, a.distanceTo(cars[j]))
    }
  }
  if (gap < 3.96 || queue < 2.42 || waited !== 2 || !resumed) errors.push('crossing')
  return { pass: !errors.length, errors, samples, walked, flights, waited, resumed, gap, queue }
}
