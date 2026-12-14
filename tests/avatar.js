import { T, tau } from '../src/kit.js'
import { site, level, axis } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { floor, highView, museumView, resortView, gateView } from '../src/district.js'
import { gate, bay } from '../src/port-path.js'
import { sailsView, beachView, riverView } from '../src/central-path.js'
import { portal, ruins, arch, gateFront } from '../src/antique-path.js'
import { followCamera } from '../src/follow-camera.js'
import { Walker } from '../src/walk.js'
import { blocked, boomLimit } from '../src/flight.js'

// Use the live world's clearance grid, but keep the test walker out of the rendered scene.
export function checkAvatar() {
  const rig = followCamera(new T.Group(), { people: [], riders: [], port: [] })
  const walker = new Walker()
  const failures = []
  let samples = 0,
    limited = 0,
    restored = 0
  const views = [site.promenade, ...[-24, -7, 0, 6, 16, 28, 47].map((z) => ({ x: axis(z), z }))]
  if (mapped)
    views.push(
      highView,
      museumView,
      resortView,
      gateView,
      gate,
      bay,
      sailsView,
      beachView,
      riverView,
      portal,
      ruins,
      arch,
      gateFront,
    )
  const dt = 1 / 30
  for (const view of views) {
    const { x, z } = view
    const p = { ...site.promenade, ...view, y: level(z) + floor(x, z) + site.eye }
    if (blocked(p)) {
      failures.push(['spawn', x, z])
      continue
    }
    const start = JSON.stringify(p)
    for (let i = 0; i < 12; i++) rig.update(p, dt, 0, 0, true)
    if (start !== JSON.stringify(p)) failures.push(['moved', x, z])
    for (let i = 0; i < 300; i++) {
      p.yaw = (i * tau) / 100
      p.pitch = [-0.68, 0.025, 0.41][Math.floor(i / 100)]
      const q = rig.update(p, dt, 0, 0, true)
      samples++
      if (rig.state.limited) limited++
      if (
        ![q.x, q.y, q.z, q.yaw, q.pitch, q.fov].every(Number.isFinite) ||
        blocked(q) ||
        boomLimit(p, q) < 1
      )
        failures.push(['clipped', x, z, i])
    }
    let pose
    for (let i = 0; i < 12; i++) pose = rig.update(p, dt, 0, 0, false)
    if (pose === p && !rig.state.visible) restored++
  }
  const p = { ...site.promenade, y: site.eye }
  function move() {
    const { x, z } = p
    walker.advance(p, dt)
    rig.update(p, dt, p.x - x, p.z - z, true)
    if (blocked(p)) failures.push(['player', p.x, p.z])
  }
  for (const [keys, motion] of [
    [['KeyW'], 'walk'],
    [['KeyW', 'ShiftLeft'], 'run'],
    [[], 'idle'],
  ]) {
    walker.keys = new Set(keys)
    for (let i = 0; i < 21; i++) move()
    if (rig.state.motion !== motion) failures.push([motion, rig.state.motion])
  }
  walker.keys.add('KeyA')
  for (let i = 0; i < 10; i++) move()
  if (Math.abs(Math.sin(rig.state.yaw)) < 0.4) failures.push(['turn', rig.state.yaw])
  for (let i = 0; i < 80; i++) move()
  return {
    pass: failures.length === 0 && limited > 0 && restored === views.length,
    samples,
    limited,
    restored,
    failures: failures.slice(0, 6),
  }
}
