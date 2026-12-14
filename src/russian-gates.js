import { T, pi, iron, cream, texture } from './kit.js'
import { pick, rand } from './site.js'
import { ramparts } from './antique-data.js'
import { cx, cz, ground, facing } from './antique-path.js'

// The west elevation has two forward cheeks and a recessed, barred opening.
function limestone() {
  const map = texture(512, (g, n) => {
    g.fillStyle = '#efe6d3'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 19000; i++) {
      g.fillStyle = i % 3 ? '#8263442a' : '#ffffffae'
      g.fillRect(rand(0, n), rand(0, n), rand(0.4, 4.6), rand(0.6, 3))
    }
  })
  return new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.21, shininess: 2 })
}
function vault(b, mat) {
  const R = 2.43,
    h = 2.54
  const shape = new T.Shape()
  shape.moveTo(-2.95, 0)
  shape.lineTo(-R, 0)
  shape.lineTo(-R, h)
  shape.absarc(0, h, R, pi, 0, true)
  shape.lineTo(R, 0)
  shape.lineTo(2.95, 0)
  shape.lineTo(2.95, 9.24)
  shape.lineTo(-2.95, 9.24)
  shape.closePath()
  const core = new T.ExtrudeGeometry(shape, { depth: 11.52, curveSegments: 26, bevelEnabled: false })
  b.add(core, '#d8bc94', 0, 0, -5.76, 1, 1, 1, 0, mat)
  for (const side of [-1, 1]) {
    b.box('#b79b7d', side * 4.68, 4.62, 0, 3.55, 9.24, 12.83)
    b.local(0, 0, 0, side === 1 ? 0 : pi, () => {
      const tones = ['#eee3c9', '#ecdfc8', '#e4cfb3', '#ddc8aa', '#eee0c6']
      const dark = ['#bda489', '#a4805d', '#cda77a', '#e3c18d', '#a98b69']
      for (let j = 0; j < 24; j++) {
        const y = (j + 0.5) * 0.385
        function blocks(start, len, z) {
          const n = Math.max(1, Math.round(len / rand(0.81, 1.34)))
          let at = start
          for (let i = 0; i < n; i++) {
            const end = start + (len * (i + 1)) / n + (i === n - 1 ? 0 : rand(-0.19, 0.19))
            b.box(
              pick(j < 8 ? dark : tones),
              (at + end) / 2,
              y,
              z,
              end - at - 0.017,
              0.369,
              rand(0.089, 0.154),
              0,
              mat,
            )
            at = end
          }
        }
        for (const k of [-1, 1]) {
          let x = k * 4.685 - 1.752
          if (j === 9 || j === 10 || j === 11) {
            blocks(x, 1.425, 6.435)
            blocks(x + 2.079, 1.425, 6.435)
          } else blocks(x, 3.504, 6.435)
        }
        if (y > 5.65) blocks(-2.9, 5.8, 5.79)
        else if (y < h)
          for (const k of [-1, 1]) b.box(pick(dark), 2.68 * k, y, 5.81, 0.465, 0.372, 0.16, 0, mat)
      }
      for (const k of [-1, 1]) {
        b.box('#5e422c', 4.685 * k, 3.965, 6.422, 0.643, 0.94, 0.045)
        b.cyl('#5e422c', 4.685 * k, 4.34, 6.421, 0.324, 0.049, 0.324, 20, [pi / 2, 0, 0])
        b.box('#e2c59a', 4.685 * k, 3.446, 6.49, 0.78, 0.073, 0.19)
      }
      for (let j = 0; j < 23; j++) {
        const t = (pi * (j + 0.5)) / 23,
          r = j === 11 ? 2.798 : 2.735
        b.box(
          pick(tones),
          r * Math.cos(t),
          h + r * Math.sin(t),
          5.87,
          j === 11 ? 0.763 : 0.619,
          0.358,
          0.271,
          [0, 0, t],
          mat,
        )
      }
      // Intersect diagonal grating bars analytically with the semicircle and the jambs.
      for (const k of [-1, 1])
        for (let o = -2.4; o < 7.42; o += 0.246) {
          const inside = (x) => {
            const y = k * x + o
            return y >= 0 && y < h + Math.sqrt(Math.max(0, R * R - x * x))
          }
          let lo = -R,
            hi = R
          while (lo < hi && !inside(lo)) lo += 0.032
          while (hi > lo && !inside(hi)) hi -= 0.032
          if (hi > lo) b.rod('#616469', [lo, k * lo + o, 5.62], [hi, k * hi + o, 5.62], 0.016)
        }
      for (let x of [-2.4, -0.79, 0, 0.79, 2.4]) {
        const H = h + Math.sqrt(R * R - x * x)
        b.box('#434550', x, H / 2, 5.67, 0.096, H, 0.126)
      }
      for (let y of [0.15, h]) b.box('#454353', 0, y, 5.67, 4.82, 0.114, 0.131)
      b.box('#f5eee0', 5.49, 2.4, 6.54, 0.82, 0.6, 0.092)
      for (let i = -2; i <= 2; i++)
        b.box('#987759', 5.49, 2.4 + 0.074 * i, 6.59, 0.48 - 0.044 * Math.abs(i), 0.023, 0.014)
      for (let j = 0; j < 24; j++) {
        const n = 10 + (j % 3)
        for (let i = 0; i < n; i++)
          b.box(
            pick(j < 8 ? dark : tones),
            6.448,
            (j + 0.5) * 0.385,
            ((i + 0.5) * 12.84) / n - 6.42,
            0.09,
            0.37,
            12.84 / n - 0.023,
            0,
            mat,
          )
      }
    })
  }
  b.box('#54372b', 0, 9.27, 0, 14.82, 0.25, 14.82)
  for (let j = 0; j < 4; j++)
    b.local(0, 9.39, 0, (j * pi) / 2, () => {
      for (let k = -6; k <= 6; k++) b.box('#7e482c', k, -0.29, 6.875, 0.155, 0.249, 1.12)
      for (let r = 0; r < 23; r++) {
        const a = 7.6 * (1 - r / 23)
        b.box(
          r % 2 ? '#b74629' : '#c4542f',
          0,
          (r + 0.5) * 0.052,
          a - 0.166,
          a * 2,
          0.104,
          0.397,
          [0.157, 0, 0],
        )
      }
      for (let i = -31; i <= 31; i++)
        b.rod(
          '#dd6d3c',
          [i * 0.243, 0.079, 7.6],
          [i * 0.243, 1.268 - Math.abs(i) * 0.038, Math.abs(i) * 0.243],
          0.031,
          0.031,
        )
      b.rod('#f28a50', [7.6, 0.062, 7.6], [0, 1.28, 0], 0.102)
    })
}
export function russianGates(b) {
  const shape = new T.Shape(ramparts.map(([x, z]) => new T.Vector2(x, -z)))
  const plinth = new T.ExtrudeGeometry(shape, { depth: 0.38, bevelEnabled: false }).rotateX(-pi / 2)
  plinth.userData.osm = '170958814'
  plinth.userData.plan = ramparts
  b.add(plinth, cream, 0, ground - 0.29, 0, 1, 1, 1)
  b.local(cx, ground + 0.066, cz, facing, () => {
    b.ao(0, 0, 23, 21, 0.008)
    vault(b, limestone())
  })
}
