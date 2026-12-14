import { FreeFlight, viewpoints, viewpoint, flightFloor } from '../src/free-flight.js'
import { mapped } from '../src/geography.js'
import { blocked, roofHeight } from '../src/flight.js'
import { site } from '../src/site.js'

// Repeatable input sweeps against the spatial grid built for the live scene.
export function checkFreeFlight() {
  const f = new FreeFlight(),
    input = { keys: new Set(), ax: 0, az: 0 }
  const failures = []
  let samples = 0
  const check = (v, name) => {
    if (!v && !failures.includes(name)) failures.push(name)
  }
  function frames(n, ...keys) {
    input.keys = new Set(keys)
    for (let i = 0; i < n; i++) {
      const a = f.step(i % 2 ? 0.09 : 0.034, input)
      samples++
      check([a.x, a.y, a.z, a.pitch, a.yaw, a.fov].every(Number.isFinite), 'finite values')
      check(a.y >= flightFloor(a.x, a.z) - 1e-6 && a.y > site.sea, 'terrain')
      check(!blocked(a), 'geometry')
    }
  }
  for (const [id] of viewpoints) {
    const start = viewpoint(id)
    f.start(start)
    check(!blocked(f.pose), id)
    frames(6, 'KeyW', 'KeyA')
    frames(9, 'KeyE', 'ShiftLeft')
    check(f.pose.y > start.y, 'climb ' + id)
    f.rotate(220, 44)
    frames(22, 'KeyS', 'KeyD', 'ShiftLeft')
    frames(90, 'KeyQ', 'ShiftLeft')
    frames(25, 'KeyW', 'ShiftLeft')
    f.stop()
    const pos = [f.pose.x, f.pose.y, f.pose.z]
    frames(10)
    check(f.state.speed === 0 && [f.pose.x, f.pose.y, f.pose.z].every((v, i) => v === pos[i]), 'pause')
  }
  if (mapped) {
    // Roof of the passenger terminal, footprint 142489068.
    const x = 1006.7025,
      z = -587.84,
      top = roofHeight(x, z)
    check(Number.isFinite(top) && top > -13, 'port roof index')
    f.start({ x, y: 31, z, yaw: 0, pitch: -1.45, fov: 55 })
    frames(65, 'KeyQ', 'ShiftLeft')
    check(f.pose.y >= top && f.pose.y < top + 1, 'roof landing')
  }
  // Even at maximum speed, a ray at gallery height must not cross the tower.
  f.start({ x: 0, y: 7, z: 6, yaw: 0, pitch: 0, fov: 55 })
  frames(20, 'KeyW', 'ShiftLeft')
  check(f.pose.z > 0 && f.pose.z < 5.9 && f.limit === 'Препятствие', 'tower')
  f.start(viewpoint('light'))
  f.zoom(-5000)
  frames(23)
  check(f.pose.fov >= 19 && f.pose.fov < 20, 'zoom in')
  f.zoom(5000)
  frames(23)
  check(f.pose.fov <= 80 && f.pose.fov > 79, 'zoom out')
  f.start(viewpoint('light'))
  frames(155, 'ShiftLeft', 'KeyE')
  check(f.limit === 'Граница полёта', 'ceiling')
  f.start(viewpoint('light'))
  f.lift(1)
  f.lift(0)
  const y = f.pose.y
  frames(12)
  check(f.pose.y > y, 'tap')
  return { pass: !failures.length, samples, spots: viewpoints.length, failures }
}
