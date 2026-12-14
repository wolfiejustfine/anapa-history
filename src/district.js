import { nearest } from './polyline.js'
import { deckHeight } from './explore.js'
import { paths, historyRoute } from './antique-path.js'
import { trail, centralRoute, width, centralLabel } from './central-path.js'
import { inPort, route, grade, radius, portRoute, portLabel } from './port-path.js'
import { lines, mapped, blocks } from './geography.js'
import { clamp, site, axis, southLimit } from './site.js'

// Share the footprint datum between the model, walking surfaces and directions.
export const building = blocks.find((b) => b.id === '134399487')
const [, a, b] = building.p
export const front = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
export const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
const ca = Math.cos(angle),
  sa = Math.sin(angle)
export function world(u, v) {
  return [front[0] + u * ca + v * sa, front[1] - u * sa + v * ca]
}
export function local(x, z) {
  const dx = x - front[0],
    dz = z - front[1]
  return [dx * ca - dz * sa, dx * sa + dz * ca]
}
export const museumView = { x: 173.55, z: 32.65, y: site.eye, yaw: angle - 0.31, pitch: 0.11, fov: 57 }
const [cross, start] = lines[174296433],
  [fork, bend, corner] = lines[223567974]
export const alley = lines[178313509].slice(1, 6)
export const sidewalk = [start, cross, fork, bend, corner]
export const museumRoute = {
  name: 'От моря к музею',
  district: true,
  finish: 'У входа в музей ✓',
  points: [start, cross, fork, bend, [168.8, 43.36], world(0, 11.9), world(0, 5.25)],
}
export const highView = { x: axis(165.8) - 0.76, z: 165.8, y: site.eye, yaw: 2.965, pitch: 0.012, fov: 66 }
export const highOrbit = { target: [-19, -8.7, 168], angle: -0.344, elevation: 0.38, distance: 119 }
export const highRoute = {
  name: 'По Высокому берегу',
  district: true,
  finish: 'Высокий берег ✓',
  points: [45, 50.88, 61.95, 96.4, 119.31, 132.01, 160.21, 165.39, 186.54, 264.37, southLimit - 3].map(
    (z) => [axis(z), z],
  ),
}
export const northLimit = mapped ? -148 : -108
export const northWalk = [
  [-16.27, -33.5],
  [19.1, -33.61],
  [70.7, -33.83],
  [75.36, -33.95],
  [74.96, -79],
  [74.93, -122],
  [75.02, -128.35],
  [75.69, -131.6],
  [76.94, -134.92],
]
export const resortView = { x: -20.06, z: -121.15, y: site.eye, yaw: -2.315, pitch: 0.268, fov: 66 }
export const gateView = { x: 79.4, z: -138.54, y: site.eye, yaw: 1.962, pitch: 0.173, fov: 69 }
export const northRoute = {
  name: 'К проходной санатория',
  district: true,
  points: northWalk,
  finish: 'У проходной ✓',
}
export const resortSeats = [
  [-12.87, -124.64],
  [-12.56, -96],
  [-12.55, -82.95],
]
export const parkLights = [
  [-12.66, -120.55],
  [-12.48, -102.72],
  [-12.36, -87.5],
  [73.46, -143.62],

  [4, 45.1],
  [26, 44.38],
  [48, 43.52],
  [70, 42.65],
  [96, 43.1],
  [118, 44.14],
  [140, 44.85],
  [163, 45.45],
  [175.9, 37],
  [175.9, 18],
  [137, 10.64],
  [113, 17],
]
export { nearest } from './polyline.js'
export const inTown = (x, z) =>
  (mapped && x > -12 && z < -27) ||
  (mapped && x > -6.7 && x < 180 && z > 10 && z < 46 && (x > 0 || Math.abs(z - 43.34) < 1.6))
