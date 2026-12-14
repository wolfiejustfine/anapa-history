import { route, sea, rim } from './harbor-data.js'
import { mapped } from './geography.js'
import { site, clamp, mix } from './site.js'
export { route, sea, rim }
export const portRoute = {
  name: 'От маяка к порту',
  points: route,
  district: true,
  finish: 'У входа в порт ✓',
}
export const quayY = -20.2
// A continuous longitudinal grade with the mapped stair flight between the two terraced levels.
export function grade(x) {
  if (x > 1048)
    return (
      quayY +
      5.9 * clamp((x - 1048) / 103, 0, 1) -
      2.5 * clamp((x - 1324.44) / 10.09, 0, 1) -
      3.4 * clamp((x - 1397.91) / 17.5, 0, 1)
    )
  return (
    -12 * clamp((x - 532) / 334.18, 0, 1) -
    3.6 * clamp((x - 866.18) / 10.83, 0, 1) -
    4.6 * clamp((x - 877.01) / 57.99, 0, 1)
  )
}
export const inPort = (x, z) => mapped && ((z < -147 && (z < -200 || x < -12)) || (x > 1000 && z < 0))
export const gate = { x: 1029.8, z: -560.75, y: quayY + site.eye, yaw: -0.59, pitch: 0.072, fov: 66 }
export const bay = { x: 412.43, z: -550.26, y: site.eye, yaw: 1.58, pitch: -0.193, fov: 63 }
export const portOrbit = {
  target: [1038, -17, -705],
  angle: 2.26,
  elevation: 0.405,
  distance: 183,
  fov: 32,
}
export const bayOrbit = { target: [287, -7, -526], angle: -2.23, elevation: 0.484, distance: 246, fov: 34 }
export const lengths = [0]
for (let i = 1; i < route.length; i++)
  lengths.push(lengths[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]))
export const tripLength = lengths.at(-1)
export function atDistance(d, side = 0) {
  d = clamp(d, 0, tripLength)
  let i = 1
  while (lengths[i] < d && i < route.length - 1) i++
  const [a, b] = route[i - 1],
    [u, v] = route[i],
    l = lengths[i] - lengths[i - 1],
    t = (d - lengths[i - 1]) / l
  return {
    x: mix(a, u, t) - ((v - b) * side) / l,
    z: mix(b, v, t) + ((u - a) * side) / l,
    yaw: Math.atan2(a - u, b - v),
  }
}
export const radius = (x) => (x > 859 && x < 900 ? 1.18 : x > 941 ? 1.86 : 2.43)
export const heading = (x, z, q) => {
  const a = atDistance(q.at + 6)
  return q.remaining < 6 ? gate.yaw : Math.atan2(x - a.x, z - a.z)
}
export function portLabel(x, z) {
  if (x > 1005) return 'К воротам'
  if (x > 942) return 'К улице Ленина'
  if (x > 857) return 'К спуску'
  if (x > 506) return 'Над причалами'
  if (z < -451) return 'Вдоль бухты'
  return z < -135 ? 'К Малой бухте' : 'Мимо санатория'
}
