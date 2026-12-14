import { mapped, blocks } from '../src/geography.js'
import { frontBlock, sideBlock, hotelId, hotelStop, entrance } from '../src/krepost.js'
import { viewpoint, viewpoints } from '../src/free-flight.js'
import { blocked, plan, clearPath } from '../src/flight.js'
import { walkable } from '../src/walk.js'
import { pointOfInterest, stops } from '../src/stories.js'
import { site } from '../src/site.js'
import { V } from '../src/kit.js'

function area(p) {
  let sum = 0
  for (let i = 0; i < p.length; i++) {
    const [x, z] = p[i],
      [u, v] = p[(i + 1) % p.length]
    sum += x * v - u * z
  }
  return Math.abs(sum * 0.5)
}
export function checkKrepost() {
  const hasView = viewpoints.some(([key]) => key === 'krepost')
  if (!mapped) return { pass: !hasView, layout: 'art' }
  const errors = []
  const verify = (ok, msg) => {
    if (!ok) errors.push(msg)
  }
  const base = blocks.find((b) => b.id === hotelId).p
  verify(
    base.length === 10 && Math.abs(area(base) - area(frontBlock) - area(sideBlock)) < 0.001,
    'footprint split',
  )
  verify(hasView && !blocked(viewpoint('krepost')), 'flight bookmark')
  const { x, z } = hotelStop,
    p = { x, y: site.eye, z }
  const [a, d] = walkable(x, z)
  verify(Math.hypot(a - x, d - z) < 0.03 && !blocked(p), 'street bookmark')
  const m = site.miniature
  const high = V()
    .setFromSphericalCoords(m.distance, Math.PI / 2 - m.elevation, m.angle)
    .add(V(76, 0, 9))
  const trip = plan(high, p)
  verify(trip && clearPath([...trip.path].reverse()), 'round trip')
  for (const [x, z] of [
    [p.x, p.z],
    [entrance[0], -33.7],
    [75.2, -46],
  ])
    verify(stops[pointOfInterest(z, x)]?.id === hotelId, 'hotel card ' + x)
  for (const [x, y, z, solid] of [
    [38, 8, -56, false],
    [38, 6, -42, true],
    [66, 10, -55, true],
    [66, 16, -55, false],
    [58, 15, -42, true],
    [43, 2, -33.7, false],
  ]) {
    verify(blocked({ x, y, z }) === solid, 'clearance ' + [x, y, z])
  }
  return { pass: !errors.length, errors }
}
