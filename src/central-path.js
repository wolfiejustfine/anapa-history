import { trail } from './central-data.js'
import { clamp, mix, site } from './site.js'
import { grade } from './port-path.js'
export { trail }
export const centralRoute = {
  name: 'От порта к Анапке',
  points: trail,
  district: true,
  finish: 'У моста через Анапку ✓',
}
export const spans = [0]
for (let i = 1; i < trail.length; i++) {
  const [a, d] = trail[i - 1],
    [u, v] = trail[i]
  spans.push(spans[i - 1] + Math.hypot(u - a, v - d))
}
export const length = spans.at(-1)
export function along(d, offset = 0) {
  d = clamp(d, 0, length)
  let i = 1
  while (spans[i] < d && i < trail.length - 1) i++
  const [a, b] = trail[i - 1],
    [u, v] = trail[i],
    L = spans[i] - spans[i - 1],
    t = (d - spans[i - 1]) / L
  return {
    x: mix(a, u, t) - ((v - b) * offset) / L,
    z: mix(b, v, t) + ((u - a) * offset) / L,
    yaw: Math.atan2(a - u, b - v),
  }
}
export const width = (x) =>
  x < 1048
    ? 1.86
    : x < 1304
      ? 3.12
      : x < 1325
        ? 1.88
        : x < 1490
          ? 2.54
          : x < 1588
            ? 1.81
            : x < 1837
              ? 1.23
              : x > 2330
                ? 1.73
                : 2.79
export function centralLabel(x) {
  return x < 1048
    ? 'От порта'
    : x < 1288
      ? 'К алым парусам'
      : x < 1415
        ? 'По лестнице'
        : x < 1838
          ? 'Вдоль аквапарка'
          : x < 2120
            ? 'К пирсу'
            : 'К мосту'
}
export const ship = { x: 1293.27, z: -264.46, angle: -0.554 }
export const hotelOrbit = {
  target: [1095, -10, -418],
  angle: 2.26,
  elevation: 0.427,
  distance: 177,
  fov: 32,
}
export const hotelView = pose(1090, -437, -3.32, 0.216, 69)
export const centerOrbit = {
  target: [1293, -11.87, -264],
  distance: 47,
  elevation: 0.397,
  angle: -1.158,
  fov: 33,
}
export const beachOrbit = {
  target: [2124, -20, -504],
  distance: 201,
  elevation: 0.514,
  angle: -0.67,
  fov: 34,
}
function pose(x, z, yaw, pitch = 0.02, fov = 62) {
  return { x, z, y: grade(x) + site.eye, yaw, pitch, fov }
}
export const sailsView = pose(1282.31, -259.24, -1.15, 0.152, 64)
export const beachView = pose(2134, -443.36, -0.662, -0.062, 66)
export const riverView = pose(2398.7, -639.3, -0.74, -0.023, 65)
export const isCentral = (x, z) => (x > 1037 && z > -529) || x > 1140
