import { V } from '../src/kit.js'
import { site, rail, garden, axis, cliff, shore, southLimit } from '../src/site.js'
import { mapped, boundary } from '../src/geography.js'
import { highOrbit, highView, highRoute, nearest, districtHint } from '../src/district.js'
import { Walker, walkable } from '../src/walk.js'
import { plan, clearPath, blocked } from '../src/flight.js'
import { pointOfInterest } from '../src/stories.js'

export function checkBank() {
  if (!mapped) return { pass: southLimit === 108, skipped: 'art' }
  const errors = [],
    points = highRoute.points
  const origins = [site.miniature, highOrbit].map((m) =>
    V()
      .setFromSphericalCoords(m.distance, Math.PI / 2 - m.elevation, m.angle)
      .add(V(...m.target)),
  )
  let samples = 0,
    flights = 0,
    distance = 0,
    width = Infinity
  function probe(x, z, fly) {
    const pos = V(x, site.eye, z)
    const [a, b] = walkable(x, z)
    samples++
    if (blocked(pos) || Math.hypot(x - a, z - b) > 0.01) errors.push(['walkable', x, z])
    else if (fly)
      for (const origin of origins) {
        const trip = plan(origin, pos)
        if (!trip || !clearPath([...trip.path].reverse())) errors.push(['flight', x, z])
        else flights++
      }
  }
  for (let z = 45; z <= southLimit; z += 0.25) {
    const a = rail(z),
      b = garden(z)
    if (z > 60 && !(shore(z) < cliff(z) && cliff(z) < a && b <= boundary(z))) errors.push(['line', z])
    width = Math.min(width, b - a)
    for (const x of [a + 0.55, axis(z), b - 0.41]) probe(x, z, z % 9 === 0)
  }
  probe(highView.x, highView.z, true)
  if (pointOfInterest(highView.z, highView.x) !== 5) errors.push('story')
  const p = { x: points[0][0], z: points[0][1], y: site.eye }
  const walker = new Walker()
  walker.keys.add('KeyW')
  walker.keys.add('ShiftLeft')
  for (const [x, z] of [...points.slice(1), ...points.slice().reverse()]) {
    let count = 0
    while (Math.hypot(p.x - x, p.z - z) > 0.214 && count++ < 660) {
      p.yaw = Math.atan2(p.x - x, p.z - z)
      distance += walker.advance(p, 0.05)
    }
    if (count > 660) {
      errors.push(['walk', x, z, p.x, p.z])
      break
    }
    if (z === points.at(-1)[1] && districtHint(p, highRoute) !== highRoute.finish) errors.push('hint')
  }
  return {
    pass: errors.length === 0,
    samples,
    flights,
    width,
    length: nearest(...points[0], points).length,
    distance,
    totalErrors: errors.length,
    errors: errors.slice(0, 7),
  }
}
