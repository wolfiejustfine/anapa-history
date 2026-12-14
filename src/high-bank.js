import { T, pi, s, c, cream, gold, iron, gloss } from './kit.js'
import { tuft, reed, bloom, velvet, sprig } from './botany.js'
import { globe } from './lights.js'
import { boundary } from './geography.js'
import { seeded, rand, pick, rail, cliff, sails } from './site.js'

// A pair of slightly belled sails, with a folded edge and a hollow under the boom.
function canvas(side) {
  const p = [],
    idx = []
  for (let i = 0; i <= 10; i++) {
    const h = i / 10
    for (let j = 0; j <= 6; j++) {
      const u = j / 6,
        z = side * (0.061 + u * (1 - h) * (0.69 + 0.085 * s(pi * h)) + 0.015 * u)
      p.push(0.11 * s(pi * u) * (1 - h), 3.91 + 0.26 * u * (1 - h) + h * (side > 0 ? 1.67 : 1.04), z)
      const a = p.length / 3 - 1
      if (i && j) idx.push(a - 8, a - 7, a, a - 8, a, a - 1)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
function masts(b) {
  const left = canvas(-1),
    right = canvas(1),
    silk = new T.MeshPhongMaterial({ side: T.DoubleSide, shininess: 27 })
  for (const [x, z] of sails) {
    b.local(x, 0, z, 0.42 + Math.atan((rail(z + 1) - rail(z - 1)) * 0.5), () => {
      b.cyl(iron, 0, 1.98, 0, 0.066, 3.98, 0.044, 12, 0, gloss)
      b.cyl('#374551', 0, 0.47, 0, 0.145, 0.94, 0.096, 10)
      for (let y of [0.15, 0.91, 1.08, 3.14, 3.76]) b.cyl(gold, 0, y, 0, y > 1 ? 0.091 : 0.151, 0.055)
      b.cyl(iron, 0, 4.78, 0, 0.041, 1.92, 0.025)
      b.ball(gold, 0, 5.78, 0, 0.065)
      for (let j of [-1, 1]) {
        b.add(j > 0 ? right : left, j > 0 ? '#fff5cd' : '#edb64b', 0, 0, 0, 1, 1, 1, 0, silk)
        b.rod(gold, [0, 3.88, 0], [0, 4.17, j * 0.79], 0.023)
        b.rod(iron, [0, 4.17, j * 0.762], [0, j > 0 ? 5.59 : 4.96, j * 0.063], 0.014)
        b.rod(iron, [0, 3.18, 0], [0, 3.47, j * 0.54], 0.057)
        b.rod(gold, [0, 3.46, j * 0.53], [0, 3.52, j * 0.61], 0.064)
        b.ball(cream, 0, 3.55, j * 0.385, 0.105, 0.094, 0.291, [j * -0.28, 0, 0], globe)
      }
    })
  }
}
function enclosure(b) {
  const inset = '#a1aeb5',
    rim = '#eee3ce',
    panel = '#bbc7c8'
  const wall = (x, z, X, Z) => {
    const count = Math.ceil(
        Math.hypot(X - x, Z - z) / (Math.abs(X - x) > Math.abs(Z - z) * 0.23 && Z > 62 ? 1.15 : 2.58),
      ),
      d = Math.hypot(X - x, Z - z) / count
    for (let j = 0; j < count; j++) {
      const t = j / count
      b.local(x + (X - x) * t, 0, z + (Z - z) * t, Math.atan2(X - x, Z - z), () => {
        b.box('#b49b84', 0, 0.105, d / 2, 0.27, 0.39, d + 0.012)
        b.box(panel, 0, 1.06, d / 2, 0.136, 1.54, d)
        b.box(rim, 0, 1.14, 0, 0.235, 2.4, 0.221)
        b.box(rim, 0, 2.23, d / 2, 0.188, 0.161, d)
        b.box(rim, 0, 1.8, d / 2, 0.181, 0.074, d)
        b.box('#ada590', 0, 2.334, 0, 0.269, 0.094, 0.254)
        for (let i = 1; i < 8; i++) b.box(panel, 0, 1.986, (d * i) / 8, 0.145, 0.35, 0.103)
        for (let h of [0.48, 0.79, 1.1, 1.41, 1.72]) b.box(inset, -0.071, h, d / 2, 0.013, 0.019, d)
      })
    }
  }
  const corners = [60.17, 131.37, 159.5, 180.93, 234.02, 263.68, 280.75, 300.83, 327.92, 372.45]
  for (let j = 1; j < corners.length; j++) {
    const a = corners[j - 1],
      d = corners[j]
    wall(boundary(a), a, boundary(d), d)
  }
  wall(boundary(60.17), 60.17, 22, 59.42)
}
// A small turquoise seahorse on the inland side of the junction at Protapova.
function marker(b) {
  b.local(-6.07, 0, 51.9, 0.35, () => {
    const blue = '#1289a2'
    b.box('#505967', 0, 0.12, 0, 0.61, 0.24, 0.46)
    b.box(cream, 0, 0.28, 0, 0.49, 0.09, 0.38)
    b.cyl(gold, 0, 0.51, 0, 0.026, 0.55)
    b.curve(
      blue,
      [
        [0.07, 0.59, 0],
        [0.16, 0.52, 0],
        [0.11, 0.42, 0],
        [-0.05, 0.44, 0],
        [-0.1, 0.61, 0],
        [0.076, 0.91, 0],
        [0.03, 1.17, 0],
        [-0.068, 1.29, 0],
      ],
      0.057,
    )
    b.ball(blue, 0, 0.923, 0, 0.144, 0.222, 0.076)
    b.ball(blue, -0.073, 1.265, 0, 0.138, 0.113, 0.083)
    b.rod(blue, [-0.12, 1.26, 0], [-0.29, 1.186, 0], 0.064, 0.041)
    for (let i = 0; i < 7; i++)
      b.rod(gold, [0.086, 0.81 + 0.071 * i, 0], [0.205 - 0.003 * i, 0.876 + 0.07 * i, 0], 0.043, 0.005)
    for (let j of [-1, 1]) b.ball(cream, -0.108, 1.295, j * 0.079, 0.023)
  })
}
function shorePlants(b) {
  for (let i = 0; i < 78; i++) {
    const z = rand(109, 308),
      span = rail(z) - cliff(z)
    if (span < 1.6) continue
    const x = cliff(z) + 0.55 + (span - 1.1) * rand()
    const tint = pick(['#63972c', '#819229', '#afa134'])
    for (let k = 0; k < 8; k++) {
      const a = k * 2.39,
        h = rand(0.24, 0.57),
        u = x + 0.26 * c(a),
        v = z + 0.46 * s(a)
      b.rock(tint, u, h * 0.34, v, 0.27, h * 0.67, 0.38, a, true)
      b.add(sprig, tint, u, h * 0.41, v, 0.29, h * 0.74, 0.43, a, velvet)
      if (i % 3 === 0)
        b.add(bloom, k % 3 ? '#ffc027' : '#fff4d1', u, h * 1.12, v, 0.13, 0.12, 0.145, a, velvet)
    }
  }
  for (let i = 0; i < 4110; i++) {
    const z = rand(99, 340),
      width = rail(z) - cliff(z) - 0.39
    const x = cliff(z) + width * (i % 2 ? rand() ** 1.8 : 1 - rand() ** 2)
    const size = rand(0.14, 0.46)
    b.add(
      tuft,
      pick(['#97aa32', '#cebd44', '#a99735', '#9aa340']),
      x,
      -0.078,
      z,
      size,
      size * rand(0.55, 1.4),
      size,
      rand(0, 6),
      reed,
    )
    if (i % 6 === 0) {
      b.add(sprig, '#738e28', x, 0.04, z, 0.18, 0.21, 0.23, rand(0, 6), velvet)
      for (let k = 0; k < 4; k++)
        b.add(
          bloom,
          k % 2 ? '#ffcd42' : '#fff4cd',
          x + 0.134 * s(k * 2),
          rand(0.18, 0.28),
          z + 0.115 * c(k * 2),
          0.068,
          0.072,
          0.062,
          rand(0, 6),
          velvet,
        )
    }
  }
}
export function highBank(b) {
  masts(b)
  enclosure(b)
  marker(b)
  seeded(457, () => shorePlants(b))
}
