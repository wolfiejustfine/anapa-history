import { Ride, approach, cycleLimit } from '../src/ride.js'
import { mapped } from '../src/geography.js'
import { grade, route } from '../src/port-path.js'
import { nearest } from '../src/polyline.js'
import { outings } from '../src/outings.js'
import { arrived } from '../src/district.js'
import { Walker, resolve } from '../src/walk.js'
import { site, level } from '../src/site.js'
import { northLimit } from '../src/district.js'
import { blocked } from '../src/flight.js'
import { turn } from '../src/avatar.js'

// Run in the live clearance grid. Control time, foot traffic and steering independently.
export function checkRide() {
  const failures = []
  const assert = (ok, what) => {
    if (!ok && !failures.includes(what)) failures.push(what)
  }
  const bike = new Ride(),
    p = approach(),
    player = new Walker(),
    traffic = { riders: [], people: [], bike }
  let samples = 0
  const finished = new Set()
  const frames = (n, keys, dt = 0.05) => {
    player.keys = new Set(keys)
    for (let i = 0; i < n; i++) {
      bike.step(p, dt, player, traffic, false)
      samples++
      const quay = mapped && p.z < -142
      assert(!blocked(p) && p.y === site.eye + (quay ? grade(p.x) : level(p.z)), 'eye clearance')
      if (quay)
        for (const r of outings) if (r.cycle && arrived(nearest(p.x, p.z, r.points))) finished.add(r.key)
      assert(bike.speed >= 0 && bike.speed <= 7, 'speed')
      for (const d of [0, 0.71, -0.71]) {
        const x = bike.x + d * Math.sin(bike.yaw),
          z = bike.z + d * Math.cos(bike.yaw)
        if (mapped && z < northLimit) {
          const q = nearest(x, z, route)
          assert(x <= cycleLimit && q.dist <= (x > 859 ? 1.18 : 2.43), 'tyres on quay')
        } else {
          const [u, v] = resolve(x, z, false)
          assert(
            Math.hypot(u - x, v - z) < 0.003 || (quay && nearest(x, z, route).dist < 2.43),
            'tyres on promenade',
          )
        }
      }
    }
  }
  assert(bike.board(p, traffic), 'initial mount')
  frames(50, ['KeyW'])
  assert(bike.speed > 3.5 && bike.meters > 5, 'pedalling')
  const before = { ...bike }
  frames(6, [])
  assert(bike.phase === before.phase && bike.spin > before.spin && bike.speed < before.speed, 'freewheel')
  frames(15, ['Space'])
  assert(bike.speed === 0, 'brake')
  const parked = { ...bike }
  assert(bike.leave(p, traffic) && !bike.riding && Math.hypot(bike.x - p.x, bike.z - p.z) > 0.65, 'dismount')
  assert(bike.board(p, traffic) && parked.x === bike.x && bike.z === parked.z, 'remount')
  frames(6, ['KeyA'])
  assert(turn(bike.yaw - parked.yaw) > 0.12, 'left turn')
  frames(14, ['KeyD'])
  assert(turn(bike.yaw - parked.yaw) < -0.15, 'right turn')
  bike.home()
  assert(bike.docked && !bike.riding && bike.meters === 0, 'return')
  bike.board(p, traffic)
  const obstacle = { x: p.x + Math.sin(bike.yaw) * 3, z: p.z + Math.cos(bike.yaw) * 3 }
  traffic.people = [obstacle]
  frames(42, ['KeyW'], 0.09)
  assert(
    Math.hypot(p.x - obstacle.x, p.z - obstacle.z) > 1.15 && bike.speed === 0 && bike.meters > 1,
    'yield',
  )
  traffic.people = []
  frames(22, ['KeyW', 'ShiftLeft'], 0.09)
  assert(bike.speed > 4.75, 'accelerate')
  if (mapped) {
    frames(590, ['KeyW'], 0.09)
    assert(p.z < northLimit - 60, 'beyond old boundary')
    traffic.port = [{ x: p.x + Math.sin(bike.yaw) * 3, z: p.z + Math.cos(bike.yaw) * 3 }]
    frames(14, ['KeyW'], 0.09)
    assert(!bike.speed && bike.reason === 'Уступите дорогу', 'quay pedestrian')
    traffic.port = []
    frames(2090, ['KeyW', 'ShiftLeft'], 0.09)
    assert(
      bike.meters > 1490 && bike.x > 860 && bike.speed === 0 && bike.reason.includes('лестница'),
      'stairs',
    )
    assert(finished.size === 2, 'both destinations')
    assert(bike.leave(p, traffic) && p.y === grade(p.x) + site.eye, 'dismount at grade')
    assert(bike.board(p, traffic), 'remount on slope')
    const reached = bike.meters
    frames(52, ['KeyD'])
    frames(2440, ['KeyW', 'ShiftLeft'], 0.09)
    assert(bike.meters > reached + 1450 && p.z > 0, 'return past lighthouse')
    return { pass: !failures.length, samples, reached, returnedTo: p.z, failures }
  }
  frames(510, ['KeyW'], 0.09)
  assert(bike.meters > 130 && p.z >= northLimit && p.z < northLimit + 1.3 && bike.speed === 0, 'end of path')
  const reached = bike.meters
  frames(58, ['KeyD'])
  frames(20, ['KeyW'])
  assert(bike.meters > reached + 0.8, 'move away from boundary')
  return { pass: failures.length === 0, samples, reached, failures }
}
