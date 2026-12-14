import { southLimit, rail, garden, level, site, clamp, rest } from './site.js'
import { exploreStep } from './explore.js'
import { blocked } from './flight.js'
import { northLimit, districtStep, floor } from './district.js'
export function walkable(x, z, parked = true) {
  return exploreStep(x, z, districtStep(x, z, resolve(x, z, parked)))
}
const blocks = [
  [...site.bench, 0.95, 1.35],
  [...rest, 0.99, 1.39],
  [...site.lamp, 0.39, 0.39],
  ...site.beds.map(([x, z, d]) => [x, z, 1.08, d + 0.23]),
]
const docked = [...blocks, [...site.cycle, 0.56, 1.27]]
export function resolve(x, z, parked = true) {
  z = clamp(z, northLimit, southLimit)
  for (let i = 0; i < 3; i++) {
    x = clamp(x, rail(z) + 0.53, garden(z) - 0.39)
    let r = Math.hypot(x, z)
    if (r < 2.94) {
      if (r < 0.01) x = -2.95
      else {
        x *= 2.94 / r
        z *= 2.94 / r
      }
    }
    for (let [a, b, w, d] of parked ? docked : blocks) {
      const dx = x - a,
        dz = z - b
      if (Math.abs(dx) < w && Math.abs(dz) < d) {
        if (w - Math.abs(dx) < d - Math.abs(dz)) x = a + (dx > 0 ? w : -w)
        else z = b + (dz > 0 ? d : -d)
      }
    }
  }
  return [x, z]
}
export class Walker {
  constructor() {
    this.keys = new Set()
    this.reset()
    this.stride = 0
  }
  reset() {
    this.keys.clear()
    this.stickRun = false
    this.vx = this.vz = this.ax = this.az = 0
  }
  advance(p, dt, traffic, interior) {
    const k = (key) => Number(this.keys.has(key)),
      x = k('KeyD') - k('KeyA') + this.ax,
      z = k('KeyS') - k('KeyW') + this.az
    let speed =
        (k('ShiftLeft') || k('ShiftRight') || this.stickRun ? 4.7 : 2.05) / Math.max(1, Math.hypot(x, z)),
      a = Math.cos(p.yaw),
      b = Math.sin(p.yaw),
      f = 1 - Math.exp(-dt * 12)
    this.vx += ((x * a + z * b) * speed - this.vx) * f
    this.vz += ((z * a - x * b) * speed - this.vz) * f
    if (interior) return interior(dt * this.vx, dt * this.vz)
    const bike = traffic?.bike
    const project = (x, z) => walkable(x, z, !bike || bike.docked)
    let [nx, nz] = project(p.x + dt * this.vx, p.z + dt * this.vz)
    // Prevent walking through shoulders and handlebars even when sprinting.
    if (traffic)
      for (const pool of [traffic.people, traffic.riders, traffic.port || []])
        for (const w of pool) {
          const rider = w.travel !== undefined,
            a = rider ? w.position.x : w.x,
            b = w.z
          if (!Number.isFinite(a) || Math.abs(b - nz) > 1.57) continue
          const scale = rider ? 0.53 : 1,
            radius = rider ? 0.684 : 0.64
          const dx = nx - a,
            dz = (nz - b) * scale,
            len = Math.hypot(dx, dz)
          if (len < radius && len > 0.0001) {
            ;[nx, nz] = project(a + (dx * radius) / len, b + (dz * radius) / (len * scale))
          }
        }
    if (bike && !bike.docked && !bike.riding) {
      const sx = Math.sin(bike.yaw),
        sz = Math.cos(bike.yaw)
      const u = clamp((nx - bike.x) * sx + (nz - bike.z) * sz, -0.64, 0.64)
      const dx = nx - bike.x - u * sx,
        dz = nz - bike.z - u * sz,
        d = Math.hypot(dx, dz)
      if (d < 0.55 && d > 0.0001) [nx, nz] = project(nx + dx * (0.55 / d - 1), nz + dz * (0.55 / d - 1))
    }
    const safe = (a, b) => !blocked({ x: a, z: b, y: site.eye + level(b) + floor(a, b) })
    if (!safe(nx, nz)) {
      if (safe(p.x, nz)) nx = p.x
      else if (safe(nx, p.z)) nz = p.z
      else {
        nx = p.x
        nz = p.z
      }
    }
    let moved = Math.hypot(nx - p.x, nz - p.z)
    p.x = nx
    p.z = nz
    this.stride += moved
    p.y = site.eye + level(nz) + floor(nx, nz) + 0.018 * Math.sin(this.stride * 9) * Math.min(1, moved * 32)
    return moved
  }
}
