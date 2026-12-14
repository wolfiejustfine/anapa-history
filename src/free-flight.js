import { pi, s, c } from './kit.js'
import { clamp, site, level, mix, shore } from './site.js'
import { mapped } from './geography.js'
import { hotelOrbit } from './krepost.js'
import { grade, portOrbit, bayOrbit } from './port-path.js'
import { centerOrbit, beachOrbit } from './central-path.js'
import { digOrbit, fortOrbit } from './antique-path.js'
import { highOrbit } from './district.js'
import { blocked, boomLimit, roofHeight } from './flight.js'

// Each bookmark is just a camera pose in the same scene.
const tower = { target: [-6, 8, 0], distance: 82, angle: -0.425, elevation: 0.398, fov: 36 }
const river = { ...beachOrbit, target: [2405, -19, -646], distance: 125 }
export const viewpoints = [
  ['light', 'Маяк', tower],
  ['sea', 'Со стороны моря', { ...tower, angle: -1.67, distance: 76, elevation: 0.213, fov: 34 }],
  ...(mapped
    ? [
        ['high', 'Высокий берег', { ...highOrbit, fov: 35 }],
        ['krepost', 'Крепостная, 1А', hotelOrbit],
        ['bay', 'Малая бухта', bayOrbit],
        ['port', 'Порт', portOrbit],
        ['sails', 'Алые паруса', centerOrbit],
        ['ruins', 'Горгиппия', digOrbit],
        ['fort', 'Русские ворота', fortOrbit],
        ['beach', 'Центральный пляж', beachOrbit],
        [
          'pier',
          'Пирс',
          { target: [2060, -19.98, -611.03], distance: 49, angle: -1.84, elevation: 0.42, fov: 43 },
        ],
        ['street', 'Лечебная', { target: [76, 0, 9], distance: 64, angle: 0.069, elevation: 0.64, fov: 43 }],
        ['river', 'Анапка', river],
      ]
    : []),
]
export function viewpoint(id) {
  const [, , { target, distance, angle, elevation, fov }] =
    viewpoints.find((a) => a[0] === id) ?? viewpoints[0]
  const radius = distance * c(elevation)
  return {
    x: target[0] + radius * s(angle),
    y: target[1] + distance * s(elevation),
    z: target[2] + radius * c(angle),
    yaw: angle,
    pitch: -elevation,
    fov,
  }
}

// Keep the lens above the modelled surfaces even where terrain is a single
// sheet rather than a solid building. The bluff slopes down towards the sea.
export function flightFloor(x, z) {
  const land = level(z) + (mapped ? grade(x) : 0)
  if (x < 85 && z > -185) {
    const t = clamp((shore(z) - x - 5) / 24, 0, 1)
    return mix(land, site.sea, t) + 2.25
  }
  return Math.max(land + 2.25, roofHeight(x, z))
}
const limits = mapped ? [-170, 2570, -975, 342, 185] : [-120, 143, -155, 160, 110]
export class FreeFlight {
  constructor() {
    this.rate = 1
    this.stop()
  }
  stop() {
    this.vx = this.vy = this.vz = 0
    this.vertical = 0
    this.pulse = 0
    this.launch = 0
    this.limit = ''
    if (this.pose) this.lens = this.pose.fov
  }
  start(a, fromStreet = false) {
    this.pose = { ...a, shoulder: 0.76 }
    const p = this.pose
    p.fov = clamp(p.fov, 19, 80)
    p.x = clamp(p.x, limits[0], limits[1])
    p.z = clamp(p.z, limits[2], limits[3])
    p.y = clamp(p.y, flightFloor(p.x, p.z), limits[4])
    // A ground position under a tree may be inside the canopy after lifting.
    while (blocked(p) && p.y < limits[4]) p.y += 0.4
    this.stop()
    if (fromStreet) this.launch = 1.6
  }
  lift(direction) {
    if (direction) {
      this.vertical = direction
      this.pulse = 0.115
    } else {
      this.vertical = 0
    }
    if (direction) this.lastLift = direction
  }
  rotate(dx, dy) {
    this.launch = 0
    this.pose.yaw -= dx * 0.0038
    this.pose.pitch = clamp(this.pose.pitch - dy * 0.0038, -pi / 2 + 0.006, pi / 2 - 0.006)
  }
  zoom(delta) {
    this.lens = clamp(this.lens * Math.exp(delta * 0.001), 19, 80)
  }
  // Sweep individual axes in small increments. Slide along a facade or cliff
  // instead of passing through it at high speed, even at a slow frame rate.
  move(axis, amount) {
    if (Math.abs(amount) < 1e-7) return
    const a = this.pose,
      b = { ...a, [axis]: a[axis] + amount }
    if (b.x < limits[0] || b.x > limits[1] || b.z < limits[2] || b.z > limits[3] || b.y > limits[4]) {
      this.limit = 'Граница полёта'
    } else if (b.y < flightFloor(b.x, b.z)) {
      this.limit = axis === 'y' ? 'Минимальная высота' : 'Поднимитесь выше'
    } else {
      const k = boomLimit(a, b)
      if (k === 1 && !blocked(b)) {
        a[axis] = b[axis]
        return
      }
      if (k < 1) a[axis] += amount * Math.max(0, k - 0.01 / Math.abs(amount))
      this.limit = 'Препятствие'
    }
    this['v' + axis] = 0
  }
  step(dt, controls) {
    const p = this.pose,
      k = (key) => Number(controls.keys.has(key))
    const x = controls.ax + k('KeyD') - k('KeyA')
    const z = controls.az + k('KeyS') - k('KeyW')
    const button = this.vertical || (this.pulse > 0 ? this.lastLift : 0)
    this.pulse = Math.max(0, this.pulse - dt)
    const y = clamp(button + k('KeyE') - k('KeyQ'), -1, 1)
    if (x || y || z) this.launch = 0
    const turn = k('ArrowRight') - k('ArrowLeft'),
      tilt = k('ArrowDown') - k('ArrowUp')
    if (turn || tilt) this.rotate(turn * dt * 330, tilt * dt * 270)
    const boost = controls.stickRun || k('ShiftLeft') || k('ShiftRight')
    const speed = (boost ? 48 : 14 * this.rate) / Math.max(1, Math.hypot(x, z))
    const ease = 1 - Math.exp(-dt * 9)
    this.vx = mix(this.vx, (x * c(p.yaw) + z * s(p.yaw)) * speed, ease)
    this.vz = mix(this.vz, (z * c(p.yaw) - x * s(p.yaw)) * speed, ease)
    this.vy = mix(this.vy, this.launch > 0 ? 8 : y * (boost ? 25 : 9 * this.rate), ease)
    if (this.launch > 0) {
      p.pitch = mix(p.pitch, -0.265, 1 - Math.exp(-dt * 2))
      this.launch = Math.max(0, this.launch - dt)
    }
    p.fov = mix(p.fov, this.lens, ease)
    this.limit = ''
    const count = Math.max(1, Math.ceil((dt * Math.hypot(this.vx, this.vy, this.vz)) / 0.6))
    for (let i = 0; i < count; i++) {
      const h = dt / count
      this.move('y', this.vy * h)
      this.move('x', this.vx * h)
      this.move('z', this.vz * h)
    }
    return p
  }
  get state() {
    return {
      ...this.pose,
      speed: Math.hypot(this.vx, this.vy, this.vz),
      rate: this.rate,
      altitude: this.pose.y - site.sea,
      limit: this.limit,
    }
  }
}
