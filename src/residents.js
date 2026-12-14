import { T, V, s, c, pi, tau, cream, iron, gold } from './kit.js'
import { activityLimits, site, rest, rail, level, clamp } from './site.js'
import { mapped } from './geography.js'
import { visitors as guests } from './district.js'
import { model } from './walkers.js'

// Solve a two-link chain from the attachment points. Bend direction is projected
// onto the plane perpendicular to the line from shoulder to grip or hip to foot.
function hinge(a, b, u, v, toward) {
  const n = b.clone().sub(a),
    d = n.length()
  n.normalize()
  const along = (u * u - v * v + d * d) / (2 * d)
  return a
    .clone()
    .addScaledVector(n, along)
    .addScaledVector(
      toward.addScaledVector(n, -toward.dot(n)).normalize(),
      Math.sqrt(Math.max(0, u * u - along * along)),
    )
}
const down = V(0, -1, 0)
function limb(o, a, b) {
  o.position.copy(a)
  o.quaternion.setFromUnitVectors(down, b.clone().sub(a).normalize())
}
export function position(w, hip, lean, foot, hand) {
  const pivot = V(0, 0.898, 0)
  w.body.rotation.x = lean
  const rotate = (p) => p.sub(pivot).applyQuaternion(w.body.quaternion).add(hip)
  w.body.position.copy(rotate(V()))
  w.neck.position.copy(rotate(V(0, 1.479, 0)))
  w.legs.forEach(({ j, thigh, calf, shoe }, i) => {
    const a = hip.clone().add(V(j * 0.098, 0, 0)),
      f = foot(j)
    const knee = hinge(a, f, 0.444, 0.45, V(0, 0, 1))
    limb(thigh, a, knee)
    limb(calf, knee, f)
    shoe.position.copy(f)
    const arm = w.arms[i],
      fore = w.forearms[i],
      shoulder = rotate(V(j * 0.212, 1.395, 0)),
      wrist = hand(j)
    const foreVector = V(-j * 0.002, -0.288, 0.102)
    const elbow = hinge(
      shoulder,
      wrist,
      fore.position.length(),
      foreVector.length(),
      V(j * 0.35, -1, -0.28),
    )
    arm.position.copy(shoulder)
    arm.quaternion.setFromUnitVectors(fore.position.clone().normalize(), elbow.sub(shoulder).normalize())
    const point = fore.position.clone().applyQuaternion(arm.quaternion).add(shoulder)
    fore.quaternion.setFromUnitVectors(
      foreVector.normalize(),
      wrist.sub(point).normalize().applyQuaternion(arm.quaternion.clone().invert()),
    )
  })
}
function visitor(scene, solid, [x, z], offset, index, reading) {
  const w = model(scene, solid, false, index)
  w.group.scale.setScalar(1)
  w.group.position.set(x + 0.045, level(z), z + offset)
  w.group.rotation.y = -pi / 2
  const book = reading
    ? solid(w.group, (b) => {
        for (const j of [-1, 1]) {
          b.box('#174d58', j * 0.102, 0.849, 0.391, 0.216, 0.026, 0.26, [0.68, 0, 0.15 * j])
          b.box('#fff2d5', j * 0.102, 0.865, 0.402, 0.2, 0.019, 0.24, [0.68, 0, 0.15 * j])
          for (let i = 0; i < 6; i++)
            b.box('#af9176', 0.101 * j, 0.885 - i * 0.016, 0.395 + i * 0.019, 0.14, 0.003, 0.004, [
              0.68,
              0,
              0.15 * j,
            ])
        }
      })
    : null
  return (t) => {
    const breath = s(1.63 * t + index)
    position(
      w,
      V(0, 0.575, 0),
      reading ? 0.17 + 0.014 * breath : -0.07 + 0.025 * breath,
      (j) => V(0.151 * j, 0.074, 0.54 + j * 0.089),
      (j) => (reading ? V(j * 0.188, 0.853, 0.391) : V(j * 0.148, 0.674, 0.334)),
    )
    w.neck.rotation.set(
      reading ? 0.55 + 0.022 * breath : 0.09 * c(t),
      reading ? 0.08 * s(0.7 * t) : 0.45 * s(0.58 * t + index) - 0.26 * offset,
      0,
    )
    if (book) book.rotation.x = 0.004 * breath
  }
}
function cycle(scene, solid, initial, i) {
  const o = new T.Group()
  scene.add(o)
  const frame = ['#ed5429', '#247dbf', '#ffb223'][i],
    metal = '#deebe5'
  solid(o, (b) => {
    const bar = (a, d, r = 0.023, k = frame) => b.rod(k, a, d, r, r, 9)
    const axle = [0, 0.31, 0],
      post = [0, 0.86, -0.14],
      fork = [0, 0.84, 0.391]
    bar(axle, post)
    bar(axle, fork, 0.029)
    bar(post, fork)
    for (const j of [-1, 1]) {
      const back = [j * 0.054, 0.349, -0.52]
      bar(back, post, 0.014)
      bar(back, axle, 0.012)
      bar([j * 0.044, 0.349, 0.52], fork, 0.016)
      bar([0.066, 0.31 + j * 0.09, 0], [0.066, 0.349 + j * 0.025, -0.52], 0.006, iron)
      b.hoop(iron, 0.066, 0.31, 0, 0.09, 0.09, 0.009, pi / 2)
    }
    bar(post, [0, 0.929, -0.157], 0.016, metal)
    b.ball('#582825', 0, 0.921, -0.153, 0.103, 0.038, 0.147)
    bar(fork, [0, 1.044, 0.362], 0.017, metal)
    bar([-0.295, 1.057, 0.349], [0.295, 1.057, 0.349], 0.017, metal)
    for (const j of [-1, 1]) bar([j * 0.198, 1.057, 0.349], [j * 0.296, 1.057, 0.349], 0.024, iron)
    b.ball(gold, 0.167, 1.083, 0.35, 0.034)
    b.ball(cream, 0, 0.868, 0.427, 0.05)
    b.ball('#f53316', 0, 0.824, -0.213, 0.034, 0.028, 0.022)
    b.ao(0, 0, 0.63, 2.3)
  })
  const wheels = [-1, 1].map((j) => {
    const rim = solid(o, (b) => {
      b.hoop(iron, 0, 0, 0, 0.323, 0.323, 0.026, pi / 2, 36)
      b.hoop(metal, 0, 0, 0, 0.297, 0.297, 0.01, pi / 2, 36)
      for (let p = 0; p < 20; p++) {
        let a = (p * tau) / 20
        b.rod(metal, [p % 2 ? 0.025 : -0.025, 0, 0], [0, 0.302 * s(a), 0.302 * c(a)], 0.003)
      }
      b.ball('#ffb700', 0, 0.222, 0, 0.01, 0.036, 0.014)
      b.rod(iron, [-0.07, 0, 0], [0.07, 0, 0], 0.024)
    })
    rim.position.set(0, 0.349, j * 0.52)
    return rim
  })
  const crank = solid(o, (b) => {
    for (let j of [-1, 1]) {
      b.rod(metal, [j * 0.081, 0, 0], [j * 0.081, -0.147 * j, 0], 0.013)
      b.rod(iron, [j * 0.081, -0.147 * j, 0], [j * 0.172, -0.147 * j, 0], 0.017)
    }
  })
  crank.position.y = 0.31
  const w = model(o, solid, false, [6, 4, 7][i])
  w.group.scale.setScalar(1)
  solid(w.neck, (b) => {
    b.ball(frame, 0, 0.262, -0.013, 0.152, 0.093, 0.173)
    for (let k = -2; k <= 2; k++)
      b.ball(iron, k * 0.047, 0.351 - k * k * 0.006, -0.009, 0.013, 0.008, 0.075)
  })
  const rider = { z: initial, speed: 2.55, position: o.position, travel: 0 }
  const path = (z) => rail(z) + 1.03
  let waiting = false
  rider.update = (t, dt, eye, audio, others) => {
    const z = rider.z
    const gap = eye.z - z
    const yieldWay =
      eye.y < level(eye.z) + 2.6 && gap > -0.65 && gap < 6 && Math.abs(eye.x - path(eye.z)) < 1.01
    if (eye.y < 3 && gap > 0 && gap < 7 && Math.abs(eye.x - path(eye.z)) < 3.6) {
      if (!waiting) audio.bell(o.position)
      waiting = true
    } else if (Math.abs(gap) > 10) waiting = false
    let target = yieldWay ? clamp((gap - 1.6) * 0.96, 0, 2.55) : 2.55
    const loop = activityLimits[1] - activityLimits[0]
    for (const other of others)
      if (other !== rider)
        target = Math.min(target, Math.max(0, (((other.z - z + loop) % loop) - 3) * 0.95))
    rider.speed += clamp(target - rider.speed, -dt * 5, dt * 1.35)
    const slope = (path(z + 0.6) - path(z - 0.6)) / 1.2
    const ds = dt * rider.speed
    rider.travel += ds
    rider.z += ds / Math.hypot(1, slope)
    if (rider.z > activityLimits[1]) rider.z -= loop
    const Z = rider.z
    o.position.set(path(Z), level(Z), Z)
    o.rotation.set(
      -Math.atan2(level(Z + 0.52) - level(Z - 0.52), 1.04),
      Math.atan(slope),
      -0.008 * s(rider.travel * 3) * rider.speed,
      'YXZ',
    )
    for (const wheel of wheels) wheel.rotation.x = rider.travel / 0.349
    const a = (crank.rotation.x = rider.travel / 0.81)
    position(
      w,
      V(0, 1.005, -0.151),
      0.36 + 0.022 * s(2 * a),
      (j) => V(0.124 * j, 0.404 - 0.147 * j * c(a), -0.036 - 0.147 * j * s(a)),
      (j) => V(j * 0.248, 1.057, 0.349),
    )
    w.neck.rotation.y = 0.097 * s(0.9 * t + i)
    w.neck.rotation.x = -0.04 + 0.026 * s(a * 2)
  }
  return rider
}
function museumGuest(scene, solid, [x, z], i) {
  const w = model(scene, solid, !!i, i ? 3 : 0)
  w.group.position.set(x, 0.004, z)
  w.group.rotation.y = i ? -1.98 : -0.67
  return (t) => {
    const gesture = Math.pow(0.5 + 0.5 * c(0.94 * t + i), 4)
    position(
      w,
      V(0.016 * s(t + i), 0.917 + 0.006 * c(t * 1.6), 0),
      0.021,
      (j) => V(0.125 * j, 0.074, 0.054 * j),
      (j) =>
        j === 1 && !i
          ? V(0.29, 1.02 + 0.26 * gesture, 0.36 + 0.17 * gesture)
          : V(0.25 * j, 0.842, 0.132 + 0.035 * c(t)),
    )
    w.neck.rotation.set(-0.044 + 0.051 * c(1.7 * t + i), i ? 0.42 * s(0.8 * t) : 0.5 - 0.98 * gesture, 0)
  }
}
export function residents(scene, solid) {
  const visitors = [
    visitor(scene, solid, site.bench, -0.54, 4, true),
    visitor(scene, solid, rest, -0.46, 5, false),
    visitor(scene, solid, rest, 0.46, 7, false),
  ]
  if (mapped) guests.forEach((g, i) => visitors.push(museumGuest(scene, solid, g, i)))
  const riders = [-5, -82, 74].map((z, i) => cycle(scene, solid, z, i))
  return {
    riders,
    update(t, dt, eye, audio) {
      for (const v of visitors) v(t)
      for (const r of riders) r.update(t, dt, eye, audio, riders)
    },
  }
}
