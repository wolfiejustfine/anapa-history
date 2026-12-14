import { T, c, s, pi, cream, gold, iron, gloss } from './kit.js'
import { mix } from './site.js'
import { ship } from './central-path.js'
import { grade } from './port-path.js'
const oak = '#662f23',
  dark = '#381d1c',
  rim = '#bb783e',
  brass = '#edb657',
  line = '#523431'
const silk = new T.MeshPhongMaterial({
  side: T.DoubleSide,
  shininess: 27,
  specular: 0x813334,
  emissive: 0x670006,
  emissiveIntensity: 0.42,
})
function patch(b, N, M, point, color, material) {
  const p = [],
    indices = []
  for (let j = 0; j <= M; j++)
    for (let i = 0; i <= N; i++) {
      const k = p.length / 3
      p.push(...point(i / N, j / M))
      if (i && j) indices.push(k - N - 2, k - N - 1, k, k - N - 2, k, k - 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  b.add(g, color, 0, 0, 0, 1, 1, 1, 0, material)
}
function trace(b, color, n, fn, r) {
  for (let j = 0; j < n; j++) b.rod(color, fn(j / n), fn((j + 1) / n), r, r, 6)
}
function mast(b, x, h, size) {
  b.cyl(dark, x, h * 0.5, 0, 0.098, h, 0.042, 12)
  for (let t of [0.22, 0.42, 0.67, 0.91, 0.98]) b.cyl(brass, x, h * t, 0, 0.092, 0.063)
  const lower = h * 0.281
  for (let j = 0; j < 3; j++) {
    const y = lower + j * h * 0.224,
      w = size * (1 - j * 0.144),
      a = h * 0.207
    const sheet = (u, v) => {
      const t = (u - 0.5) * w * (1 - 0.132 * v)
      return [
        x + 0.47 * t + 0.109 + 0.389 * s(v * pi) + 0.067 * c(u * 5.25) * s(v * pi),
        y + a * v - 0.098 * s(pi * u) + 0.021 * s(u * pi * 5),
        0.86 * t + 0.064 * s(v * pi),
      ]
    }
    for (let k = 0; k < 4; k++) {
      patch(b, 6, 13, (u, v) => sheet((u + k) / 4, v), k % 2 ? '#ee1834' : '#dc0829', silk)
      trace(b, '#9b1727', 9, (t) => sheet(k / 4, t), 0.009)
    }
    const A = sheet(0, 1),
      B = sheet(1, 1)
    b.rod(dark, [A[0] - 0.091, A[1], A[2] - 0.17], [B[0] + 0.091, B[1], B[2] + 0.17], 0.035)
    for (const side of [0, 1]) {
      trace(b, '#ffb05d', 12, (t) => sheet(side, t), 0.015)
      b.rod(line, sheet(side, 1), [x, h * 0.98, 0], 0.011)
    }
    trace(b, '#ff9861', 12, (t) => sheet(t, 0), 0.015)
  }
  for (let sign of [-1, 1]) {
    for (let d of [-0.47, 0.47]) b.rod(line, [x, h * 0.9, 0], [x + d, 1.56, sign * 0.91], 0.014)
    for (let j = 1; j <= 13; j++) {
      let t = j / 18
      b.rod(
        line,
        [x - 0.47 * (1 - t), mix(1.56, h * 0.9, t), sign * 0.91 * (1 - t)],
        [x + 0.47 * (1 - t), mix(1.56, h * 0.9, t), sign * 0.91 * (1 - t)],
        0.011,
      )
    }
  }
  b.cyl(brass, x, h + 0.048, 0, 0.068, 0.142)
  patch(
    b,
    14,
    4,
    (u, v) => [x - u * 0.92, h - 0.006 - 0.12 * u - v * 0.39 * (1 - 0.6 * u), 0.114 * s(8 * u)],
    '#ff1a27',
    silk,
  )
}
export function scarlet(b) {
  b.local(ship.x, grade(ship.x), ship.z, ship.angle, () => {
    b.box('#d4aa7f', 0, 0.055, 0, 11, 0.17, 4.24)
    b.box('#fff2d6', 0, 0.157, 0, 10.87, 0.074, 4.15)
    b.ao(0, 0, 12, 4, 0.199)
    const plank = new T.MeshPhongMaterial({ side: T.DoubleSide, shininess: 12 })
    const side = (u, v, sign) => {
      const x = -4.23 + 8.27 * u,
        w = (0.76 + 0.244 * v) * (0.81 + 0.265 * s(u * pi) - 0.8 * u ** 5)
      return [
        x + v * (0.53 * u ** 5 - 0.19 * (1 - u) ** 6),
        0.21 + v * (1.027 + 0.622 * (1 - u) ** 4 + 0.716 * u ** 5),
        sign * w,
      ]
    }
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        patch(b, 32, 1, (u, v) => side(u, (v + j) / 8, sign), j % 2 ? oak : '#723922', plank)
        trace(b, j === 6 ? brass : dark, 32, (t) => side(t, j / 8, sign), j === 6 ? 0.036 : 0.016)
      }
      trace(b, rim, 32, (t) => side(t, 1, sign), 0.063)
      for (let j = 0; j < 7; j++) {
        const [x, y, z] = side(0.14 + 0.101 * j, 0.558, sign)
        b.cyl(dark, x, y, z, 0.105, 0.05, 0.105, 16, [pi / 2, 0, 0])
        b.hoop(brass, x, y, z + sign * 0.026, 0.109, 0.109, 0.018, 0, 16)
      }
      for (const [a, d] of [
        [0, 0.355],
        [0.66, 0.998],
      ]) {
        for (let j = 0; j <= 11; j++) {
          const [x, y, z] = side(mix(a, d, j / 11), 1, sign)
          b.cyl(dark, x, y + 0.242, z, 0.035, 0.49)
          b.cyl(rim, x, y + 0.31, z, 0.052, 0.09)
        }
        trace(
          b,
          oak,
          19,
          (t) => {
            const [x, y, z] = side(mix(a, d, t), 1, sign)
            return [x, y + 0.51, z]
          },
          0.058,
        )
      }
    }
    patch(
      b,
      1,
      6,
      (u, v) => {
        const [x, y, z] = side(0, v, 1)
        return [x, y, z * (2 * u - 1)]
      },
      oak,
      plank,
    )
    patch(
      b,
      48,
      1,
      (u, v) => {
        const [x, y, z] = side(u, 1, 1)
        return [x, y, z * (2 * v - 1)]
      },
      '#b87b46',
      plank,
    )
    b.rod(dark, [3.11, 1.56, 0], [5.87, 2.85, 0], 0.086, 0.034)
    b.rod(line, [5.87, 2.85, 0], [1.68, 6.65, 0], 0.017)
    b.rod(line, [-4.31, 2.03, 0], [-1.71, 7.77, 0], 0.019)
    b.rod(line, [-1.71, 7.77, 0], [1.68, 6.65, 0], 0.018)
    mast(b, -1.71, 7.94, 3.54)
    mast(b, 1.68, 6.96, 2.86)
    b.cyl(oak, -1.71, 7.79, 0, 0.21, 0.206, 0.353)
    b.hoop(brass, -1.71, 7.96, 0, 0.346, 0.346, 0.031, [pi / 2, 0, 0], 16)
  })
}
