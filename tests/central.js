import { V } from '../src/kit.js'
import { site } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { nearest, districtHint } from '../src/district.js'
import { grade, portOrbit } from '../src/port-path.js'
import {
  sailsView,
  beachView,
  riverView,
  trail as route,
  width as radius,
  hotelView,
  hotelOrbit,
  centerOrbit,
  beachOrbit,
  length as tripLength,
  centralRoute as portRoute,
  along as atDistance,
} from '../src/central-path.js'
import { Walker, walkable } from '../src/walk.js'
import { plan, clearPath, blocked } from '../src/flight.js'
import { pointOfInterest } from '../src/stories.js'
export function checkCentral() {
  if (!mapped) return { pass: true, skipped: 'art' }
  const errors = [],
    origins = [site.miniature, portOrbit, hotelOrbit, centerOrbit, beachOrbit].map((m) =>
      V()
        .setFromSphericalCoords(m.distance, Math.PI / 2 - m.elevation, m.angle)
        .add(V(...m.target)),
    )
  let samples = 0,
    flights = 0,
    distance = 0
  function probe(x, z, fly) {
    let pos = V(x, site.eye + grade(x), z)
    let [a, b] = walkable(x, z)
    samples++
    if (blocked(pos) || Math.hypot(x - a, z - b) > 0.03) errors.push(['landing', x, z, a, b])
    else if (fly)
      for (const origin of origins) {
        const trip = plan(origin, pos)
        if (!trip || !clearPath([...trip.path].reverse())) errors.push(['flight', x, z])
        else flights++
      }
  }
  for (let d = 0; d < tripLength; d += 0.5) {
    const pos = atDistance(d)
    const w = radius(pos.x) * 0.82
    for (const off of [0, -w, w]) {
      const v = atDistance(d, off)
      probe(v.x, v.z, d % 47 === 0)
    }
  }
  for (const p of [hotelView, sailsView, beachView, riverView]) probe(p.x, p.z, true)
  for (const [i, p] of [sailsView, beachView, riverView].entries())
    if (pointOfInterest(p.z, p.x) !== 8 + i) errors.push('story')
  const p = { x: route[0][0], z: route[0][1], y: site.eye + grade(route[0][0]) }
  const walker = new Walker()
  walker.keys.add('KeyW')
  walker.keys.add('ShiftLeft')
  for (const [x, z] of [...route.slice(1), ...route.slice().reverse()]) {
    let count = 0
    while (Math.hypot(p.x - x, p.z - z) > 0.214 && count++ < 1050) {
      p.yaw = Math.atan2(p.x - x, p.z - z)
      distance += walker.advance(p, 0.05)
    }
    if (count > 1050) {
      errors.unshift(['walk', x, z, p.x, p.z])
      break
    }
    if (z === route.at(-1)[1] && districtHint(p, portRoute) !== portRoute.finish) errors.push('hint')
  }
  return {
    pass: errors.length === 0,
    samples,
    flights,
    length: tripLength,
    distance,
    totalErrors: errors.length,
    errors: errors.slice(0, 5),
    last: errors.slice(-2),
  }
}
