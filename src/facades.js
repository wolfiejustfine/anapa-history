import { pi, cream, iron, stone } from './kit.js'
import { windows } from './lights.js'
// Modelled in the wall's local frame. x follows the OSM edge and positive z faces out.
export function seasideHotel(b, L, H, edge) {
  const tile = '#f6dec0',
    rose = '#bf7c69',
    metal = '#8b8486'
  const bays = Math.max(1, Math.round(L / 3.5)),
    step = L / bays
  const corner = L < 5
  b.box(cream, 0, H + 0.05, 0.27, L + 0.45, 0.33, 1.96)
  b.box(metal, 0, H + 0.24, 1.18, L + 0.48, 0.16, 0.098)
  b.box(stone, 0, 0.26, 0.04, L, 0.54, 0.24)
  for (let f = 0; f < 5; f++) {
    const y = f * 3.4
    b.box('#b89888', 0, y + 0.04, 0.019, L, 0.052, 0.09)
    for (let i = 0; i < bays; i++) {
      const x = step * (i + 0.5) - L / 2
      const balcony = f > 0 && L > 5
      b.local(x, y, 0, 0, () => {
        const width = Math.min(step - 0.3, balcony ? 2.45 : 1.75)
        b.box(f > 3 ? rose : tile, 0, 1.7, 0.054, step - 0.02, 3.37, 0.136)
        b.box(cream, 0, 1.63, 0.151, width, 2.52, 0.136)
        b.box('#516a79', 0, 1.63, 0.225, width - 0.18, 2.35, 0.052, 0, windows)
        b.box(cream, 0.03, 1.63, 0.281, 0.076, 2.36, 0.1)
        b.box(cream, 0, 2.4, 0.285, width, 0.073, 0.06)
        if (balcony) {
          const k = (i + Math.floor(f / 2)) % 3 ? rose : tile
          b.box(cream, 0, 0.045, 0.81, step, 0.197, 1.66)
          b.box(k, 0, 0.527, 1.55, step - 0.03, 0.88, 0.155)
          b.box(k, -step * 0.5, 0.53, 0.9, 0.121, 0.88, 1.36)
          b.box('#5a4d48', 0, 1.22, 1.555, step, 0.062, 0.082)
          b.box('#ffebd4', 0, 0.958, 1.55, step, 0.065, 0.196)
          b.box(metal, 0, 1.062, 1.555, step, 0.035, 0.035)
          for (let j = 0; j < 4; j++) b.cyl(metal, step * (j / 4 - 0.5), 1.09, 1.55, 0.026, 0.29)
          if (f === 4 || i % 3 === 0) b.box(cream, -step * 0.5, 1.75, 1.52, 0.138, 3.4, 0.153)
          if (f === 3 && i % 5 === 1) {
            b.box(tile, 0, 1.96, 1.55, step - 0.025, 2.17, 0.162)
            b.cyl('#456377', 0, 1.98, 1.65, 0.628, 0.06, 0.628, 24, [pi / 2, 0, 0], windows)
            b.hoop(cream, 0, 1.98, 1.704, 0.64, 0.64, 0.077, 0, 24)
          }
        } else if (!f && i === Math.floor(bays / 2) && edge > -0.6 && L > 12) {
          b.box('#aa7657', 0, 3.01, 1.46, 4.76, 0.212, 3)
          for (const j of [-1, 1]) b.cyl(cream, j * 2.08, 1.48, 2.62, 0.12, 3)
          for (let j = 0; j < 3; j++)
            b.box(stone, 0, 0.072 + j * 0.134, 1.09, 4.79 - j * 0.22, 0.156, 2.9 - j * 0.42)
        }
      })
    }
  }
  if (corner) {
    for (let i = 0; i < 4; i++) b.cyl(metal, L * (i / 3 - 0.5), H + 0.79, 0.57, 0.047, 1.4)
    b.box(cream, 0, H + 0.46, 0.49, L + 1.6, 0.24, 1.89)
    for (let i = -1; i <= 1; i++) {
      b.cyl(iron, i * 0.78, H + 1.83, 0.56, 0.035, 1.34)
      b.box('#c53227', i * 0.78 + 0.23, H + 2.32, 0.56, 0.48, 0.295, 0.042)
    }
  }
}
export function coastalCanopy(b, L, H) {
  b.box('#f3e4c4', 0, H - 0.22, 0.14, L + 0.25, 0.285, 0.56)
  b.box('#b88762', 0, H - 0.44, 0.17, L + 0.22, 0.094, 0.36)
  const n = Math.floor(L / 3.1)
  for (let j = 0; j < n; j++) {
    const x = L * ((j + 0.5) / n - 0.5)
    for (let i = 0; i < 9; i++) {
      const tint = i % 2 ? '#ffebc5' : '#e78654',
        u = x + (i - 4) * 0.287
      b.box(tint, u, 2.82, 0.741, 0.29, 0.061, 1.43, [0.33, 0, 0])
      b.box(tint, u, 2.49, 1.39, 0.289, 0.207, 0.042)
      b.cyl(tint, u, 2.398, 1.39, 0.143, 0.044, 0.143, 10, [pi / 2, 0, 0])
    }
    for (const a of [-1, 1]) b.rod(iron, [x + 1.26 * a, 2.07, 0.15], [x + 1.26 * a, 2.58, 1.38], 0.023)
  }
}
