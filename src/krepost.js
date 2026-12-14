import { blocks } from './geography.js'

// Derived from OSM way 223519320. The subdivisions and roof levels are visual estimates.
// Use the actual bend in the courtyard wall, rather than a second footprint.
export const hotelId = '223519320'
const p = blocks.find((b) => b.id === hotelId).p
const t = (p[3][1] - p[5][1]) / (p[6][1] - p[5][1])
const joint = [p[5][0] + t * (p[6][0] - p[5][0]), p[3][1]]
export const frontBlock = [...p.slice(0, 4), joint, ...p.slice(6)]
export const sideBlock = [p[3], p[4], p[5], joint]
export const frontHeight = 16.1,
  sideHeight = 12.88
export const entrance = [43, -37.26]
export const veranda = [
  [20.3, -36.95],
  [44.9, -37.28],
  [44.9, -34.64],
  [20.3, -34.35],
]
export const hotelStop = { x: 75.58, z: -25.26, yaw: 0.775, pitch: 0.421, fov: 74 }
export const hotelOrbit = { target: [49, 8, -43], distance: 64, angle: 0.864, elevation: 0.29, fov: 42 }
