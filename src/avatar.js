import { T, V, s, c, pi, tau, cream, gold } from './kit.js'
import { mix, clamp } from './site.js'
import { solid } from './life.js'
import { model, placeLeg } from './walkers.js'

const canvas = '#e79938',
  leather = '#733d2a',
  trim = '#ffc56a',
  navy = '#153857'
export function traveler(scene, cycling = false) {
  const w = model(scene, solid, false, 0, ['#e7a06c', '#4b271c', '#087caa', null, '#fff5dc'])
  w.group.name = 'Путешественник'
  solid(w.neck, (b) => {
    b.cyl('#f7d58d', 0, 0.258, 0, 0.199, 0.014, 0.206, 36)
    b.cyl('#f9db99', 0, 0.303, 0, 0.135, 0.102, 0.15, 36)
    b.ball('#f5d490', 0, 0.346, 0, 0.136, 0.024, 0.136)
    b.cyl(navy, 0, 0.282, 0, 0.148, 0.033, 0.153, 36)
    for (const r of [0.166, 0.181, 0.198]) b.hoop('#dba158', 0, 0.266, 0, r, r, 0.002, [pi / 2, 0, 0], 36)
  })
  solid(w.body, (b) => {
    for (const j of [-1, 1]) {
      const x = j * 0.145
      b.curve(
        leather,
        [
          [x, 1.34, -0.16],
          [x, 1.459, -0.082],
          [x, 1.473, 0.048],
          [x, 1.363, 0.11],
          [x, 1.235, 0.108],
          [j * 0.184, 1.127, 0.059],
          [x, 1.069, -0.151],
        ],
        0.021,
      )
      b.box(gold, x, 1.296, 0.13, 0.048, 0.035, 0.01)
    }
    b.curve(
      leather,
      [
        [-0.055, 1.4, -0.17],
        [0, 1.471, -0.17],
        [0.055, 1.4, -0.17],
      ],
      0.012,
    )
    b.ball(leather, 0, 1.202, -0.176, 0.181, 0.242, 0.106)
    b.ball(canvas, 0, 1.195, -0.194, 0.177, 0.23, 0.112)
    b.ball('#ad5320', 0, 1.314, -0.229, 0.157, 0.13, 0.084)
    b.ball(trim, 0, 1.34, -0.237, 0.157, 0.106, 0.08)
    b.ball(navy, 0, 1.105, -0.269, 0.142, 0.094, 0.064)
    b.curve(
      trim,
      [
        [-0.126, 1.148, -0.29],
        [0, 1.154, -0.324],
        [0.126, 1.148, -0.29],
      ],
      0.005,
    )
    for (const j of [-1, 1]) {
      b.box(leather, j * 0.097, 1.263, -0.295, 0.025, 0.107, 0.019)
      b.box(gold, j * 0.097, 1.247, -0.308, 0.034, 0.023, 0.009)
    }
    // Sunset and two waves on the sewn patch.
    b.ball(navy, 0, 1.338, -0.318, 0.054, 0.054, 0.007)
    b.hoop(cream, 0, 1.338, -0.322, 0.051, 0.051, 0.003)
    b.ball('#ffae3c', 0, 1.35, -0.327, 0.021, 0.021, 0.003)
    for (const y of [1.315, 1.33])
      b.curve(
        cream,
        [
          [-0.032, y, -0.33],
          [-0.016, y + 0.004, -0.33],
          [0.016, y - 0.004, -0.33],
          [0.032, y, -0.33],
        ],
        0.003,
      )
  })
  if (cycling) return w
  // Pivot the torso, straps, shoulders and neck together at the waist.
  const spine = new T.Group()
  w.group.add(spine)
  spine.add(w.body)
  w.body.position.y = -0.91
  w.body.add(w.neck, ...w.arms)
  return { ...w, spine }
}
export const turn = (a) => Math.atan2(s(a), c(a))
export function avatar(scene) {
  const { group, spine, neck, legs, arms, forearms } = traveler(scene)
  let phase = 0,
    clock = 0,
    weight = 0,
    run = 0,
    speed = 0,
    heading = 0
  group.visible = false
  return {
    group,
    reset(yaw) {
      heading = group.rotation.y = yaw + pi
      phase = weight = run = speed = 0
    },
    get state() {
      return {
        visible: group.visible,
        position: group.position.toArray(),
        yaw: group.rotation.y,
        motion: weight < 0.08 ? 'idle' : run > 0.5 ? 'run' : 'walk',
        speed,
        phase,
      }
    },
    step(p, ground, dx, dz, dt) {
      const ds = Math.hypot(dx, dz),
        ease = 1 - Math.exp(-dt * 15)
      speed = dt > 0 ? ds / dt : 0
      if (ds > 1e-5) heading = Math.atan2(dx, dz)
      const delta = turn(heading - group.rotation.y)
      group.rotation.y += clamp(delta * ease, -dt * 11, dt * 11)
      group.position.set(p.x, ground, p.z)
      clock += dt
      weight += (clamp(speed / 0.95, 0, 1) - weight) * ease
      run += (clamp((speed - 2.1) / 2.35, 0, 1) - run) * ease
      // Advance by actual travel after collision resolution. On straight sections
      // stance cancels root motion, then a cubic swing brings the foot forward.
      const stride = mix(1.48, 2.77, run),
        support = mix(0.5, 0.31, run)
      phase = (phase + ds / stride) % 1
      const beat = phase * tau,
        breath = s(clock * 2.7),
        lean = weight * (0.052 + 0.153 * run)
      const pelvis =
        0.95 + weight * (-0.038 - 0.035 * run - (0.032 + run * 0.028) * c(beat * 2 + run * 1.1))
      const shift = -0.018 * s(beat) * weight
      spine.position.set(shift, pelvis + 0.003 * breath, 0)
      spine.rotation.set(
        lean,
        0.123 * weight * s(beat),
        0.021 * weight * s(beat + 1) - 0.012 * breath,
        'YXZ',
      )
      neck.rotation.set(
        -lean * 0.8 + 0.016 * s(beat * 2) * weight,
        clamp(delta, -0.5, 0.5) * 0.55 + 0.088 * s(clock * 1.17) * (1 - weight),
        0,
      )
      for (let i = 0; i < 2; i++) {
        const L = legs[i],
          u = (phase + i * 0.5) % 1,
          swing = clamp((u - support) / (1 - support), 0, 1)
        const offset = swing > 0 ? support * 0.5 - u + swing * swing * (3 - 2 * swing) : support * 0.5 - u
        const arc = s(pi * swing) * weight
        const foot = V(
          L.j * 0.103,
          0.073 + arc * (0.126 + run * (0.18 + 0.09 * c(pi * swing))),
          mix(0.041 * L.j, offset * stride, weight),
        )
        const hip = V(shift + L.j * 0.098, pelvis, 0)
        placeLeg(L, hip, foot)
        L.shoe.rotation.set((0.245 + 0.49 * run) * arc * c(pi * swing), 0.092 * L.j * (1 - weight), 0)
        arms[i].rotation.x =
          weight * ((0.39 + 0.32 * run) * c(u * tau + 0.25) + 0.27 * run) - 0.015 + breath * 0.017
        arms[i].rotation.z = L.j * (0.036 + 0.035 * weight)
        forearms[i].rotation.x = -0.06 - weight * (0.165 + 0.76 * run - 0.125 * c(u * tau))
      }
    },
  }
}
