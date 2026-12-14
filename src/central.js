import { T, c, s, pi, cream, gold, iron, texture, surface } from './kit.js'
import { seeded, mix, pick, rand, clamp } from './site.js'
import { hotelPool, centralBlocks, river, bridge, pier, aquapark, coast } from './central-data.js'
import { trail, along, spans, length, width, ship } from './central-path.js'
import { grade, quayY } from './port-path.js'
import { pine, plant, light, seat } from './port-park.js'
import { nearest } from './district.js'
import { siteUV } from './antique-path.js'
import { scarlet } from './scarlet.js'
import { beachAccess, decks, shade } from './explore.js'
import { wetStone } from './lights.js'
const stone = '#ffedce',
  jade = '#32888f',
  wood = '#a86539'
function tile() {
  const map = texture(512, (g, n) => {
    g.fillStyle = '#aa8974'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 20; j++)
      for (let i = -1; i < 10; i++) {
        g.fillStyle = (j + i) % 4 === 0 ? '#d1a888' : pick(['#f8deb4', '#f4e1c4', '#f9e4c4', '#e7c9a7'])
        g.fillRect(i * 51.2 + (j % 2) * 25.6, j * 25.6, 50.2, 24.6)
      }
    for (let i = 0; i < 13000; i++) {
      g.fillStyle = 'rgba(114,77,52,.09)'
      g.fillRect(rand(0, n), rand(0, n), 2, 2)
    }
  })
  return wetStone(
    new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.21, shininess: 6, side: T.DoubleSide }),
  )
}
export function centralStrip(host, mat, select = false) {
  const pos = [],
    uv = [],
    idx = []
  let last = -1
  // Section widths are measured normal to the tangent. The same chainage is used for picking.
  for (let i = 4; i < trail.length; i++) {
    const n = Math.ceil((spans[i] - spans[i - 1]) / 0.86)
    for (let k = i === 4 ? 0 : 1; k <= n; k++) {
      const d = mix(spans[i - 1], spans[i], k / n),
        p = along(d),
        a = along(d - 0.68),
        b = along(d + 0.68),
        L = Math.hypot(a.x - b.x, a.z - b.z)
      const f = clamp((p.x - 1040) / 12, 0, 1) * clamp((1420 - p.x) / 16, 0, 1)
      const side = select
        ? [0.09 - width(p.x), width(p.x) - 0.09]
        : [-mix(p.x < 1041 ? 2.19 : 5, 12.5, f), mix(5.1, 14, f)]
      const at = pos.length / 3
      for (let j = 0; j < 2; j++) {
        const u = p.x + (side[j] * (a.z - b.z)) / L,
          v = p.z + (side[j] * (b.x - a.x)) / L
        pos.push(u, grade(u) + (select ? 0.102 : 0.016), v)
        uv.push(side[j] / 4, d / 4)
      }
      if (last >= 0) idx.push(last, last + 1, at, at, last + 1, at + 1)
      if (!select) {
        for (let j = 0; j < 2; j++) {
          pos.push(pos[(at + j) * 3], quayY - 0.25, pos[(at + j) * 3 + 2])
          uv.push(side[j] / 4 + 1, d / 4)
          if (last >= 0) idx.push(last + j, at + j, last + j + 2, at + j, at + j + 2, last + j + 2)
        }
      }
      last = at
    }
  }
  mat.side = T.DoubleSide
  return surface(host, pos, idx, mat, uv)
}
function flatArea(b, points, color, y) {
  const g = new T.ShapeGeometry(new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-pi / 2)
  b.add(g, color, 0, y, 0, 1, 1, 1)
}
function span(b, p, q, fn) {
  const [x, z] = p,
    [u, v] = q
  b.local((x + u) / 2, quayY, (z + v) / 2, Math.atan2(z - v, u - x), () => fn(Math.hypot(x - u, z - v)))
}
function bridgeAndPier(b) {
  flatArea(b, river, '#368d9a', quayY - 0.002)
  for (let j = 1; j < river.length; j++) {
    const [x, z] = river[j - 1],
      [u, v] = river[j]
    if (x > 2550 || z > -320 || j === 20) continue
    const n = Math.ceil(Math.hypot(u - x, v - z) / 2.1)
    for (let k = 0; k < n; k++) {
      const X = mix(x, u, k / n),
        Z = mix(z, v, k / n)
      if (nearest(X, Z, bridge).dist > 5 && nearest(X, Z, trail).dist > 6) {
        b.rock(
          pick(['#657b2b', '#426b34', '#71923a']),
          X,
          quayY + 0.17,
          Z,
          rand(0.73, 1.9),
          rand(0.29, 0.83),
          1.3,
          k,
          true,
        )
        if (k % 6 === 0 && X < 2386 && Z > -650) pine(b, X, quayY, Z, rand(3.2, 6))
      }
    }
  }
  span(b, ...bridge, (L) => {
    const n = Math.ceil(L / 0.295)
    for (let i = 0; i < n; i++)
      b.box(i % 2 ? wood : '#c58857', ((i + 0.5) * L) / n - L / 2, 0.095, 0, L / n - 0.012, 0.15, 4.14)
    for (let j of [-1, 1]) {
      for (let h of [0.46, 0.88, 1.28]) b.box(h > 1 ? wood : stone, 0, h, j * 2, L, 0.102, 0.127)
      for (let k = -L / 2; k < L / 2; k += 2.2) b.box(cream, k, 0.63, j * 2, 0.128, 1.36, 0.128)
    }
  })
  const planks = [...pier, decks[0][0].at(-1)]
  for (let i = 1; i < planks.length; i++)
    span(b, planks[i - 1], planks[i], (L) => {
      b.box('#b59774', 0, 0.012, 0, L + 0.16, 0.37, 3.8)
      const n = Math.ceil(L / 0.44)
      for (let k = 0; k < n; k++)
        b.box(
          ['#daa578', '#d69e68', '#e5b789', '#dba974'][k % 4],
          ((k + 0.5) * L) / n - L / 2,
          0.196,
          0,
          L / n - 0.012,
          0.048,
          3.8,
        )
      if (i === 1) {
        b.box('#446069', -L / 2, 1.08, 0, 0.1, 0.096, 3.78)
        b.box(cream, -L / 2, 0.67, 0, 0.069, 0.056, 3.78)
      }
      for (let j of [-1, 1]) {
        b.box('#255067', 0, 1.29, 1.86 * j, L, 0.096, 0.107)
        for (const y of [0.53, 0.89]) b.box('#fff2d6', 0, y, 1.86 * j, L, 0.056, 0.064)
        b.box('#e9c69e', 0, 0.263, 1.86 * j, L, 0.15, 0.156)
        for (let k = 4; k < L - 2; k += 22) {
          const x = k - L / 2
          b.cyl('#255067', x, 0.745, 1.86 * j, 0.088, 1.34)
          b.ball('#e8ac56', x, 1.44, 1.86 * j, 0.105)
          if (j === 1) {
            b.hoop('#eb4d28', x, 0.91, 1.695, 0.32, 0.32, 0.083)
            for (let u of [-1, 1]) {
              b.cyl(cream, x + u * 0.32, 0.91, 1.695, 0.087, 0.112)
              b.cyl(cream, x, 0.91 + u * 0.32, 1.695, 0.087, 0.112, 0.087, 10, [0, 0, pi / 2])
            }
          }
        }
        for (let k = -L / 2; k < L / 2; k += 3.4) b.cyl(iron, k, -0.442, j * 1.82, 0.074, 3.56)
      }
    })
}
const occupied = centralBlocks.map(([, n, p]) => {
  let xs = p.map((a) => a[0]),
    zs = p.map((a) => a[1])
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]
})
function empty(x, z, gap = 0) {
  if (x > 1080 && x < 1420 && z > -336) {
    const [u, v] = siteUV(x, z)
    if (u > -193 && u < 69 && v > -92 - gap && v < 75) return false
  }
  return !occupied.some(([a, u, d, v]) => x > a - gap && x < u + gap && z > d - gap && z < v + gap)
}
function terrace(b) {
  for (let d = 97, j = 0; d < length - 9; d += 8.6, j++) {
    const p = along(d)
    if ((p.x > 1320 && p.x < 1419) || (p.x > 1270 && p.x < 1308)) continue
    const sign = j % 2 === 1 ? 1 : -1
    const { x, z, yaw } = along(d, sign * (p.x < 1324 ? 5.76 : 4.29))
    if (nearest(x, z, trail).dist < 3.96 || !empty(x, z, 0.51)) continue
    const y = grade(x)
    if (!(j % 3)) light(b, x, y, z)
    else if (j % 3 === 1) plant(b, x, y, z, 0.92)
    else seat(b, x, y, z, yaw + (sign === 1 ? 0 : pi))
  }
  for (let d = 99; d < length - 16; d += 6.89) {
    const pos = along(d),
      land = pos.x < 1416 ? 10.3 : 8
    if (pos.x > 1320 && pos.x < 1417) continue
    for (let j of [1, -1]) {
      const { x, z } = along(d, j * land)
      if (!empty(x, z, 1.54) || nearest(x, z, trail).dist < 6.85 || (j === -1 && x > 1160 && x < 1335))
        continue
      if (j === 1 && x > 1267 && x < 1301) continue
      if (j === 1 || (x > 2070 && rand() < 0.46))
        pine(b, x, j > 0 && x < 1399 ? grade(x) : quayY, z, rand(4.4, 8.35), rand() < 0.23)
    }
  }
  for (const i of [17, 20]) {
    const start = spans[i],
      end = spans[i + 1],
      n = i === 17 ? 16 : 21
    for (let j = 0; j < n; j++) {
      const { x, z, yaw } = along(mix(start, end, (j + 0.5) / n))
      b.box(j % 2 ? stone : '#e5c4a4', x, grade(x) - 0.025, z, 8, 0.256, (end - start) / n + 0.016, yaw)
    }
  }
  // The seaward parapet crosses the lower row of cafés.
  for (let d = spans[10] + 4; d < spans[17] - 3; d += 2.4) {
    const a = along(d, -12.1),
      u = along(d + 2.4, -12.1)
    if (a.x > 1320) break
    const y = grade(a.x),
      h = grade(u.x)
    for (let f of [0.15, 0.88, 1.11]) b.rod(iron, [a.x, y + f, a.z], [u.x, h + f, u.z], 0.046)
    for (let i = 0; i < 9; i++) {
      const t = i / 9
      b.cyl(iron, mix(a.x, u.x, t), mix(y, h, t) + 0.53, mix(a.z, u.z, t), i ? 0.021 : 0.071, 1.09)
    }
    b.ball(brass, a.x, y + 1.14, a.z, 0.088)
  }
  for (let j of [-1, 1]) {
    b.local(ship.x, grade(ship.x), ship.z, ship.angle, () => {
      light(b, 6.83 * j, 0, 1.04)
      for (let k = 0; k < 4; k++) plant(b, (7.8 + 1.44 * k) * j, 0, 1.14, 0.79)
      pine(b, 10.38 * j, 0, -1.23, 4.88, true)
      seat(b, 6.4 * j, 0, -1.72, pi / 2)
    })
  }
}
const brass = '#eeb661'
function beachSand(b, outline) {
  const geo = new T.ShapeGeometry(new T.Shape(outline.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(
    -pi / 2,
  )
  const map = texture(512, (g, n) =>
    seeded(771, () => {
      const pixels = g.createImageData(n, n)
      for (let i = 0; i < n * n; i++) {
        const u = ((i % n) * 2 * pi) / n,
          v = (Math.floor(i / n) * 2 * pi) / n
        const dune = 5 * s(v * 22 + 2 * s(5 * u) + s(11 * v)) + 3 * c(8 * u - 7 * v) + 2 * c(11 * u + 5 * v)
        const grain = dune + rand(-21, 21)
        pixels.data.set([240 + grain * 0.72, 203 + grain, 146 + grain, 255], i * 4)
      }
      g.putImageData(pixels, 0, 0)
      for (let i = 0; i < 690; i++) {
        g.fillStyle = pick(['#b5875588', '#fff0c8b0', '#fffaf280', '#b9784277'])
        g.fillRect(rand(0, n), rand(0, n), rand(1, 3), rand(0.8, 2))
      }
    }),
  )
  map.repeat.setScalar(0.125)
  b.add(
    geo,
    '#fff9ee',
    0,
    quayY - 0.003,
    0,
    1,
    1,
    1,
    0,
    new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.11, shininess: 1, specular: 0x060403 }),
  )
}
function beach(b) {
  shade.length = 0
  const sand = coast.slice(2, coast.findIndex((p) => p[0] === 2321.32) + 1)
  const edge = [
    [2395, -667],
    [2282, -554],
    [2219, -510],
    [2045, -419],
    [1920, -376],
    [1814, -347],
  ]
  beachSand(b, [...sand, ...edge])
  span(b, ...beachAccess, (L) => {
    const n = Math.floor(L / 0.335)
    for (let j = 0; j < n - 15; j++)
      b.box(
        ['#e4b782', '#f5cd96', '#edc28a'][j % 3],
        ((j + 0.5) * L) / n - L / 2,
        0.016,
        0,
        L / n - 0.017,
        0.086,
        2.7,
      )
    for (const z of [-1.22, 1.22])
      b.box('#aa764e', (-7.5 * L) / n, 0.059, z, (L * (n - 15)) / n, 0.008, 0.047)
  })
  for (let i = 1; i < sand.length; i++)
    span(b, sand[i - 1], sand[i], (L) => {
      b.box('#e9c27f', 0, -1.06, -3.39, L + 1.6, 0.38, 7.26, [-0.264, 0, 0])
    })
  for (let j = 0; j < 4; j++)
    for (let d = spans[33] + 12; d < length - 64; d += 5.84) {
      const { x, z, yaw } = along(d, -23 - 13.5 * j - (j > 1 ? 12 : 0))
      if (
        !empty(x, z, 2) ||
        nearest(x, z, pier).dist < 6 ||
        nearest(x, z, sand).dist < 13 ||
        (j > 1 && (x < 2020 || x > 2310 || d % 71 > 45))
      )
        continue
      b.local(x, quayY, z, yaw, () => {
        const k = pick(['#f89332', '#2096a1', '#3476b3', '#e75835'])
        if (nearest(x, z, beachAccess).dist < 3.68) return
        shade.push([x, z])
        b.cyl(cream, 0, 1.13, 0, 0.043, 2.4)
        b.cyl(k, 0, 2.4, 0, 1.94, 0.701, 0.054, 12)
        b.cyl(cream, 0, 2.61, 0, 0.932, 0.39, 0.034, 12)
        b.ball(brass, 0, 2.82, 0, 0.073)
        if (x > 2000 && x < 2300)
          for (let i = 0; i < 12; i++) {
            const a = ((i + 0.5) * pi) / 6
            b.box(i % 2 ? cream : k, 1.85 * s(a), 1.999, 1.85 * c(a), 1.005, 0.126, 0.032, a)
          }
        b.ao(0, 0, 5, 4, 0.026)
        for (let q of [-1, 1]) {
          b.box('#fff7e6', -0.55, 0.241, q, 1.85, 0.099, 0.691)
          b.box(k, -0.912, 0.299, q, 1.12, 0.032, 0.64)
          for (const dx of [-1.26, 0.15]) b.box('#eddfcb', dx, 0.115, q, 0.087, 0.23, 0.62)
          b.box(k, 0.096, 0.414, q, 0.72, 0.127, 0.65, [0, 0, 0.526])
        }
      })
    }
}
function slides(b) {
  flatArea(b, aquapark, '#bde6d6', quayY - 0.058)
  for (const [x, z, k] of [
    [1700, -183, 1],
    [1770, -210, -1],
  ]) {
    b.local(x, quayY, z, 0.42, () => {
      b.cyl('#59c5cb', 0, 0.032, 0, 21, 0.25, 21, 48)
      b.cyl('#24acbe', 0, 0.16, 0, 19.7, 0.079, 19.7, 48)
      for (let j = 0; j < 3; j++) {
        const path = []
        for (let i = 0; i < 121; i++) {
          const t = i / 120,
            a = t * pi * 3.49 * k + j * 2.094,
            r = 9 + 4 * t
          path.push(new T.Vector3(c(a) * r, 14.4 - 13.2 * t, s(a) * r))
          if (i % 20 === 0) b.cyl(cream, c(a) * r, (14.4 - 13.2 * t) / 2, s(a) * r, 0.22, 14.4 - 13.2 * t)
        }
        const geo = new T.TubeGeometry(new T.CatmullRomCurve3(path), 120, 1.02, 10, false)
        b.add(geo, ['#f44e29', '#fac917', '#187fad'][j], 0, 0, 0, 1, 1, 1)
      }
      b.cyl(stone, 0, 14.13, 0, 10.28, 0.506, 10.28, 24)
      b.cyl('#f06338', 0, 17.92, 0, 10.36, 3.2, 0.25, 18)
      for (let i = 0; i < 8; i++)
        b.cyl(cream, c((i * pi) / 4) * 8.55, 8.49, s((i * pi) / 4) * 8.55, 0.19, 17.31)
    })
  }
}
export function centralLand(scene, b) {
  seeded(30041, () => {
    centralStrip(scene, tile())
    scarlet(b)
    terrace(b)
    bridgeAndPier(b)
    beach(b)
    slides(b)
    detail(b)
    hotelGarden(b)
  })
}

