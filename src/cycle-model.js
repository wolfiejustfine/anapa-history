import { T, V, s, c, pi, tau, cream, gold, iron, gloss, Batch } from './kit.js'
import { solid } from './life.js'
import { traveler } from './avatar.js'
import { position } from './residents.js'
const bronze = '#73503a',
  steel = '#cdc9bb',
  leather = '#9a4724',
  mint = '#0de2d1'
// The original bicycle points along -X. Parent both it and the rider to a +Z chassis.
export function cycleModel(scene) {
  const chassis = new T.Group(),
    frame = new T.Group()
  scene.add(chassis)
  chassis.add(frame)
  frame.rotation.y = pi / 2
  const rider = traveler(chassis, true)
  const shade = new Batch(frame)
  shade.ao(0, 0, 2.1, 0.38)
  for (const x of [-0.56, 0.56]) shade.ao(x, 0, 0.42, 0.23)
  shade.finish(false)
  function part(parent, fn) {
    return solid(parent, (b) => {
      const r = (a, v, t = 0.018, k = mint) => b.rod(k, a, v, t, t, 9, gloss)
      const bend = (p, t = 0.019, k = mint) => b.curve(k, p, t, gloss)
      const ring = (x, y, z, rad, t, k) => b.hoop(k, x, y, z, rad, rad, t, 0, 48, gloss)

      fn(b, r, bend, ring)
    })
  }
  part(frame, (b, r, bend, ring) => {
    for (let z of [-0.049, 0.049]) {
      r([0.56, 0.36, z], [0.026, 0.306, z], 0.014)
      r([0.56, 0.36, z], [0.157, 0.796, 0], 0.013)
      r([0.56, 0.36, z], [0.771, 0.787, z], 0.009, steel)
      r([0.56, 0.36, z], [0.344, 0.787, z], 0.009, steel)
      r([0.304, 0.799, z], [0.824, 0.799, z], 0.013, steel)
    }
    for (let x of [0.32, 0.45, 0.6, 0.81]) r([x, 0.799, 0.054], [x, 0.799, -0.054], 0.009, steel)
    r([0.026, 0.306, 0], [0.16, 0.818, 0], 0.024)
    r([0.16, 0.809, 0], [0.18, 0.92, 0], 0.015, steel)
    b.ball(leather, 0.168, 0.925, 0, 0.155, 0.041, 0.094, 0, gloss)
    b.ball(leather, 0.248, 0.924, 0, 0.098, 0.046, 0.107)
    r([-0.425, 0.676, 0], [-0.355, 0.928, 0], 0.026)
    bend(
      [
        [-0.412, 0.716, 0],
        [-0.249, 0.435, 0],
        [-0.114, 0.307, 0],
        [0.026, 0.306, 0],
      ],
      0.026,
    )
    bend(
      [
        [-0.379, 0.825, 0],
        [-0.24, 0.551, 0],
        [-0.087, 0.403, 0],
        [0.049, 0.409, 0],
      ],
      0.017,
    )

    for (let j of [-1, 1]) {
      ring(0.026, 0.306, j * 0.05, 0.094, 0.01, steel)

      for (let k of [-1, 1])
        r([0.026, 0.306 + k * 0.09, j * 0.044], [0.56, 0.36 + k * 0.024, j * 0.044], 0.005, bronze)
    }
    r([0.026, 0.306, 0.08], [0.026, 0.306, -0.08], 0.029, steel)

    b.ball('#b52b22', 0.822, 0.8, 0, 0.018, 0.036, 0.046)
  })
  const stand = part(frame, (b, r) => {
    r([0.105, 0.305, -0.04], [0.177, 0.016, 0.205], 0.011, iron)
  })
  const steering = new T.Group()
  steering.position.x = -0.375
  frame.add(steering)
  const front = new T.Group()
  steering.add(front)
  front.position.x = 0.375
  part(front, (b, r, bend) => {
    for (const z of [-0.049, 0.049]) {
      bend(
        [
          [-0.56, 0.36, z],
          [-0.507, 0.431, z],
          [-0.422, 0.713, z * 0.72],
        ],
        0.014,
      )
    }
    r([-0.36, 0.91, 0], [-0.375, 1.039, 0], 0.018, steel)
    bend(
      [
        [-0.236, 1.078, -0.291],
        [-0.36, 1.068, -0.219],
        [-0.375, 1.036, 0],
        [-0.36, 1.068, 0.219],
        [-0.236, 1.078, 0.291],
      ],
      0.014,
      steel,
    )
    for (let j of [-1, 1]) {
      r([-0.334, 1.076, j * 0.239], [-0.218, 1.078, j * 0.305], 0.021, leather)
      bend(
        [
          [-0.326, 1.064, j * 0.22],
          [-0.536, 0.964, j * 0.144],
          [-0.43, 0.723, j * 0.03],
        ],
        0.004,
        iron,
      )
    }
    b.ball(steel, -0.442, 0.815, 0, 0.052)
    b.ball(cream, -0.478, 0.82, 0, 0.024, 0.045, 0.045)

    b.ball(gold, -0.347, 1.103, 0.195, 0.037, 0.026, 0.037)
    b.ball(iron, -0.338, 1.084, 0.164, 0.017)
  })
  const wheels = [-0.56, 0.56].map((x) => {
    const parent = x < 0 ? front : frame
    const wheel = new T.Group()
    wheel.position.set(x, 0.36, 0)
    parent.add(wheel)
    const rim = part(wheel, (b, r, bend, ring) => {
      ring(x, 0.36, 0, 0.331, 0.033, '#38261f')
      ring(x, 0.36, 0, 0.314, 0.026, '#ffdea6')
      ring(x, 0.36, 0, 0.29, 0.012, steel)
      for (let j = 0; j < 28; j++) {
        let a = (tau * j) / 28
        r([x, 0.36, j % 2 ? 0.033 : -0.033], [x + 0.29 * c(a), 0.36 + 0.29 * s(a), 0], 0.0029, steel)
      }
      r([x, 0.36, -0.068], [x, 0.36, 0.068], 0.028, steel)
      for (let j of [-1, 1]) b.ball(bronze, x, 0.36, j * 0.071, 0.019)

      b.ball('#ffae32', x + 0.19, 0.36, 0, 0.043, 0.014, 0.009)
    })
    rim.position.set(-x, -0.36, 0)
    part(parent, (b, r, bend) => {
      let f = x < 0
      bend(
        Array.from({ length: 15 }, (_, j) => {
          let a = (f ? 0.31 : -0.05) + j * 0.16
          return [x + 0.381 * c(a), 0.36 + 0.381 * s(a), 0]
        }),
        0.024,
      )
    })
    return wheel
  })
  const crank = part(frame, (b, r) => {
    for (const j of [-1, 1]) r([0, 0, j * 0.073], [0, -0.153 * j, j * 0.073], 0.013, steel)
  })
  crank.position.set(0.026, 0.306, 0)
  const pedals = [-1, 1].map((j) => part(frame, (b) => b.box(iron, 0, 0, j * 0.129, 0.098, 0.029, 0.114)))
  return (bike, full = true) => {
    const { x, z, y, yaw, roll, slope, steer, spin, phase, riding } = bike
    chassis.position.set(x, y, z)
    chassis.rotation.set(-slope, yaw, roll, 'YXZ')
    stand.visible = !riding
    for (const wheel of wheels) wheel.rotation.z = spin
    steering.rotation.y = steer
    crank.rotation.z = phase
    pedals.forEach((pedal, i) =>
      pedal.position.set(0.026 + 0.153 * (2 * i - 1) * s(phase), 0.306 - 0.153 * (2 * i - 1) * c(phase), 0),
    )
    rider.group.visible = riding
    if (!riding) return
    rider.neck.visible = rider.body.visible = full
    // Keep forearms and grip contact in the handlebar view; sleeves are behind the eye.
    for (const arm of rider.arms) for (const mesh of arm.children) if (mesh.isMesh) mesh.visible = full
    const support = 1 - T.MathUtils.smoothstep(bike.speed, 0, 0.92)
    rider.legs[0].shoe.rotation.x = 0.44 * support
    rider.neck.rotation.x = -0.32
    const lean = 0.34 + 0.017 * s(phase * 2)
    position(
      rider,
      V(-0.059 * support, 1.026 - 0.018 * support, -0.175 + 0.06 * support),
      lean,
      (j) => {
        const foot = V(0.129 * j, 0.39 - 0.153 * j * c(phase), -0.066 - 0.153 * j * s(phase))
        if (j < 0) foot.lerp(V(-0.245, 0.124, -0.124), support)
        return foot
      },
      (j) =>
        V(0.268 * j, 1.084, -0.103)
          .applyAxisAngle(V(0, 1, 0), steer)
          .add(V(0, 0, 0.375)),
    )
  }
}
