import { iron, pi } from './kit.js'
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
