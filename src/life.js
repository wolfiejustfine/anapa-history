import { drive, motorboat } from './transit.js'
import { residents } from './residents.js'
import { air } from './climate.js'
import { shore } from './site.js'
import { carLights } from './lights.js'
import { mapped } from './geography.js'
import { walkers, travelers } from './walkers.js'
import {
  T,
  V,
  s,
  c,
  pi,
  tau,
  cream,
  gold,
  iron,
  stone,
  gloss,
  standard,
  Batch,
  col,
  surface,
} from './kit.js'
import { site, level, axis, road, garden, rand, pick, clamp } from './site.js'
// Group parts of rigid moving objects into one draw per material.
export function solid(host, fn) {
  const o = new T.Group()
  host.add(o)
  const b = new Batch(o)
  fn(b)
  const pos = [],
    nor = [],
    colors = [],
    idx = []
  for (const { geo, items, mat } of b.parts.values()) {
    if (mat.transparent) {
      for (let [m] of items) {
        let sh = new T.Mesh(geo, mat)
        sh.applyMatrix4(m)
        o.add(sh)
      }
      continue
    }
    for (const [m, color] of items) {
      const g = geo.clone().applyMatrix4(m),
        offset = pos.length / 3
      pos.push(...g.attributes.position.array)
      nor.push(...g.attributes.normal.array)
      for (let i = 0; i < g.attributes.position.count; i++) colors.push(color.r, color.g, color.b)
      if (g.index) for (let i of g.index.array) idx.push(i + offset)
      else for (let i = 0; i < g.attributes.position.count; i++) idx.push(i + offset)
    }
  }
  let geometry = new T.BufferGeometry()
  for (const [k, v] of [
    ['position', pos],
    ['normal', nor],
    ['color', colors],
  ])
    geometry.setAttribute(k, new T.Float32BufferAttribute(v, 3))
  geometry.setIndex(idx)
  let mesh = new T.Mesh(geometry, moving)
  mesh.castShadow = mesh.receiveShadow = true
  o.add(mesh)
  return o
}
const moving = new T.MeshPhongMaterial({
  vertexColors: true,
  shininess: 24,
  specular: 0x151210,
  side: T.DoubleSide,
})
function yacht(scene, x, z, size) {
  const o = solid(scene, (b) => {
    b.ball(cream, 0, 0.33, 0, 2.38, 0.396, 0.722)
    b.ball('#25517a', 0, 0.19, 0, 2.37, 0.25, 0.71)
    b.box(cream, 0.34, 0.684, 0, 1.52, 0.343, 0.882)
    b.box('#315d70', 0.34, 0.74, 0, 1.242, 0.18, 0.91)
    b.cyl(umber, -0.37, 3.54, 0, 0.044, 6.92, 0.025)
    b.rod(umber, [-2.15, 0.62, 0], [-0.37, 6.8, 0], 0.014)
    b.rod(cream, [2, 0.51, 0], [-0.37, 6.87, 0], 0.012)
    for (let j of [-1, 1]) {
      let g = new T.BufferGeometry(),
        pts = [],
        idx = []
      for (let i = 0; i < 11; i++) {
        const a = i / 10
        pts.push(
          -0.37 + 0.11 * j + 0.034 * a,
          1.16 + 5.54 * a,
          0,
          -0.37 + 0.11 * j + j * 1.83 * (1 - a),
          1.04 + 5.64 * a,
          0.07,
        )
        if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1)
      }
      g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
      g.setIndex(idx)
      g.computeVertexNormals()
      b.add(g, j === 1 ? '#ffbd29' : '#ffdc62', 0, 0, 0, 1, 1, 1)
    }
  })
  o.scale.setScalar(size)
  return (t) => {
    const X = x + 1.9 * s(0.091 * t),
      Z = z + 1.1 * s(0.061 * t),
      yaw = -0.47 + 0.12 * s(0.07 * t)
    // The hull averages the two long waves of the offshore water mesh.
    const height = (offset) => {
      const u = X + c(yaw) * offset,
        v = Z - s(yaw) * offset
      return (
        (0.126 * s(u * 0.59 + 0.23 * v - t * 1.52) + 0.056 * s(u * 1.13 - v * 0.49 - t * 1.83)) *
        (0.57 + 0.43 * air.gust.value) *
        (1 - T.MathUtils.smoothstep(shore(v) - u, 30, 130))
      )
    }
    const a = height(-1.83 * size),
      f = height(1.83 * size)
    o.position.set(X, site.sea + (a + f + 2 * height(0)) * 0.25, Z)
    o.rotation.set(0.032 * s(t) * air.gust.value, yaw, Math.atan2(f - a, 3.66 * size), 'YXZ')
  }
}
const umber = '#69412e'
import { fleet } from './fleet.js'
function gull(scene, i, sources, port = false) {
  const o = solid(scene, (b) => {
    b.ball('#ffffff', 0, 0, 0.016, 0.092, 0.096, 0.292)
    b.ball(cream, 0, 0.066, 0.247, 0.086)
    for (const j of [-1, 1]) {
      b.ball(iron, 0.069 * j, 0.087, 0.284, 0.014)
      for (let k = 0; k < 4; k++)
        b.ball(cream, 0.028 * j * k, 0.019, -0.272, 0.034, 0.016, 0.149, [0, -0.076 * j * k, 0])
    }
    b.rod(gold, [0, 0.06, 0.298], [0, 0.06, 0.44], 0.044, 0.002)
    b.box(cream, 0, 0.019, -0.268, 0.183, 0.022, 0.206)
  })
  const wings = [-1, 1].map((j) =>
    solid(o, (b) => {
      b.ball('#ffffff', j * 0.226, 0.071, 0, 0.279, 0.039, 0.126, [0, 0.09 * j, 0.286 * j])
      b.ball(cream, j * 0.544, 0.083, -0.073, 0.245, 0.031, 0.087, [0, 0.34 * j, -0.269 * j])
      b.ball('#413c46', j * 0.781, 0.015, -0.169, 0.145, 0.024, 0.044, [0, 0.49 * j, -0.32 * j])
    }),
  )
  sources.push(o.position)
  return (t) => {
    const a = t * (0.211 + 0.009 * i) + i * 0.82
    const radius = 7.6 + i * 1.25
    const seaX = port ? 1054 : mapped ? -22 : -16
    o.position.set(
      seaX - i * 3.1 + radius * c(a),
      (port ? -10 : 5.58) + i * 0.87 + 1.15 * s(a * 1.54) + 0.75 * s(0.54 * t + i),
      (port ? -697 : 4) - i * 5.36 + 13.5 * s(a),
    )
    o.rotation.set(
      -0.1 * c(a * 1.54),
      Math.atan2(-radius * s(a), 13.5 * c(a)),
      0.28 + 0.18 * s(a * 2),
      'YXZ',
    )
    wings.forEach(
      (g, k) => (g.rotation.z = (k ? 1 : -1) * (0.126 + 0.49 * s(t * 13.5 + i) * Math.max(0, c(a * 4)))),
    )
  }
}
function car(scene, k, side, slot, count, sources) {
  const body = solid(scene, (b) => {
    b.ao(0, 0, 2.73, 5.6, 0.044)
    b.box('#302633', 0, 0.474, 1.851, 0.73, 0.208, 0.052)
    b.box('#f7eedb', 0, 0.488, -1.85, 0.54, 0.128, 0.043)
    for (let i = 0; i < 4; i++) b.box(steel, 0, 0.444 + i * 0.049, 1.888, 0.65, 0.012, 0.014)
    for (let j of [-1, 1]) {
      b.box(k, j * 0.829, 1.062, 0.76, 0.201, 0.103, 0.155)
      for (let f of [-1, 1]) b.box(steel, j * 0.877, 0.747, f * 0.545, 0.037, 0.053, 0.173)
      b.box(steel, j * 0.868, 0.49, 0, 0.019, 0.036, 2.1)
    }
    if (slot % 3 === 1) {
      b.box('#e2e8de', 0, 1.483, -0.213, 1.475, 0.105, 2.16)
      for (let j of [-1, 1]) b.box(iron, j * 0.516, 1.586, -0.21, 0.055, 0.063, 1.93)
    }
    if (slot % 3 === 2) b.box(k, 0, 0.848, -1.452, 1.524, 0.134, 0.65)
    b.box(k, 0, 0.556, 0, 1.735, 0.498, 3.65)
    b.ball(k, 0, 0.77, 0, 0.907, 0.338, 1.93)
    b.box('#354459', 0, 1.072, -0.144, 1.453, 0.571, 2.138)
    b.box(k, 0, 1.39, -0.144, 1.565, 0.114, 2.29)
    b.ball(k, 0, 1.408, -0.14, 0.774, 0.125, 1.14)
    for (let j of [-1, 1]) {
      b.box(cream, 0, 0.357, j * 1.842, 1.635, 0.125, 0.129)
      for (let a of [-1, 1]) {
        b.ball(iron, j * 0.834, 0.349, a * 1.187, 0.135, 0.328, 0.333)
        b.ball(steel, j * 0.954, 0.349, a * 1.187, 0.029, 0.183, 0.183)
        b.ball(a === 1 ? cream : '#e62223', j * 0.564, 0.634, a * 1.831, 0.169, 0.12, 0.064)
      }
      for (let z of [-1.193, -0.22, 0.897]) b.box(k, j * 0.723, 1.116, z, 0.067, 0.52, 0.064)
    }
  })

  sources.push(body.position)
  if (side === 0) {
    // Kerbside parking on the cross streets away from the pedestrian promenade.
    const z = slot === 0 ? -30.94 : 50.88 - (slot + 9.91) * 0.02492
    body.position.set(slot || 43, -0.016, z + 1.65)
    body.rotation.y = pi / 2 + (slot === 0 ? 0.004 : 0.025)
    return () => {}
  }
  const lamps = carLights(body)
  const route = drive(body, side, slot, count)
  return (t, dt, eye) => {
    lamps()
    route(t, dt, eye)
  }
}
const steel = '#dcdad4'
export function activity(scene, audio) {
  let moves = site.boats.map((a) => yacht(scene, ...a))
  const cars = [],
    birds = [],
    vessel = motorboat(scene, solid)
  moves.push(vessel.update)
  for (let i = 0; i < 6; i++) moves.push(gull(scene, i, birds))
  const colors = ['#e84433', '#fbb621', '#37c3ed', '#439f99', '#ec7056', '#fff6db']
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++)
      moves.push(car(scene, colors[(i + (side === 1 ? 2 : 0)) % 6], side, i, 6, cars))
  if (mapped) for (const [i, x] of [0, 19, 32].entries()) moves.push(car(scene, colors[i], 0, x, 0, []))
  const crowd = walkers(scene, solid)
  const local = residents(scene, solid)
  const visitors = mapped ? travelers(scene, solid) : null
  crowd.port = visitors?.people || []
  crowd.riders = local.riders
  if (mapped) {
    fleet(scene, solid, moves)
    for (let i = 0; i < 5; i++) moves.push(gull(scene, i, birds, true))
  }
  audio.sources(cars, birds, local.riders, vessel.position)
  crowd.transit = { cars, birds, vessel: vessel.position }
  crowd.step = (t, dt, eye) => {
    for (const fn of moves) fn(t, dt, eye)
    local.update(t, dt, eye, audio)
  }
  if (new URLSearchParams(location.search).has('debug')) window.crowd = crowd
  function advance(t, dt, eye) {
    crowd.step(t, dt, eye)
    crowd.update(dt, eye)
    visitors?.update(dt, eye)
  }
  advance.crowd = crowd
  return advance
}
