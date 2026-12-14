import { mapped } from '../src/geography.js'
import { decks, pavement, places, beachAccess, shade } from '../src/explore.js'
import { Walker, walkable } from '../src/walk.js'
import { site } from '../src/site.js'
import { floor } from '../src/district.js'
import { blocked } from '../src/flight.js'
import { trail } from '../src/central-data.js'

export function checkExplore() {
  const errors = []
  const reachable = (x, z) => {
    const [u, v] = walkable(x, z)
    return Math.hypot(u - x, v - z) < 0.03 && !blocked({ x, y: site.eye + floor(x, z), z })
  }
  if (!mapped) return { pass: !Object.values(places).some(({ x, z }) => reachable(x, z)), layout: 'art' }
  const checks = [
    [[65, -33.8], ...pavement, [77.19, 40.13], [90, 40.1]],
    [trail[37], ...beachAccess.slice().reverse(), ...decks[0][0].slice(0, -1).reverse()],
    [trail.at(-2), ...decks[1][0]],
  ]
  let steps = 0,
    meters = 0
  for (const [name, { x, z, y }] of Object.entries(places)) {
    if (!reachable(x, z) || Math.abs(y - site.eye - floor(x, z)) > 0.04) errors.push(name)
  }
  for (const path of checks) {
    const walker = new Walker()
    const [x, z] = path[0]
    const p = { x, z, y: site.eye + floor(x, z) }
    walker.keys.add('KeyW')
    walker.keys.add('ShiftLeft')
    for (const [u, v] of [...path.slice(1), ...path.slice(0, -1).reverse()]) {
      let tries = 0
      while (Math.hypot(u - p.x, v - p.z) > 0.17 && tries++ < 1800) {
        p.yaw = Math.atan2(p.x - u, p.z - v)
        const prev = p.y,
          d = walker.advance(p, 0.04)
        if (!reachable(p.x, p.z) || d > 0.29 || Math.abs(prev - p.y) > 0.16) {
          errors.push(['step', p.x, p.z, d, prev - p.y])
          break
        }
        steps++
        meters += d
      }
      if (tries >= 1800) errors.push(['stalled', p.x, p.z, u, v])
      if (errors.length > 6) break
    }
  }
  for (const [path] of decks) {
    const [x, z] = path[0],
      [a, b] = path[1],
      midX = (x + a) / 2,
      midZ = (z + b) / 2
    if (reachable(midX + 3, midZ + 3 * Math.sign(z - b))) errors.push(['rail', x, z])
  }
  if (!shade.length || shade.some(([x, z]) => reachable(x, z))) errors.push('sunbeds')
  if (reachable(2100, -620) || reachable(80.7, 0)) errors.push('outside')
  return {
    pass: !errors.length,
    errors: errors.slice(0, 8),
    steps,
    meters: Math.round(meters),
    parasols: shade.length,
  }
}
