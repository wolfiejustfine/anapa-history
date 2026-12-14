import { V } from '../src/kit.js'
import { site } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { nearest, districtHint } from '../src/district.js'
import { grade } from '../src/port-path.js'
import { centerOrbit, trail } from '../src/central-path.js'
import {
  portal,
  arch,
  gateFront,
  ruins,
  paths,
  points,
  courtyard,
  historyRoute,
  digOrbit,
  fortOrbit,
  siteUV,
} from '../src/antique-path.js'
import { Walker, walkable } from '../src/walk.js'
import { plan, clearPath, blocked } from '../src/flight.js'
import { pointOfInterest } from '../src/stories.js'

export function checkHistory() {
  if (!mapped) return { pass: true, skipped: 'art' }
  const errors = [],
    origins = [site.miniature, centerOrbit, digOrbit, fortOrbit].map((m) =>
      V()
        .setFromSphericalCoords(m.distance, Math.PI / 2 - m.elevation, m.angle)
        .add(V(...m.target)),
    )
  let samples = 0,
    flights = 0,
    distance = 0
  function probe(x, z, fly) {
    const pos = V(x, site.eye + grade(x), z)
    const [a, b] = walkable(x, z)
    samples++
    if (blocked(pos) || Math.hypot(x - a, z - b) > 0.03) errors.push(['landing', ...siteUV(x, z), x, z])
    else if (fly)
      for (const origin of origins) {
        const trip = plan(origin, pos)
        if (!trip || !clearPath([...trip.path].reverse()))
          errors.push(['flight', ...siteUV(x, z), origins.indexOf(origin)])
        else flights++
      }
  }
  for (const [path, r] of paths) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i],
        L = Math.hypot(u - x, v - z),
        n = Math.ceil(L * 4)
      for (let j = 0; j <= n; j++)
        for (const f of [-0.98, 0, 0.98])
          probe(
            x + ((u - x) * j) / n - ((v - z) * f * r) / L,
            z + ((v - z) * j) / n + ((u - x) * f * r) / L,
            j % 36 === 0,
          )
    }
    const p = { x: path[0][0], z: path[0][1], y: site.eye + grade(path[0][0]) }
    const walker = new Walker()
    walker.keys.add('KeyW')
    walker.keys.add('ShiftLeft')
    for (const [x, z] of [...path.slice(1), ...path.slice().reverse()]) {
      let count = 0
      while (Math.hypot(p.x - x, p.z - z) > 0.22 && count++ < 550) {
        p.yaw = Math.atan2(p.x - x, p.z - z)
        distance += walker.advance(p, 0.05)
      }
      if (count > 550) {
        errors.unshift(['walk', ...siteUV(p.x, p.z)])
        break
      }
      if (path === points && x === path.at(-1)[0] && districtHint(p, historyRoute) !== historyRoute.finish)
        errors.push('hint')
    }
  }
  for (let [v, i] of [
    [portal, 11],
    [ruins, 11],
    [arch, 12],
    [gateFront, 12],
  ]) {
    probe(v.x, v.z, true)
    if (pointOfInterest(v.z, v.x) !== i) errors.push('story')
  }
  if (nearest(...points[0], trail).dist > 3.1 || nearest(...courtyard[0], points).dist > 0.05)
    errors.push('join')
  return {
    pass: errors.length === 0,
    samples,
    flights,
    distance,
    length: nearest(...points[0], points).length,
    branch: nearest(...courtyard[0], courtyard).length,
    totalErrors: errors.length,
    errors: errors.slice(0, 4),
    last: errors.slice(-2),
  }
}
