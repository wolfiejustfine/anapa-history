import { s, c, T } from './kit.js'
import { mix, clamp, site, level } from './site.js'
import { floor } from './district.js'
import { boomLimit } from './flight.js'
import { avatar, turn } from './avatar.js'

// Never feed a displaced camera position back into movement, POIs or route guidance.
export function followCamera(scene, traffic) {
  const hero = avatar(scene)
  let active = false,
    blend = 0,
    distance = 0,
    yaw,
    pitch,
    limit = 1,
    zoom = 4.12,
    targetZoom = zoom
  function reset() {
    active = false
    blend = distance = 0
    hero.group.visible = false
  }
  return {
    reset,
    zoom(delta) {
      targetZoom = clamp(targetZoom * Math.exp(delta * 0.001), 2.45, 5.6)
    },
    get state() {
      return { ...hero.state, distance, zoom, limited: limit < 1, blend }
    },
    update(p, dt, dx, dz, enabled, riding = false) {
      if (!enabled && !blend) {
        reset()
        return p
      }
      if (!active) {
        active = true
        yaw = p.yaw
        pitch = p.pitch
        hero.reset(yaw)
        distance = zoom
      }
      blend = clamp(blend + (enabled ? 1 : -1) * dt * 3.6, 0, 1)
      if (!blend) {
        reset()
        return p
      }
      const ground = level(p.z) + floor(p.x, p.z)
      if (!riding) hero.step(p, ground, dx, dz, dt)
      const ease = 1 - Math.exp(-dt * 17)
      zoom = mix(zoom, targetZoom, 1 - Math.exp(-dt * 9))
      yaw += turn(p.yaw - yaw) * ease
      pitch += (p.pitch - pitch) * ease
      const ax = s(yaw),
        az = c(yaw)
      const lookingUp = T.MathUtils.smoothstep(pitch, 0.12, 0.2)
      const tilt = clamp(0.25 - pitch * 0.81, -0.055, 1.14)
      const pivot = { x: p.x, y: ground + site.eye, z: p.z }
      const end = { x: p.x + ax * zoom, y: pivot.y + zoom * tilt, z: p.z + az * zoom }
      limit = boomLimit(pivot, end)
      // Leave space for nearby passers-by when the lens is at head height.
      if (tilt < 0.26) {
        for (const pool of [traffic.people, traffic.port, traffic.riders]) {
          for (const w of pool) {
            const x = (w.position?.x ?? w.x) - p.x,
              z = w.z - p.z
            const along = x * ax + z * az,
              side = x * az - z * ax
            if (along > 0 && along < zoom + 0.42 && Math.abs(side) < 0.42 && along * tilt < 0.24)
              limit = Math.min(limit, Math.max(0, along - Math.sqrt(0.42 ** 2 - side ** 2)) / zoom)
          }
        }
      }
      const safe = Math.max(0, zoom * limit - (limit < 1 ? 0.06 : 0))
      distance = Math.min(safe, mix(distance, safe, 1 - Math.exp(-dt * 5)))
      const span = distance * T.MathUtils.smoothstep(blend, 0, 1)
      const k = T.MathUtils.smoothstep(span, 0.12, 1.52)
      hero.group.visible = !riding && span > 0.87
      if (!span) return p
      const pose = {
        x: p.x + ax * span,
        z: p.z + az * span,
        y: mix(p.y, pivot.y, k) + span * tilt,
        yaw: p.yaw + turn(yaw - p.yaw) * k,
        pitch: mix(
          p.pitch,
          clamp(0.8 * pitch + 0.064 * lookingUp, -0.86, 0.55) - Math.atan2(0.67, zoom),
          k,
        ),
        shoulder: k,
        fov: mix(p.fov, 73 + 7 * lookingUp + clamp((4.12 - zoom) * 3, 0, 5), k),
      }
      // Bob is only a few millimetres, but matters right under low branches.
      if (k < 1 && boomLimit(p, pose) < 1) {
        hero.group.visible = false
        return p
      }
      return pose
    },
  }
}
