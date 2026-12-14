import { bridge, pier, coast, trail } from './central-data.js'
import { mapped, lines } from './geography.js'
import { nearest } from './polyline.js'
import { clamp, site } from './site.js'
import { quayY } from './port-path.js'
import { hotelStop } from './krepost.js'

// Offset the mapped carriageway to the western pavement. The two end points
// overlap the Krepostnaya and museum walks. No new crossing of live traffic.
const [, , corner] = lines[38627134]
// Paving beside the rounded corner, connected to the western pavement.
export const forecourt = [
  [73.54, -47.6],
  [73.73, -36.16],
  [75.36, -33.95],
]
export const pavement = [
  [75.36, -33.95],
  [corner[0] - 4.08, corner[1]],
  [77.19, 40.13],
]
const [first, second] = pier,
  [last, previous] = bridge.slice().reverse()
function inset([x, z], [a, b], length) {
  const t = length / Math.hypot(a - x, b - z)
  return [x + t * (a - x), z + t * (b - z)]
}
export const decks = [
  [[inset(first, second, 1.93), ...pier.slice(1), [2121.27, -556.7]], 1.26, 0.22],
  [[bridge[0], inset(last, previous, 1.96)], 1.32, 0.17],
]
// Use the same beach boundary for walking, highlight, and mini-map. Stop
// short of the sloped wet edge. The pier overlaps the sand by its threshold.
export const sand = [
  ...coast.slice(5, 10).map(([x, z]) => [x, z + 2.35]),
  [2281, -707],
  [2296, -535],
  ...trail.slice(34, 38).reverse(),
]
// A modelled timber access mat, not a surveyed feature.
export const beachAccess = [decks[0][0].at(-1), [2155, -454.46]]
const boundary = [...sand, sand[0]]
export const shade = []
export function deckHeight(x, z) {
  if (x < 1916 || z > -448) return 0
  for (const [path, w, h] of decks) {
    const q = nearest(x, z, path)
    if (q.dist < w + 0.7) return h * clamp((w + 0.7 - q.dist) / 0.72, 0, 1)
  }
  if (x > 2119 && x < 2157) return 0.058 * clamp((1.58 - nearest(x, z, beachAccess).dist) / 0.5, 0, 1)
  return 0
}
export function beachSide(x, z) {
  return mapped && x > 1916 && z < -366
}
export function exploreStep(x, z, base) {
  if (!mapped) return base
  let distance = Math.hypot(x - base[0], z - base[1])
  if (distance < 1e-6) return base
  function include(q, w = 0) {
    if (q.dist - w >= distance) return
    const t = Math.min(1, w / Math.max(0.00001, q.dist))
    base = [q.u + (x - q.u) * t, q.v + (z - q.v) * t]
    distance = Math.max(0, q.dist - w)
  }
  if (x > 67 && x < 86 && z > -38 && z < 44) include(nearest(x, z, pavement), 0.56)
  if (x > 72 && x < 77 && z >= -49 && z < -32) {
    include(nearest(x, z, forecourt), z > -35 ? 0.53 : 0.77)
    if (z >= -47.6 && z <= -36.16)
      include({ u: clamp(x, 73.6, 75.32), v: z, dist: Math.abs(x - clamp(x, 73.6, 75.32)) })
  }
  if (!beachSide(x, z)) return base
  for (const [path, w] of decks) include(nearest(x, z, path), w)
  if (x > 2018 && x < 2302 && z > -712) {
    let inside = false
    for (let i = 1; i < boundary.length; i++) {
      const [a, b] = boundary[i - 1],
        [u, v] = boundary[i]
      if (b > z != v > z && x < a + ((u - a) * (z - b)) / (v - b)) inside = !inside
    }
    if (inside) base = [x, z]
    else include(nearest(x, z, boundary))
    // Sunbeds are too low to be in the camera collision grid.
    for (const [a, b] of shade) {
      const dx = base[0] - a,
        dz = base[1] - b
      if (Math.abs(dx) > 2 || Math.abs(dz) > 2) continue
      const d = Math.hypot(dx, dz)
      if (d < 1.97) base = d ? [a + (dx * 1.97) / d, b + (dz * 1.97) / d] : [a + 1.97, b]
    }
  }
  return base
}
export const places = {
  krepost: { ...hotelStop, y: site.eye },
  street: { x: 76.81, z: 26, y: site.eye, yaw: 0.027, pitch: 0.012, fov: 66 },
  pier: {
    x: 2060,
    z: pier[2][1] + ((2060 - pier[2][0]) * (pier[3][1] - pier[2][1])) / (pier[3][0] - pier[2][0]),
    y: quayY + site.eye + 0.22,
    yaw: -2.32,
    pitch: -0.072,
    fov: 65,
  },
  shore: {
    x: 2125,
    z: -543,
    y: quayY + site.eye + deckHeight(2125, -543),
    yaw: 0.73,
    pitch: -0.043,
    fov: 67,
  },
  bridge: { x: 2420.23, z: -663.4, y: quayY + site.eye + 0.17, yaw: 2.42, pitch: -0.066, fov: 67 },
}
