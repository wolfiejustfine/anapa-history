import { s, c, pi } from './kit.js'
import { site, level, axis, rail, mix, clamp } from './site.js'
import { resolve } from './walk.js'
import { blocked } from './flight.js'
import { turn } from './avatar.js'
import { mapped } from './geography.js'
import { route, grade, atDistance } from './port-path.js'
import { nearest } from './polyline.js'

// End the ride on the upper landing, before the flight of steps to the port.
export const cycleLimit = route.find(([x]) => x >= 866)[0] - 4
const onQuay = (z) => mapped && z < -142
export const rideHeight = (x, z) => (onQuay(z) ? grade(x) : level(z))
const groundClear = (x, z) => {
  if (onQuay(z)) {
    if (x > cycleLimit) return false
    const q = nearest(x, z, route)
    if (q.dist <= (x > 859 ? 1.12 : 2.32)) return !blocked({ x, y: site.eye + grade(x), z })
    if (z < -148) return false
  }
  const [u, v] = resolve(x, z, false)
  return Math.hypot(u - x, v - z) < 0.003 && !blocked({ x, y: level(z) + site.eye, z })
}
// Both tyres and the seat must stay on the promenade. Sample the swept
// path at short intervals even when rendering a slow frame.
function fits(x, z, yaw) {
  for (const d of [0, 0.71, -0.71]) {
    if (!groundClear(x + d * s(yaw), z + d * c(yaw))) return false
  }
  return true
}
function nearTraffic(x, z, yaw, traffic) {
  for (const pool of [traffic.people, traffic.riders, traffic.port || []]) {
    for (const person of pool) {
      const riding = person.travel !== undefined
      let dx = (riding ? person.position.x : person.x) - x,
        dz = person.z - z
      if (Math.abs(dz) > 2.1 || Math.abs(dx) > 2.1) continue
      if (riding) dz -= clamp(dz, -0.54, 0.54)
      const u = clamp(dx * s(yaw) + dz * c(yaw), -0.57, 0.57)
      if (Math.hypot(dx - u * s(yaw), dz - u * c(yaw)) < 0.64) return true
    }
  }
  return false
}
export function approach() {
  const z = site.cycle[1] + 1.7,
    x = site.cycle[0] - 1.82
  return {
    x,
    z,
    y: site.eye,
    yaw: Math.atan2(x - site.cycle[0], z - site.cycle[1]),
    pitch: -0.235,
    fov: 66,
  }
}

