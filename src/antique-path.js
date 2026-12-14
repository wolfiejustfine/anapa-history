import { clamp, site } from './site.js'
import { ramparts, junction } from './antique-data.js'

// Local U follows the passage from Pushkina into the park, V runs across it.
const [a, b, , d] = ramparts
export const cx = (a[0] + d[0]) / 2,
  cz = (a[1] + d[1]) / 2
export const turn = Math.atan2(a[1] - b[1], b[0] - a[0])
const c = Math.cos(turn),
  s = Math.sin(turn)
export const ground = -14.3
export const worldSite = (u, v) => [cx + u * c + v * s, cz - u * s + v * c]
export const siteUV = (x, z) => [(x - cx) * c - (z - cz) * s, (x - cx) * s + (z - cz) * c]
export const historicZone = (x, z) => x > 1180 && x < 1340 && z > -253 && z < -96
export const points = [
  ...[
    [-90, -98.6],
    [-90, -90],
    [-87, -87],
    [-68, -87],
    [-35, -87.5],
    [-25, -88],
    [-18, -83],
    [-15, -75],
    [-14, -39],
    [-14, -14],
    [-14, -10.8],
    [-17, -5.2],
    [-17.85, -0.42],
  ].map((p) => worldSite(...p)),
  junction,
]
export const courtyard = [
  [-90, -90],
  [-90, -68],
  [-91, -51],
  [-94, -46.9],
  [-99.5, -46.9],
].map((p) => worldSite(...p))
export const historyRoute = {
  name: 'Горгиппия и Русские ворота',
  district: true,
  points,
  finish: 'У Русских ворот ✓',
}
export const paths = [
  [points, 1.64],
  [courtyard, 1.12],
]
export const lengths = [0]
for (let i = 1; i < points.length; i++)
  lengths.push(
    lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
  )
export function nextStep(d) {
  d = clamp(d, 0, lengths.at(-1))
  let i = 1
  while (lengths[i] < d) i++
  const t = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1])
  const [x, z] = points[i - 1],
    [u, v] = points[i]
  return { x: x + (u - x) * t, z: z + (v - z) * t }
}
export const facing = turn - Math.PI / 2
function look(u, v, yaw, pitch, fov) {
  const [x, z] = worldSite(u, v)
  return { x, z, y: ground + site.eye, yaw, pitch, fov }
}
export const portal = look(-90, -89.8, turn - Math.PI, 0.099, 61)
export const ruins = look(-99.34, -46.17, turn - Math.PI - 0.69, -0.19, 60)
export const arch = look(-14, -10.8, facing - 0.68, 0.287, 73)
export const gateFront = look(-17.85, -0.42, facing - 0.024, 0.233, 62)
const from = (u, v, Y, distance, angle, elevation, fov) => {
  const [x, z] = worldSite(u, v)
  return { target: [x, ground + Y, z], distance, angle, elevation, fov }
}
export const digOrbit = from(-93, -38, 1.3, 130, turn + 0.32, 0.729, 39)
export const fortOrbit = from(-2, -1, 3.8, 42, facing + 0.345, 0.652, 36)
export const isFort = (x, z) => historicZone(x, z) && z > -167
