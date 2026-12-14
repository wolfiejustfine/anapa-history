import { mapped, alignment, rim, waterline, boundary, lechebnaya } from './geography.js'
export const site = {
  lat: 44.888006,
  lon: 37.299115,
  seed: 195508,
  sea: -8.5,
  miniature: { distance: 78, elevation: 0.374, angle: -0.573, target: [0, 3.4, 0], fov: 21.1 },
  promenade: { x: -1.85, z: 24, yaw: 0, pitch: 0.117, fov: 55 },
  eye: 1.65,
  tower: [0, 0],
  cottage: [8, 2],
  bench: [1.13, 16.5],
  cycle: [1.15, 18.82],
  lamp: [1.79, 18.58],
  beds: [[3.14, 18.1, 4.2]],
  lamps: [-91, -79, -67, -55, -43, -31, -19, -7, 5, 18.55, 29, 41, 53, 65, 77, 89],
  pines: [
    [0.72, -9, 8.8],
    [11, -4, 11.3],
    [3, -19, 7],
    [11.1, 13, 6.6],
    [13, 26, 10],
    [11.7, -35, 7],
  ],
  spires: [
    [3, -7, 7],
    [4, -8, 8.9],
    [13, 6, 7],
    [6, 11, 5],
    [2, -16, 7],
    [12, 17, 9],
    [7, 28, 6],
  ],
  boats: [
    [-78, -79, 1.32],
    [-4.1, -48, 0.78],
  ],
}
if (mapped) {
  site.sea = -22
  site.miniature = { distance: 114, elevation: 0.31, angle: -0.199, target: [-11.2, 4.25, 0], fov: 26.4 }
  site.promenade = { x: -12.58, z: 22.29, yaw: -0.354, pitch: 0.207, fov: 67.5 }
  for (const item of [site.bench, site.cycle, site.lamp, ...site.beds]) item[0] -= 9.6
  site.pines = [
    [-1.2, -6.5, 7.7],
    [3.5, 8, 8.6],
    [9, -19, 8],
    [-4, 25, 8],
    [6, 20, 7.7],
  ]
  site.spires = [
    [3, -6, 8.2],
    [12, 4, 8],
    [13, 7, 9],
    [4, 24, 7],
    [6, -20, 8],
  ]
  site.boats = [
    [-103, -96, 1.36],
    [-59.2, -48, 1.2],
  ]
}
export const towerExtension = mapped ? 21 - 14.06 : 0
export const spireHeight = 14.06 + towerExtension + 3.35 * (mapped ? 1.15 : 1)
export const clamp = (a, b, c) => Math.min(c, Math.max(a, b)),
  mix = (a, b, t) => a + (b - a) * t
export function axis(z) {
  if (mapped) return alignment(z)
  return (
    -1.05 -
    4.1 * Math.exp(-((z / 11) ** 2)) +
    0.5 * Math.sin(z * 0.08) +
    Math.max(-z - 24, 0) * 0.55 +
    Math.max(z - 35, 0) * 0.19 +
    2.7 * Math.sin(z * 0.116) * clamp((Math.abs(z) - 18) / 16, 0, 1)
  )
}
// The southern promenade narrows between the sea railing and the old cemetery.
export const southLimit = mapped ? 274 : 108
export const activityLimits = mapped ? [-181, 351] : [-120, 120]
const taper = (z) => (mapped ? clamp((z - 53) / 7, 0, 1) : 0)
export const rail = (z) => axis(z) - 3.36 + taper(z) * Math.min(0.25, boundary(z) - axis(z) - 1.81),
  cliff = (z) => (mapped ? rim(z) : rail(z) - 1.12 - 0.29 * Math.sin(z * 0.78) - 0.26 * Math.cos(z * 1.52)),
  garden = (z) =>
    mix(
      axis(z) + 3.36 + 1.3 * Math.exp(-(((z - 15) / 9) ** 2)),
      Math.min(boundary(z) - 0.32, axis(z) + 2.05),
      taper(z),
    ),
  road = (z) => (mapped ? lechebnaya(z) : 19 + Math.max(0, axis(z) + 1) + 2 * Math.sin(z * 0.09))
export const sails = mapped
  ? [57, 77, 97, 117, 137, 157, 177, 197, 217, 237, 257, 277, 297, 317, 337].map((z) => [rail(z) + 0.1, z])
  : []
export const shore = (z) => (mapped ? waterline(z) : cliff(z) - 3.5)
export const level = (z) => {
  if (mapped) return 0
  let d = Math.max(0, Math.abs(z) - 32)
  return 0.48 * Math.sin(d * 0.12) + 0.09 * clamp((d - 8) * 6, 0, 1) + 0.09 * clamp((d - 8.5) * 6, 0, 1)
}
// The southern bench is shared. Two friends occupy the bench north of the lighthouse.
export const rest = [garden(-22) - 0.79, -22]
let seed = site.seed
export function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return mix(a, b, seed / 4294967296)
}
export const pick = (a) => a[Math.floor(rand() * a.length)]

export function seeded(seedValue, build) {
  const previous = seed
  seed = seedValue
  try {
    return build()
  } finally {
    seed = previous
  }
}