function hotelGarden(b) {
  for (let d = spans[8] + 14; d < spans[9]; d += 19.3) {
    const p = along(d, -5.7)
    light(b, p.x, grade(p.x), p.z)
    const q = along(d + 2.35, -5.7)
    seat(b, q.x, grade(q.x), q.z, q.yaw + pi)
  }

  // The axis-aligned bounds of the L-shaped block overlap the avenue.
  const fronts = centralBlocks.map(([, , p]) => [...p, p[0]])
  for (let d = spans[8] + 3, k = 0; d < spans[9] + 3; d += 4.5, k++) {
    const p = along(d, 8.15)
    if (fronts.some((poly) => nearest(p.x, p.z, poly).dist < 3.1)) continue
    const y = grade(p.x)
    b.local(p.x, y, p.z, p.yaw, () => {
      b.box('#f5d6a8', 0, 0.12, 0, 3.75, 0.41, 4.52)
      b.box('#648340', 0, 0.34, 0, 3.42, 0.12, 4.35)
      for (let j = 0; j < 7; j++)
        b.rock(
          pick(['#68923b', '#82a138', '#829033']),
          1.34,
          0.73,
          j * 0.59 - 1.75,
          0.45,
          0.52,
          0.52,
          j,
          true,
        )
    })
    if (k % 3 === 0) pine(b, p.x, y + 0.39, p.z, rand(5.1, 7.8), k % 2 === 0)
    else plant(b, p.x, y + 0.39, p.z, 0.97)
  }
}
function detail(b) {
  flatArea(b, hotelPool, '#39bfd4', quayY + 0.11)
  // Slatted crossings and shade canopies between the beach and the walking path.
  for (const d of [spans[34] + 42, spans[37] + 12, spans[38] + 6]) {
    const p = along(d),
      q = nearest(p.x, p.z, coast)
    span(b, [p.x, p.z], [q.u, q.v], (L) => {
      for (let j = 7; j < L - 8; j += 0.463)
        b.box(j % 2 < 1 ? '#e1ab6f' : '#eec78d', j - L / 2, 0.048, 0, 0.443, 0.098, 2.77)
      for (let i = 0; i < 5; i++) {
        const a = i * 3 - L / 2 + L * 0.51
        for (let u of [-1, 1]) b.cyl(stone, a, 1.43, u * 1.52, 0.092, 2.89)
        if (i !== 4) {
          for (let l = -1; l <= 1; l += 2)
            b.box(i % 2 ? jade : cream, a + 1.5, 2.93, l * 0.99, 3.04, 0.13, 2.15, [0.264 * l, 0, 0])
        }
      }
    })
  }
  // A planted strip on the inland side of the upper walk.
  for (let d = spans[12]; d < spans[16] - 7; d += 2.32) {
    const { x, z, yaw } = along(d, 6.45)
    if (!empty(x, z, 0.63)) continue
    b.local(x, grade(x), z, yaw, () => {
      b.box('#eed1a4', 0, 0.19, 0, 1.89, 0.38, 2.38)
      b.box('#6a8c35', 0, 0.36, 0, 1.62, 0.29, 2.33)
      const col = pick(['#ce3477', '#e52b29', '#936cc2', '#ffe395'])
      for (let i = 0; i < 26; i++) {
        const u = rand(-0.68, 0.68),
          v = rand(-1.06, 1.06),
          h = rand(0.54, 0.91)
        b.rock(pick(['#516e28', '#6f8626', '#45692a']), u, 0.56, v, 0.26, h - 0.39, 0.26, i, true)
        b.rock(col, u, h, v, 0.147, 0.175, 0.176, i, true)
      }
    })
  }
  for (let d = spans[8]; d < length - 9; d += 3.8) {
    const p = along(d, rand(12.1, 14.5)),
      q = nearest(p.x, p.z, trail)
    if (q.dist < 9 || !empty(p.x, p.z, 1.4) || (p.x > 1580 && p.x < 1900) || p.x > 2318) continue
    const y = p.x > 1048 && p.x < 1415 ? grade(p.x) : quayY
    if (p.x > 1275 && p.x < 1303) continue
    pine(b, p.x, y, p.z, rand(4.5, 8.75), rand() < 0.4)
  }
  for (let i = 0; i < 610; i++) {
    const k = i % 3
    const x = k === 0 ? rand(2396, 2660) : k === 1 ? rand(1027, 1550) : rand(1880, 2380)
    const z = k === 0 ? rand(-782, -580) : k === 1 ? rand(-436, -99) : rand(-370, -130)
    const q = nearest(x, z, trail)
    if (!empty(x, z, 2.4) || q.dist < 23 || nearest(x, z, bridge).dist < 6 || nearest(x, z, river).dist < 5)
      continue
    if ((k === 0 && (z < -772 - (x - 2348) * 1.13 || (x < 2453 && z > -701))) || (k !== 0 && z < q.v + 18))
      continue
    if (k === 2 && x > 2000 && z < -245) continue
    pine(b, x, quayY, z, rand(5, 13), rand() < 0.24)
  }
  for (let i = 0; i < 55; i++) {
    const x = 2446 + rand(0, 64),
      z = rand(-747, -699)
    if (nearest(x, z, bridge).dist > 7 && empty(x, z, 1.5)) pine(b, x, quayY, z, rand(5, 10), i % 4 === 0)
  }
  for (let j of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const x = 2403.07 + k * 6.66 + j * 1.52,
        z = -643.88 - k * 7.58 + j * 1.34
      light(b, x, quayY + 0.16, z)
    }
  }
  for (let i = 0; i < 180; i++) {
    const t = rand(0.08, 0.92),
      X = 2390 + 59 * t,
      Z = -702 + 66 * t
    b.box('#73b7b4', X + rand(-6, 6), quayY + 0.035, Z + rand(-7, 7), rand(0.35, 2.64), 0.013, 0.071, -0.39)
  }
}
