import { outings, aheadOnWalk } from '../src/outings.js'
import { mapped } from '../src/geography.js'
import { site } from '../src/site.js'
import { Walker, walkable } from '../src/walk.js'
import { forecourt } from '../src/explore.js'
import { blocked } from '../src/flight.js'
import { nearest, arrived, floor, districtHint } from '../src/district.js'

export function checkOutings() {
  const buttons = document.querySelectorAll('[data-outing]')
  if (!mapped) return { pass: !outings.length && !buttons.length, layout: 'art' }
  const errors = [],
    lengths = {}
  if (buttons.length !== 4) errors.push('buttons')
  for (const r of outings) {
    const [x, z] = r.points[0]
    lengths[r.key] = Math.round(nearest(x, z, r.points).length)
    if (r.cycle) continue
    for (const dt of [0.033, 0.09]) {
      const p = { x, z, y: site.eye + floor(x, z), yaw: Math.atan2(x - r.points[1][0], z - r.points[1][1]) }
      const pilot = new Walker()
      pilot.keys.add('ShiftLeft')
      let worst = 0
      for (let step = 0; step < 6000; step++) {
        const q = nearest(p.x, p.z, r.points)
        if (arrived(q)) break
        const to = aheadOnWalk(r.points, q)
        const delta = Math.atan2(p.x - to.x, p.z - to.z) - p.yaw
        const angle = Math.atan2(Math.sin(delta), Math.cos(delta))
        p.yaw += angle * (1 - Math.exp(-dt * 7))
        if (Math.abs(angle) > 1.04) pilot.keys.delete('KeyW')
        else pilot.keys.add('KeyW')
        const distance = pilot.advance(p, dt)
        if (distance > 0.56 || blocked(p)) {
          errors.push([r.key, 'unsafe', p.x, p.z])
          break
        }
        worst = Math.max(worst, q.dist)
      }
      if (districtHint(p, r) !== r.finish || worst > 2.9) errors.push([r.key, 'walk', dt, p.x, p.z, worst])
    }
  }
  for (const [x, z] of forecourt) {
    const [u, v] = walkable(x, z)
    if (Math.hypot(u - x, v - z) > 0.01 || blocked({ x, y: site.eye, z })) errors.push(['paving', x, z])
  }
  return { pass: !errors.length, errors, lengths }
}
