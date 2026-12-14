import { T, V, s, c, pi, cream, gold, iron, stone, gloss, texture, surface, col } from './kit.js'
import { seeded, rand, pick, site, mix } from './site.js'
import { meadow } from './botany.js'
import { globe, wetStone, windows } from './lights.js'
import { paving } from './coast.js'
import { route, atDistance, lengths, tripLength, sea, rim, grade, quayY, radius } from './port-path.js'
import { centralBlocks, trail, inner } from './central-data.js'
import { nearby } from './antique-data.js'
import { antiques } from './gorgippia.js'
import { centralLand } from './central.js'
import { topMesh, houses, roads } from './harbor-data.js'
import { plantPort } from './port-park.js'
import { nearest } from './district.js'

function terrain(scene, b) {
  const pos = topMesh.flat().flatMap(([x, z]) => [x, grade(x) - 0.073, z])
  const grass = meadow()
  grass.side = T.DoubleSide
  surface(
    scene,
    pos,
    Array.from({ length: pos.length / 3 }, (_, i) => i),
    grass,
  )
  const outline = [...sea, [3420, 100], [1100, 100], [520, -90], [520, -200]]
  const quay = new T.ExtrudeGeometry(new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z))), {
    depth: 3,
    bevelEnabled: false,
  }).rotateX(-pi / 2)
  const slabs = texture(512, (g, n) => {
    g.fillStyle = '#beafa1'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 8; i++) {
        g.fillStyle = ['#eee1ce', '#f7e9d8', '#f2e4d7', '#f6e8d9'][
          Math.floor(4 * (0.5 + 0.49 * c(i * 5 + j * 77)))
        ]
        g.fillRect(i * 64 + 32 * (j % 2), j * 32, 63, 31)
      }
    for (let j = 0; j < 22000; j++) {
      g.fillStyle = 'rgba(125,93,76,.09)'
      g.fillRect(n * (0.5 + 0.5 * c(j * 7)), n * (0.5 + 0.5 * s(j * 31)), 1.5, 1.5)
    }
  })
  slabs.repeat.setScalar(0.125)
  b.add(
    quay,
    '#fff6eb',
    0,
    quayY - 3.1,
    0,
    1,
    1,
    1,
    0,
    new T.MeshPhongMaterial({ map: slabs, bumpMap: slabs, bumpScale: 0.31, shininess: 3 }),
  )
  // Sloping rock and beach apron below the upper promenade.
  const xyz = [],
    rgb = [],
    idx = []
  let step = 0
  for (let j = 1; j < rim.length; j++) {
    const [a, d] = rim[j - 1],
      [u, v] = rim[j],
      len = Math.hypot(u - a, v - d),
      n = Math.ceil(len / 1.1)
    for (let k = j === 1 ? 0 : 1; k <= n; k++) {
      const x = mix(a, u, k / n),
        z = mix(d, v, k / n),
        h = grade(x),
        r = nearest(x, z, sea)
      const size = Math.min(r.dist * 0.77, x > 232 && x < 321 ? 4 : 10.5, Math.abs(h - quayY) * 0.63)
      for (let layer = 0; layer <= 36; layer++) {
        const f = layer / 36
        const off =
          layer === 0
            ? -0.3
            : size * f ** 1.5 +
              (0.31 * s(x * 0.49 + z * 0.37 + f * 7) +
                0.52 * s(z * 0.13 - x * 0.37) +
                0.19 * (layer % 2) +
                rand(-0.14, 0.14)) *
                s(pi * f)
        const X = x + (off * (v - d)) / len,
          Z = z - (off * (u - a)) / len
        const y =
          mix(h - 0.051, quayY - 0.25, f) +
          s(f * pi) * (1.43 * s(x * 0.18 + z * 0.16) + 0.53 * c(z * 0.52 - x * 0.49))
        const color = col(
          ['#d0ac83', '#f8ddb4', '#d8b697', '#ffe7bd', '#c99d78', '#e6ccac'][Math.floor(layer / 4) % 6],
        ).multiplyScalar(rand(0.76, 1.01))
        const i = xyz.length / 3
        xyz.push(X, y, Z)
        rgb.push(...color.toArray())
        if (step && layer) idx.push(i - 38, i - 37, i, i - 38, i, i - 1)
        if (layer > 0 && layer < 36 && rand() < 0.067)
          b.rock(
            layer < 5 ? '#909738' : color,
            X,
            y,
            Z,
            rand(0.3, 1.02),
            rand(0.27, 0.69),
            rand(0.3, 1.04),
            rand(0, 5),
            true,
          )
      }
      step++
    }
  }
  surface(
    scene,
    xyz,
    idx,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, flatShading: true }),
    null,
    rgb,
  )
  for (let i = 1; i < sea.length; i++) {
    const [a, d] = sea[i - 1],
      [u, v] = sea[i],
      len = Math.hypot(u - a, v - d),
      ang = Math.atan2(d - v, u - a)
    if (a < 720) {
      for (let k = 0; k < len; k += 0.85) {
        let r = rand(0.3, 1.34)
        b.rock(
          pick(['#a6917a', '#ceb591', '#80776c']),
          mix(a, u, k / len),
          site.sea + 0.26,
          mix(d, v, k / len),
          r,
          r * 0.81,
          r * 1.14,
          k,
          true,
        )
      }
    } else if (a < 1340) {
      b.local((a + u) / 2, quayY, (v + d) / 2, ang, () => {
        b.box('#938574', 0, -0.965, 0, len, 1.89, 0.44)
        b.box('#ffedc8', 0, 0.014, 0, len, 0.18, 0.61)
        for (let k = 2; k < len - 1; k += 4.5) {
          const x = k - len / 2
          b.box(k % 2 ? '#e7a847' : iron, x, 0.05, 0, 1, 0.19, 0.63)
          b.cyl(iron, x, 0.235, 0, 0.137, 0.36)
          b.cyl('#374454', x, 0.414, 0, 0.195, 0.076)
          b.hoop('#303342', x, -0.68, -0.286, 0.43, 0.43, 0.111, 0, 12)
        }
      })
    }
  }
  for (const p of roads)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i]
      b.box(
        '#9a9392',
        (x + u) / 2,
        quayY - 0.079,
        (z + v) / 2,
        Math.hypot(x - u, z - v) + 0.3,
        0.062,
        5.5,
        Math.atan2(z - v, u - x),
      )
    }
}