export class Ride {
  constructor() {
    this.home()
  }
  home() {
    Object.assign(this, {
      x: site.cycle[0],
      z: site.cycle[1],
      y: 0,
      yaw: -1.42 - pi / 2,
      docked: true,
      riding: false,
      speed: 0,
      roll: 0,
      steer: 0,
      slope: 0,
      spin: 0,
      phase: -0.75,
      meters: 0,
      reason: '',
      look: 0,
    })
  }
  halt() {
    this.speed = this.steer = this.roll = 0
    this.reason = ''
  }
  board(p, traffic) {
    if (this.docked) {
      const z = this.z
      const yaw = Math.atan2(axis(z - 2) - axis(z + 2), -4)
      // Pull out beside the rack, clear of the bench and approaching traffic.
      let free
      for (const dz of [0, 0.75, 1.5, 2.25, -0.75, -1.5]) {
        for (const gap of [2.03, 2.5, 1.57, 2.95, 3.35]) {
          const x = rail(z + dz) + gap
          if (fits(x, z + dz, yaw) && !nearTraffic(x, z + dz, yaw, traffic)) {
            free = { x, z: z + dz, yaw }
            break
          }
        }
        if (free) break
      }
      if (!free) return false
      Object.assign(this, free)
    } else if (nearTraffic(this.x, this.z, this.yaw, traffic)) return false
    this.halt()
    this.look = 0
    this.docked = false
    this.riding = true
    p.pitch = 0.09
    this.place(p)
    return true
  }
  leave(p, traffic) {
    for (const forward of [0, 0.42, -0.42, 0.84, -0.84, 1.38, -1.38]) {
      for (const side of [-0.84, 0.84, -1.22, 1.22]) {
        const x = this.x + side * c(this.yaw) + forward * s(this.yaw),
          z = this.z - side * s(this.yaw) + forward * c(this.yaw)
        if (!groundClear(x, z) || nearTraffic(x, z, this.yaw, traffic)) continue
        this.halt()
        this.riding = false
        Object.assign(p, {
          x,
          z,
          y: rideHeight(x, z) + site.eye,
          yaw: Math.atan2(x - this.x, z - this.z),
          pitch: -0.39,
          fov: 68,
        })
        return true
      }
    }
    this.speed = 0
    return false
  }
  place(p) {
    const dz = 0.56 * c(this.yaw),
      dx = 0.56 * s(this.yaw)
    const front = rideHeight(this.x + dx, this.z + dz),
      back = rideHeight(this.x - dx, this.z - dz)
    this.y = (front + back) * 0.5
    this.slope = Math.atan2(front - back, 1.12)
    Object.assign(p, {
      x: this.x,
      z: this.z,
      y: rideHeight(this.x, this.z) + site.eye,
      yaw: this.yaw - pi + this.look,
    })
  }
  step(p, dt, player, traffic, looking) {
    const key = (name) => Number(player.keys.has(name))
    const pedal = clamp(key('KeyW') - key('KeyS') - player.az, -1, 1)
    const input = clamp(key('KeyA') - key('KeyD') - player.ax, -1, 1)
    const fast = key('ShiftLeft') || key('ShiftRight') || player.stickRun
    const brake = key('Space') || pedal < 0
    if (pedal > 0 || input || brake || this.reason === 'Уступите дорогу') this.reason = ''
    if (!looking && (pedal > 0 || Math.abs(input) > 0.02)) this.look *= Math.exp(-dt * 4)
    const n = Math.max(1, Math.ceil(dt / 0.015))
    for (let i = 0; i < n; i++) {
      const h = dt / n
      const accel = brake
        ? -7.6
        : pedal > 0
          ? clamp((fast ? 7 : 4.7) * pedal - this.speed, -2, 2.55)
          : -0.71 - 0.06 * this.speed
      this.speed = clamp(this.speed + accel * h, 0, 7)
      // Gently track bends when riding parallel to the sea. Steering always overrides.
      let steer = input * (0.57 - 0.045 * this.speed)
      const sign = c(this.yaw) > 0 ? 1 : -1
      if (!input && this.speed > 0.05 && onQuay(this.z)) {
        const q = nearest(this.x, this.z, route)
        const heading = atDistance(q.at).yaw + pi
        const direction = c(heading - this.yaw) > 0 ? 1 : -1
        const ahead = atDistance(q.at + direction * 3.65)
        const delta = turn(Math.atan2(ahead.x - this.x, ahead.z - this.z) - this.yaw)
        if (Math.abs(delta) < 1.02) steer = clamp(delta * 0.77, -0.4, 0.4)
      } else if (!input && this.speed > 0.05) {
        const ahead = this.z + sign * 3.1
        const edge = rail(ahead) + clamp(this.x - rail(this.z), 1.96, 4.52)
        const delta = turn(Math.atan2(edge - this.x, sign * 3.1) - this.yaw)
        if (Math.abs(delta) < 0.68) steer = clamp(delta * 0.95, -0.35, 0.35)
      }
      this.steer = mix(this.steer, steer, 1 - Math.exp(-h * 10))
      const ds = this.speed * h
      // At a standstill the rider can turn the bicycle by foot.
      const dyaw = ((this.speed > 0.6 ? ds : 1.9 * h) * Math.tan(this.steer)) / 1.12
      const yaw = this.yaw + dyaw,
        x = this.x + ds * s(yaw),
        z = this.z + ds * c(yaw)
      const clear = fits(x, z, yaw)
      if (!clear || (ds > 0 && nearTraffic(x, z, yaw, traffic))) {
        this.reason = clear
          ? 'Уступите дорогу'
          : onQuay(z) && x > cycleLimit - 2
            ? 'Впереди лестница · Сойдите'
            : 'Край дорожки · Поверните руль'
        this.speed = 0
        if (fits(this.x, this.z, yaw)) this.yaw = yaw
        continue
      }
      this.yaw = yaw
      this.x = x
      this.z = z
      this.meters += ds
      this.spin += ds / 0.364
      if (pedal > 0 && !brake) this.phase += ds / 1.03
    }
    this.roll = mix(this.roll, clamp(-this.steer * this.speed * 0.14, -0.2, 0.2), 1 - Math.exp(-dt * 7))
    this.place(p)
  }
}