export const visitors = [
  [163.41, 22.72],
  [163.8, 24.22],
]
export const arrived = (q) => q.remaining < 2.1 && q.dist < 3
export function districtHint({ x, z, yaw }, route) {
  const q = nearest(x, z, route.points)
  if (arrived(q)) return route.finish
  let i = q.i
  const path = route.points
  if (i < path.length - 1 && Math.hypot(path[i][0] - q.u, path[i][1] - q.v) < 1.9) i++
  const [tx, tz] = path[i],
    dir = Math.atan2(x - tx, z - tz) - yaw
  const arrow = Math.cos(dir) < -0.7 ? '↓' : Math.sin(dir) > 0.43 ? '←' : Math.sin(dir) < -0.43 ? '→' : '↑'
  if (q.dist > 4) return 'Вернитесь на маршрут · ' + Math.round(q.dist) + ' м'
  const label = route.label
    ? route.label(q)
    : route === historyRoute
      ? q.at < 14
        ? 'К Горгиппии'
        : q.remaining > 88
          ? 'Вдоль ограды'
          : 'К Русским воротам'
      : route === centralRoute
        ? centralLabel(x)
        : route === portRoute
          ? portLabel(x, z)
          : route === highRoute
            ? z < 57
              ? 'К парусу'
              : z < 164
                ? 'К изгибу берега'
                : 'Вдоль моря'
            : route === northRoute
              ? x < 72
                ? 'По Крепостной'
                : z > -125
                  ? 'По Лечебной'
                  : 'К проходной'
              : x < 74
                ? 'По Протапова'
                : x < 86
                  ? 'Переход'
                  : x < 165
                    ? 'К скверу'
                    : 'К крыльцу'
  const meters = route.cycle ? q.remaining : q.remaining + q.dist
  return arrow + ' ' + label + ' · ' + Math.round(meters) + '\u00a0м'
}
export function floor(x, z) {
  if (inPort(x, z)) return grade(x) + deckHeight(x, z)
  if (!mapped || x < 156) return 0
  const [u, v] = local(x, z)
  if (u >= -4 && u <= 4 && v < 4.4) return 1.28 * clamp((4.4 - v) / 2.56, 0, 1)
  if (u < -4 && v <= 1.84) return 1.28 * clamp((u + 13) / 9, 0, 1)
  return 0
}
// Project only onto connected pedestrian areas. Use a union of capsules for bends.
export function districtStep(x, z, coast) {
  if (!mapped || z > 47) return coast
  let best = coast,
    d = Math.hypot(x - coast[0], z - coast[1])
  function include(a, b) {
    const len = Math.hypot(x - a, z - b)
    if (len < d) {
      best = [a, b]
      d = len
    }
  }
  if (z < 9) {
    if (x > 1100 && z < 0) {
      for (const [path, radius] of paths) {
        const q = nearest(x, z, path),
          s = Math.min(1, radius / Math.max(0.0001, q.dist))
        include(q.u + (x - q.u) * s, q.v + (z - q.v) * s)
      }
      if (z >= -142) return best
    }
    if (z < -142) {
      const q = nearest(x, z, route),
        factor = Math.min(1, radius(q.u) / Math.max(0.001, q.dist))
      include(q.u + (x - q.u) * factor, q.v + (z - q.v) * factor)
      if (x > 997) {
        const r = nearest(x, z, trail),
          scale = Math.min(1, width(r.u) / Math.max(0.001, r.dist))
        include(r.u + (x - r.u) * scale, r.v + (z - r.v) * scale)
      }
      if (z < -151 || x > 1000) return best
    }
    if (z < -27) {
      const q = nearest(x, z, northWalk)
      const width = q.i < 4 ? 0.53 : 0.63
      const r = Math.max(0, 1 - width / Math.max(0.001, q.dist))
      include(x + (q.u - x) * r, z + (q.v - z) * r)
      if (z < -120) {
        const Z = clamp(z, -138.8, -130.6)
        include(clamp(x, 75.44, 75.72 + (-130.6 - Z) * 0.395 + Math.max(0, -135.2 - Z) * 0.19), Z)
      }
      for (const [a, b] of resortSeats) {
        const dx = best[0] - a,
          dz = best[1] - b
        if (Math.abs(dx) < 0.715 && Math.abs(dz) < 1.36) {
          if (0.715 - Math.abs(dx) < 1.36 - Math.abs(dz)) best[0] = a + (dx < 0 ? -0.715 : 0.715)
          else best[1] = b + (dz < 0 ? -1.36 : 1.36)
        }
      }
      if (best[1] < -128 && best[0] > 74) {
        const Z = best[1]
        best[0] = Math.min(best[0], 75.72 + Math.max(0, -130.6 - Z) * 0.395 + Math.max(0, -135.2 - Z) * 0.19)
      }
      if (z < -68) include(clamp(x, -16.9, -12.06), clamp(z, -128, -76))
      for (const [a, b] of parkLights.slice(0, 4)) {
        const dx = best[0] - a,
          dz = best[1] - b,
          L = Math.hypot(dx, dz)
        if (L < 0.46 && L > 0.0001) best = [a + (0.46 * dx) / L, b + (0.46 * dz) / L]
      }
    }
    return best
  }
  for (const path of [sidewalk, alley]) {
    const q = nearest(x, z, path),
      r = Math.max(0, 1 - 1.11 / Math.max(0.001, q.dist))
    include(x + (q.u - x) * r, z + (q.v - z) * r)
  }
  if (x > 154) {
    const [u, v] = local(x, z)
    const area = (l, r, m, n) => include(...world(clamp(u, l, r), clamp(v, m, n)))
    area(-16.5, 14.4, 4.4, 18.1)
    area(-3.62, 3.62, 0.67, 4.5)
    area(-13.65, -3.3, 0.67, 1.53)
    area(-16.5, -13, 0.67, 5)
    area(-16.5, -4.55, 2.24, 5)
    area(5, 14.4, 0.75, 5)
  }
  if (x > 159 && x < 176) {
    for (const [a, b, r] of [
      [162.3, 20, 1.88],
      [163.7, 35, 1.88],
      [170.7, 17, 1.57],
      [177, 36, 1.8],
      [177.3, 23, 1.8],
      ...visitors.map(([x, z]) => [x, z, 0.64]),
    ]) {
      const dx = best[0] - a,
        dz = best[1] - b,
        len = Math.hypot(dx, dz)
      if (len < r && len > 0.0001) best = [a + (dx * r) / len, b + (dz * r) / len]
    }
  }
  return best
}