function label(b, text, x, y, z, w, h, color = '#fff9dc', bg = '#195779') {
  const map = texture(512, (g, n) => {
    g.fillStyle = bg
    g.fillRect(0, 0, n, n)
    g.fillStyle = color
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 80px Arial'
    g.translate(256, 267)
    g.scale(456 / g.measureText(text).width, 5)
    g.fillText(text, 0, 0)
  })
  const mat = new T.MeshPhongMaterial({ map, emissiveMap: map, emissive: 0x777777 })
  b.add(new T.PlaneGeometry(1, 1), 'white', x, y, z, w, h, 1, 0, mat)
}
function entrance(b) {
  b.local(1034.1, quayY, -567.15, -0.59, () => {
    const blue = '#167a9a',
      slat = '#bf783f'
    b.box('#485559', 3.94, 2.38, 0, 2.19, 4.86, 0.88)
    for (let j = 0; j < 20; j++) b.box(slat, 3.94, 0.13 + 0.24 * j, 0.454, 2.22, 0.197, 0.09)
    for (const [msg, y, h] of [
      ['МОРСКОЙ', 4.39, 0.45],
      ['ПОРТ', 3.91, 0.44],
      ['МОРСКИЕ ПРОГУЛКИ', 1.51, 0.23],
      ['КАССЫ', 1.17, 0.23],
      ['АНАПА', 0.856, 0.242],
    ])
      label(b, msg, 3.94, y, 0.517, 2.13, h, '#fffada', '#384d56')
    b.local(3.94, 2.24, 0.5, 0, () => {
      for (let j of [-1, 1]) {
        b.box('#e4ded0', 0.32 * j, 0.04, 0.32, 0.94, 0.64, 0.095, [0, 0.78 * j, 0])
        b.box('#f7ecd9', 0.23 * j, 0.47, 0.21, 0.65, 0.25, 0.084, [0, 0.78 * j, 0])
        for (let y of [0.417, 0.766, 0.992]) b.box('#fff2d6', 0, y, 0.14, 1.14, 0.065, 0.51)
      }
      for (let j of [-1, 1]) {
        b.hoop(iron, j * 0.4, 0.043, 0.346, 0.067, 0.067, 0.023, 0, 14)
        b.box('#254b65', j * 0.28, 0.51, 0.43, 0.36, 0.113, 0.046, [0, j * 0.63, 0])
      }
      b.box('#284862', 0, 0.644, 0.421, 1.13, 0.124, 0.114)
      b.box('#284862', 0, 0.866, 0.362, 0.94, 0.128, 0.09)
      b.cyl('#ccaa6d', 0, 0.95, 0.18, 0.023, 0.82)
    })
    for (let j of [-1, 1]) {
      b.box(blue, j * 2.7, 1.32, 0, 0.22, 2.7, 0.24)
      b.ball(cream, j * 2.7, 2.79, 0, 0.14)
      for (let k = 0; k < 12; k++) {
        const x = j * (2.76 + k * 0.199),
          y = 2.27 + 0.3 * s(k * 0.287)
        b.rod(cream, [x, 0.025, 0], [x, y, 0], 0.033)
        b.ball(gold, x, y + 0.05, 0, 0.051)
      }
      for (let y of [0.27, 2.14]) b.box(cream, 3.86 * j, y, 0, 2.35, 0.055, 0.063)
      b.box(blue, 6.83 * j, 1.01, 0, 3.72, 2.22, 0.12)
    }
    b.box('#f5e8cb', 0, 1, 0, 5.3, 0.107, 0.081)
    for (let k = -2; k <= 2; k++) b.box('#dd4726', k, 1, 0.044, 0.4, 0.11, 0.015)
    for (let j = -3; j <= 3; j++) b.box(cream, j * 0.88, -0.038, -5, 0.43, 0.05, 3.4)
  })
}
// Store checked storey counts separately from the original OSM building tags.
// On the corner lot the taller section faces Pushkina.
export const levels = {
  223949006: 12,
  142489050: 4,
  r11979734: 4,
  1546378584: 5,
  223948906: 2,
  223948908: 2,
  223948913: 2,
}
function architecture(b) {
  for (const [id, n, p, top] of [...houses, ...centralBlocks, ...nearby]) {
    const x = p.reduce((a, t) => a + t[0], 0) / p.length,
      z = p.reduce((a, t) => a + t[1], 0) / p.length
    const base = id === 'r11979734' ? grade(x) : top && top !== 3 ? grade(x) : quayY,
      station = id === '142489068',
      edge = x > 850 && x < 1150 && z < -544
    const floors =
      { 142489024: 1, 218983841: 1 }[id] ??
      levels[id] ??
      (top === 3
        ? 1
        : n ||
          (station ? 2 : edge ? 1 : x > 1120 && nearest(x, z, trail).dist < 38 ? 1 : pick([1, 2, 2, 3, 4])))
    const foundation = top === 2 ? Math.max(2, base - quayY + 0.15) : 2
    const h = floors === 2 && levels[id] && x > 1200 && top !== 2 ? 5.77 : floors * 3.23 + 0.6,
      y = base + h
    const shape = new T.Shape(p.map(([u, v]) => new T.Vector2(u, -v)))
    if (id === 'r5265929') shape.holes.push(new T.Path(inner.map(([u, v]) => new T.Vector2(u, -v))))
    const shell = new T.ExtrudeGeometry(shape, { depth: h + foundation, bevelEnabled: false }).rotateX(
      -pi / 2,
    )
    shell.userData.osm = id
    shell.userData.plan = p
    b.add(
      shell,
      station ? '#f7deb0' : pick(['#f8e9d0', '#ffe2b1', '#fff5dc', '#f3c7ac', '#d3e2e4']),
      0,
      base - foundation,
      0,
      1,
      1,
      1,
    )
    const roof = new T.ShapeGeometry(shape).rotateX(-pi / 2)
    roof.userData.plan = p
    if (id === 'r5265929') roof.userData.courtyard = inner
    b.add(
      roof,
      id === 'r11979734'
        ? '#b76243'
        : edge
          ? '#5394a8'
          : n > 5
            ? '#ccc5ba'
            : pick(['#bd5940', '#d98961', '#607688']),
      0,
      y + 0.031,
      0,
      1,
      1,
      1,
    )
    const detailed =
      nearby.some((item) => item[0] === id) ||
      id === '1308649469' ||
      nearest(x, z, route).dist < 65 ||
      edge ||
      nearest(x, z, trail).dist < 100
    for (let i = 0; i < p.length; i++) {
      const [a, d] = p[i],
        [u, v] = p[(i + 1) % p.length],
        L = Math.hypot(u - a, v - d)
      if (L < 1) continue
      b.local((a + u) / 2, base, (d + v) / 2, Math.atan2(d - v, u - a), () => {
        b.box(cream, 0, h - 0.065, 0, L + 0.18, 0.245, 0.35)
        if (!detailed || L < 3) return
        b.box('#c09578', 0, 0.198, 0, L, 0.494, 0.34)
        b.box('#f5e1bc', 0, 0.451, 0, L, 0.126, 0.398)
        b.box('#dbad7b', 0, h - 0.31, 0, L, 0.116, 0.277)
        if (L > 6) {
          for (let j of [-1, 1]) b.box('#fff2d6', j * (L / 2 - 0.304), h * 0.5, 0, 0.371, h, 0.286)
        }
        if (id === 'r11979734' || id === '1546378584' || id === '223949006') {
          for (let j = 0; j < floors; j++) {
            b.box('#fbe3c1', 0, 0.54 + j * 3.23, 0, L + 0.03, 0.17, 1.31)
            b.box('#9b6749', 0, 0.64 + j * 3.23, 0, L, 0.067, 1.14)
          }
          if (id === '223949006' && L > 6) {
            for (let j = 1; j < floors; j++) {
              const level = j * 3.23 + 0.46
              b.box(cream, 0, level, -0.58, L, 0.19, 1.34)
              b.box(iron, 0, level + 0.89, -1.17, L, 0.06, 0.062)
              const n = Math.ceil(L / 0.49)
              for (let k = 0; k <= n; k++)
                b.box(iron, L * (k / n - 0.5), level + 0.47, -1.17, 0.041, 0.86, 0.041)
            }
          }
          if (id === 'r11979734' && L > 24) {
            b.local(0, 0, 0, pi, () => {
              for (let a of [-4.6, -2.16, 2.16, 4.6]) {
                b.cyl(stone, a, 6.45, 0.82, 0.39, 12.76, 0.325, 14)
                for (let h of [0.46, 12.7]) b.box(cream, a, h, 0.82, 0.916, 0.47, 0.96)
              }
              b.box(cream, 0, 13.07, 0.6, 11.44, 0.41, 2.23)
              for (let a of [-1, 1]) b.box(cream, 2.86 * a, 14.23, 0.7, 6.34, 0.42, 2.3, [0, 0, -0.362 * a])
              b.box('#613929', 0, 1.55, 0.19, 3.8, 3.2, 0.53)
              for (let side of [-1, 1]) b.box('#2c5660', 0.87 * side, 1.68, 0.48, 1.57, 2.77, 0.076)
              b.box(cream, 0, 3.58, 1.22, 5.63, 0.24, 2.52)
              b.box('#265b5d', 0, 3.25, 2.37, 5.46, 0.56, 0.15)
              if (i === 12) label(b, 'СТАРИННАЯ АНАПА', 0, 3.25, 2.46, 5.35, 0.49, '#ffecaf', '#265b5d')
            })
          }
        }
        for (let j = 0; j < floors; j++) {
          let count = Math.floor(L / (n > 8 ? 3.9 : 3.3))
          if (n > 8 || station) b.box(cream, 0, j * 3.23 + 0.34, 0, L + 0.14, 0.26, 0.7)
          for (let k = 0; k < count; k++) {
            const X = L * ((k + 0.5) / count - 0.5),
              Y = h < 6 && floors === 2 ? 1.57 + j * 2.7 : 2.02 + j * 3.23
            b.box('#fcf3dc', X, Y, 0, 1.85, 1.96, 0.14)
            b.box('#36637c', X, Y, 0, 1.62, 1.74, 0.19, 0, windows)
            b.box('#f5dec8', X, Y, 0, 0.068, 1.75, 0.207)
            b.box('#f8ebd9', X, Y + 0.459, 0, 1.65, 0.066, 0.213)
            b.box('#fff7e6', X, Y - 0.926, 0, 1.99, 0.117, 0.37)
            if (j === 0 && (edge || (x > 1100 && nearest(x, z, trail).dist > 9)) && L > 9) {
              b.box('#f9efce', X, Y + 1.013, 0, 2.168, 0.128, 0.85)
              b.box(station ? '#15567e' : '#299595', X, Y + 0.924, 0, 2.173, 0.137, 0.858)
            }
          }
        }
      })
    }
  }
  // The name is on the land-facing long side of the station.
  b.local(1003.485, quayY, -579.6, -0.374, () => {
    label(b, 'МОРСКОЙ ВОКЗАЛ   •   АНАПА', 0, 6.06, 0.22, 15.55, 0.97)
    b.box('#24506d', 0, 3.42, 0.97, 15.64, 0.27, 2.4)
    for (let j = -3; j <= 3; j++) b.cyl(cream, j * 2.48, 1.63, 1.88, 0.125, 3.48)
  })
  entrance(b)
}
export function boardwalk(host, material, select = false) {
  const pos = [],
    uv = [],
    idx = []
  let n = 0
  for (let i = 5; i < route.length; i++) {
    const [x, z] = route[i - 1],
      [X, Z] = route[i],
      L = lengths[i] - lengths[i - 1],
      m = Math.ceil(L / 1.75)
    for (let k = i === 5 ? 0 : 1; k <= m; k++) {
      const t = k / m,
        dist = lengths[i - 1] + t * L
      const x0 = mix(x, X, t),
        z0 = mix(z, Z, t)
      const a = atDistance(dist - 0.72),
        b = atDistance(dist + 0.72)
      let dx = b.x - a.x,
        dz = b.z - a.z,
        l = Math.hypot(dx, dz)
      const w = select ? radius(x0) - 0.12 : x0 < 860 ? 3.36 : x0 < 898 ? 1.98 : 2.81
      for (let side of [-1, 1]) {
        const u = x0 - (side * w * dz) / l,
          v = z0 + (side * w * dx) / l
        pos.push(u, grade(u) + (select ? 0.079 : dist < 184 ? -0.01 : 0.003), v)
        uv.push(0.5 + (side * w) / 5.1, dist / 5.1)
      }
      if (n) idx.push(n - 2, n - 1, n, n, n - 1, n + 1)
      n += 2
    }
  }
  material.side = T.DoubleSide
  return surface(host, pos, idx, material, uv)
}
export function buildLand(scene, b) {
  seeded(89132, () => {
    terrain(scene, b)
    architecture(b)
    boardwalk(scene, wetStone(paving()))
    plantPort(b)
    centralLand(scene, b)
    antiques(b)
  })
}
