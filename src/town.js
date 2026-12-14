import { T, V, s, c, pi, tau, cream, gold, iron, stone, gloss, standard, Batch, col } from './kit.js'
import { site, level, axis, garden, road, rand, pick, clamp } from './site.js'
import { coastalCanopy } from './facades.js'
import { hotelId, sideHeight } from './krepost.js'
import { seasideHotel } from './hotel.js'
import { mapped, blocks, cafeCanopy } from './geography.js'
import { plaster, facade } from './details.js'
import { windows } from './lights.js'
import { resort, grounds } from './resort.js'
import { coral } from './geography.js'
import { museum, pavement } from './museum.js'
const terra = '#d35429',
  umber = '#763922',
  trim = '#fff4d8',
  glass = '#396076'
function villa(b, x, z, w, d, floors, color, detail, cottage = false) {
  const h = 3.34 * floors + 0.39,
    rise = 1.94,
    y = level(z),
    tint = pick([terra, '#d94f26', '#c45e35', '#ac4426'])
  b.local(x, y, z, 0, () => {
    b.box(color, 0, h * 0.5 - 0.25, 0, w, h + 0.5, d, 0, plaster)
    b.box(stone, 0, 0.172, 0, w + 0.123, 0.47, d + 0.123)
    b.box(trim, 0, h - 0.19, 0, w + 0.28, 0.17, d + 0.28)
    b.box(umber, 0, h, 0, w + 0.73, 0.14, d + 0.73)
    b.ao(0, 0, w * 1.7, d * 1.7, -0.049)
    const W = w + 0.86,
      D = d + 0.86
    b.add(roof, tint, 0, h + 0.047, 0, W, rise, D)
    if (!detail) return
    for (let j = 0; j < 4; j++)
      b.local(0, 0, 0, (j * pi) / 2, () => {
        const l = j % 2 ? d : w,
          r = (j % 2 ? w : d) / 2,
          L = l + 0.86,
          R = r + 0.43
        b.rod('#fa8750', [L / 2, h + 0.11, R], [0, h + rise + 0.09, 0], 0.103, 0.103, 9)
        if (cottage || Math.abs(z) < 27) {
          const n = Math.floor(L / (cottage ? 0.176 : 0.32))
          for (let i = 1; i < n; i++) {
            let X = (i / n - 0.5) * L,
              beg = (Math.abs(X) * 2) / L
            b.rod(
              pick(['#e66531', '#ed7238', '#cd4e25', '#e75b2f', '#f4804b']),
              [X, h + 0.074, R],
              [X * (1 - beg) * 0.015, h + rise + 0.075, 0.01],
              cottage ? 0.066 : 0.091,
              0.024,
              7,
            )
          }
          for (let i = 1; i < 13; i++) {
            let q = 1 - i / 13
            b.rod(
              '#a64021',
              [-L * q * 0.5, h + 0.083 + rise * (1 - q), R * q],
              [L * q * 0.5, h + 0.083 + rise * (1 - q), R * q],
              0.027,
            )
          }
        }
        b.box(cream, 0, h - 0.39, r + 0.024, l + 0.075, 0.081, 0.133)
        for (let i = -1; i <= 1; i += 2) {
          b.box(trim, i * (l / 2 - 0.138), h / 2, r + 0.035, 0.236, h, 0.127)
          for (let a of [0.44, h - 0.51]) b.box(stone, i * (l / 2 - 0.138), a, r + 0.043, 0.313, 0.191, 0.197)
        }
        if (Math.abs(z) < 35)
          for (let x = -l / 2 + 0.24; x < l / 2; x += 0.42)
            b.box(trim, x, h - 0.219, r + 0.154, 0.124, 0.24, 0.25, [-0.4, 0, 0])
        const count = cottage && !mapped ? (j % 2 ? 3 : 4) : Math.floor(l / 2.42)
        for (let floor = 0; floor < floors; floor++) {
          const H = floor * 3.34
          if (floor) b.box(trim, 0, H, r + 0.04, l + 0.1, 0.136, 0.153)
          for (let i = 0; i < count; i++) {
            const X = ((i - (count - 1) / 2) * (l - 0.8)) / count,
              door = !floor && j === 3 && i === Math.floor(count / 2)
            b.local(X, H, r, 0, () => {
              if (door) {
                b.box(umber, 0, 1.42, 0.066, 1.42, 2.77, 0.16)
                b.box('#56321e', 0, 1.46, 0.17, 1.17, 2.64, 0.073)
                for (let a of [-1, 1]) {
                  b.box('#a25933', a * 0.265, 0.87, 0.23, 0.432, 1, 0.05)
                  b.box(glass, a * 0.265, 2.01, 0.23, 0.432, 0.935, 0.05)
                  b.rod(umber, [a * 0.91, 1.98, 0.14], [a * 0.91, 2.89, 1.18], 0.063)
                  b.box(terra, a * 0.56, 3, 0.71, 1.27, 0.14, 1.64, [0, 0, -a * 0.322])
                  b.box(umber, a * 0.56, 2.927, 1.491, 1.294, 0.126, 0.112, [0, 0, -a * 0.322])
                }
                b.ball(gold, 0.129, 1.43, 0.272, 0.058)
                for (let k = 0; k < 3; k++)
                  b.box(stone, 0, 0.05 + k * 0.104, 0.4 - k * 0.14, 2.09 - k * 0.145, 0.12, 1.03)
                return
              }
              const Y = 1.87
              if (Math.abs(z) < 48 && !floor) facade(b, Y, cottage, j, i)
              b.box('#ac8569', 0, Y, 0.01, 1.246, 2.04, 0.097)
              b.box(glass, 0, Y, 0.074, 0.99, 1.85, 0.052, 0, windows)
              for (let a of [-1, 1]) {
                b.box(trim, a * 0.578, Y, 0.093, 0.132, 2.039, 0.146)
                b.box(stone, a * 0.451, Y, 0.126, 0.053, 1.84, 0.086)
                b.box(trim, a * 0.307, Y + 1.153, 0.086, 0.694, 0.084, 0.144, [0, 0, -a * 0.274])
              }
              b.box(cream, 0, Y, 0.129, 0.054, 1.879, 0.075)
              b.box(cream, 0, Y + 0.366, 0.133, 0.963, 0.063, 0.071)
              b.box(trim, 0, Y + 0.979, 0.128, 1.426, 0.113, 0.2)
              b.box(trim, 0, Y - 0.973, 0.122, 1.455, 0.132, 0.276)
              if (floor && j === 3) {
                b.box(cream, 0, 0.743, 0.52, 2.32, 0.133, 1.084)
                for (let k = -5; k <= 5; k++) b.cyl(iron, k * 0.21, 1.194, 1, 0.024, 0.88)
                b.box(umber, 0, 1.64, 1, 2.23, 0.068, 0.067)
                b.box('#528334', 0, 1.48, 0.93, 1.79, 0.253, 0.28)
                for (let a = 0; a < 8; a++)
                  b.rock(
                    pick(['#ee3b3e', '#ff9c92']),
                    rand(-0.87, 0.87),
                    rand(1.47, 1.768),
                    1.071,
                    0.144,
                    0.146,
                    0.114,
                  )
              }
            })
          }
        }
      })
    for (let t of [-1, 1]) {
      b.box(cream, t * 1.68, h + 1.578, t * 0.67, 0.506, 1.746, 0.481)
      b.box(stone, t * 1.68, h + 2.32, t * 0.67, 0.595, 0.129, 0.589)
      b.box(umber, t * 1.68, h + 2.53, t * 0.67, 0.465, 0.246, 0.466)
      b.box(terra, t * 1.68, h + 2.695, t * 0.67, 0.64, 0.116, 0.64)
    }
  })
}
const roof = new T.CylinderGeometry(0.001, 0.707107, 1, 4, 1, false, Math.PI / 4).translate(0, 0.5, 0)
const colors = ['#ffdaa0', '#ffc498', '#a4d8d8', '#ffecc7', '#bddac1', '#ffb8a7', '#a1bedd']
const low = new Set([156800350, 174296414, 174296415, 174296416, 174296424, 223519347, 223519444])
const roofs = {
  174296416: '#448f87',
  223519347: '#45817e',
  223519444: '#527775',
  174296414: '#8c8f89',
  156800350: '#919491',
  174296415: '#929394',
  223519457: '#999898',
  174296424: '#655a72',
  223519320: '#e1bc93',
}
function hip(b, points, h, tint, detail) {
  const q = points.map(([x, z]) => V(x, h + 0.06, z))
  if (q[0].distanceTo(q[1]) < q[1].distanceTo(q[2])) q.push(q.shift())
  const [a, c, d, e] = q,
    start = a.clone().lerp(e, 0.5),
    end = c.clone().lerp(d, 0.5)
  const width = a.distanceTo(e),
    drop = Math.min(0.46, (width * 0.41) / start.distanceTo(end))
  const u = start.clone().lerp(end, drop),
    v = end.clone().lerp(start, drop)
  u.y = v.y = h + Math.min(width * 0.19, 2.55)
  const vertices = []
  function facet(A, B, C) {
    const normal = B.clone().sub(A).cross(C.clone().sub(A))
    for (const p of normal.y > 0 ? [A, B, C] : [C, B, A]) vertices.push(...p.toArray())
  }
  facet(a, e, u)
  facet(c, d, v)
  facet(a, c, u)
  facet(u, c, v)
  facet(e, d, v)
  facet(e, v, u)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.computeVertexNormals()
  b.add(geo, tint, 0, 0, 0, 1, 1, 1)
  if (!detail) return
  const trim = col(tint).multiplyScalar(1.38)
  for (const [A, B] of [
    [a, u],
    [e, u],
    [c, v],
    [d, v],
    [u, v],
  ])
    b.rod(trim, A.toArray(), B.toArray(), 0.077)
  for (const [A, B, C, D] of [
    [a, c, u, v],
    [e, d, u, v],
    [a, e, u, u],
    [c, d, v, v],
  ]) {
    const count = Math.ceil(A.distanceTo(B) / 0.52)
    for (let j = 1; j < count; j++) {
      const f = j / count,
        g = C === D ? 0 : clamp((f - drop) / (1 - 2 * drop), 0, 1)
      b.rod(trim, A.clone().lerp(B, f).toArray(), C.clone().lerp(D, g).toArray(), 0.027)
    }
  }
}
export function town(scene, b) {
  if (mapped) {
    pavement(b)
    grounds(b)
    for (const { p, id, n, x, z, w, d } of blocks) {
      const isMuseum = id === '134399487'
      const floors = n || (low.has(+id) ? 1 : id === '223519440' ? 2 : w * d > 370 ? 3 : w * d > 130 ? 2 : 1)
      const tint = roofs[id] || terra,
        detailed = x < 62 && Math.abs(z) < 60
      const winding = p.reduce(
        (total, [a, v], i) => total + a * p[(i + 1) % p.length][1] - v * p[(i + 1) % p.length][0],
        0,
      )
      const outline = new T.Shape(p.map(([a, v]) => new T.Vector2(a, -v)))
      const shell = new T.ExtrudeGeometry(outline, {
        depth:
          id === hotelId
            ? sideHeight + 0.1
            : id === '223519432'
              ? 4.48
              : id === '223519454'
                ? 7.88
                : isMuseum
                  ? 5.7
                  : floors * 3.4,
        bevelEnabled: false,
      }).rotateX(-Math.PI / 2)
      shell.userData.osm = id
      if (id === hotelId) shell.userData.hull = p
      const baseColor = coral(id)
        ? '#e5ebf5'
        : x - w * 0.5 >= 182 || z > 157
          ? colors[+id % colors.length]
          : low.has(+id)
            ? '#ffe3b9'
            : pick(colors)
      b.add(
        shell,
        id === '223519432'
          ? '#ffc296'
          : id === '223519454'
            ? '#edb265'
            : isMuseum
              ? '#ffcdab'
              : id === hotelId
                ? '#fff7ed'
                : id === '223519457'
                  ? '#ffcf85'
                  : baseColor,
        0,
        -0.1,
        0,
        1,
        1,
        1,
        0,
        plaster,
      )
      if (id === hotelId) {
        seasideHotel(b, hip)
        continue
      }
      if (resort(b, id, hip)) continue
      if (isMuseum) {
        hip(b, p, 5.6, '#904434', true)
        museum(b)
        continue
      }
      const cap = new T.ExtrudeGeometry(outline, { depth: 0.38, bevelEnabled: false }).rotateX(-Math.PI / 2)
      if (id === '174296424') b.add(cap, cream, 0, 3.122, 0, 1, 1, 1)
      else if (p.length === 4) hip(b, p, floors * 3.4, tint, detailed)
      else b.add(cap, tint, 0, floors * 3.4 - 0.1, 0, 1, 1, 1)
      for (let j = 0; j < p.length; j++) {
        const [a, v] = p[j],
          [u, k] = p[(j + 1) % p.length],
          L = Math.hypot(u - a, k - v)
        // Build along the source wall, independently of the polygon winding.
        const bays = Math.floor(L / 2.95),
          edge = Math.atan2(v - k, u - a) + (winding > 0 ? pi : 0),
          H = floors * 3.4
        b.local((a + u) / 2, 0, (v + k) / 2, edge, () => {
          if (coral(id)) {
            for (let f = 0; f < 10; f++) {
              b.box(cream, 0, f * 3.4 + 0.12, 0, L + 0.21, 0.16, 0.51)
              for (let i = 0; i < Math.max(1, bays); i++) {
                const w = L / Math.max(1, bays),
                  X = -L / 2 + (i + 0.5) * w
                b.box('#54728a', X, 1.8 + 3.4 * f, 0.012, w * 0.72, 2.4, 0.22, 0, windows)
                b.box(cream, X, 1.8 + 3.4 * f, 0.18, 0.086, 2.4, 0.12)
              }
            }
            return
          }
          if (id === '223519457' && L > 6 && (Math.sin(edge) < -0.8 || Math.cos(edge) > 0.8))
            coastalCanopy(b, L, H)
          b.box(umber, 0, H - 0.1, 0, L + 0.38, 0.21, 0.56)
          b.box(tint, 0, H + (p.length === 4 ? 0.03 : 0.27), 0, L + 0.25, 0.17, 0.51)
          b.box(stone, 0, 0.24, 0, L + 0.14, 0.51, 0.19)
          b.box(trim, -L * 0.5, H * 0.5, 0, 0.28, H, 0.32)
          for (let f = 0; f < floors; f++) {
            const y = f * 3.4 + 1.86
            b.box(trim, 0, y + 1.18, 0, L + 0.24, 0.19, 0.31)
            for (let i = 0; i < bays; i++) {
              const X = ((i + 0.5) / bays - 0.5) * L
              if (detailed && !f) {
                if (Math.sin(edge) < -0.8 && i === Math.floor(bays / 2) && L > 5) {
                  b.box(trim, X, 1.42, 0, 1.66, 2.77, 0.29)
                  b.box(umber, X, 1.36, 0.157, 1.38, 2.68, 0.1)
                  for (const a of [-1, 1]) {
                    b.box(glass, X + a * 0.315, 1.96, 0.21, 0.53, 1.03, 0.04, 0, windows)
                    b.box('#aa5935', X + a * 0.315, 0.74, 0.21, 0.53, 1.06, 0.04)
                    b.rod(umber, [X + a * 0.85, 2.12, 0.12], [X + a * 0.85, 2.73, 1.02], 0.047)
                  }
                  b.box(tint, X, 2.86, 0.55, 2.1, 0.18, 1.28, [0.16, 0, 0])
                  b.box(stone, X, 0.08, 0.51, 1.93, 0.19, 1.13)
                  continue
                }
                b.local(X, 0, 0.033, 0, () => facade(b, y, low.has(+id), j, i))
              }
              b.box(trim, X, y, 0, 1.66, 2.01, 0.19)
              b.box(glass, X, y, 0, 1.36, 1.77, 0.25, 0, windows)
              b.box(cream, X, y, 0, 0.077, 1.82, 0.31)
              b.box(cream, X, y + 0.39, 0, 1.52, 0.077, 0.32)
              b.box(stone, X, y - 0.94, 0, 1.74, 0.12, 0.43)
              if (f > 0 && i % 3 === 1 && L > 8) {
                b.box(cream, X, y - 1.11, 0, 2.48, 0.21, 1.84)
                for (const dir of [-1, 1]) {
                  b.box(iron, X, y - 0.26, 0.83 * dir, 2.44, 0.075, 0.09)
                  b.box('#518047', X, y - 0.47, 0.83 * dir, 2.09, 0.29, 0.26)
                  for (let q = -4; q <= 4; q++)
                    b.box(iron, X + q * 0.29, y - 0.68, 0.83 * dir, 0.043, 0.79, 0.055)
                }
              }
            }
          }
        })
      }
    }
    const slab = new T.ExtrudeGeometry(new T.Shape(cafeCanopy.map(([x, z]) => new T.Vector2(x, -z))), {
      depth: 0.24,
      bevelEnabled: false,
    }).rotateX(-pi / 2)
    b.add(slab, '#f1deb2', 0, 3.21, 0, 1, 1, 1)
    for (const i of [0, 2]) {
      const [x, z] = cafeCanopy[i],
        [a, d] = cafeCanopy[i + 1]
      for (let j = 0; j <= 4; j++)
        b.box('#ece3d1', x + ((a - x) * j) / 4, 1.65, z + ((d - z) * j) / 4, 0.2, 3.45, 0.2)
      b.rod(umber, [x, 3.33, z], [a, 3.33, d], 0.12)
    }
    return
  }
  villa(b, ...site.cottage, 8.66, 7.36, 1, '#ffe4b9', true, true)
  for (let z = -145; z <= 145; z += 13) {
    const x = road(z)
    villa(b, x + 12.6, z, rand(8, 10), rand(8, 10), rand() > 0.32 ? 2 : 3, pick(colors), Math.abs(z) < 66)
    if (z < -15 || z > 32)
      villa(
        b,
        Math.max(x - 9.85, 4.62 + Math.max(garden(z - 5), garden(z + 5), garden(z))),
        z,
        6.6,
        8.4,
        rand() > 0.7 ? 2 : 1,
        pick(colors),
        Math.abs(z) < 47,
      )
  }
  for (let z = -130; z < 137; z += 26) {
    const x = road(z) + rand(29, 35),
      h = rand(11, 17)
    b.box(cream, x, h / 2, z, 12, h, 21)
    b.box('#ffedc8', x, h, z, 13, 0.44, 22)
    for (let y = 1; y < h - 2; y += 3) {
      b.box('#ffe4c5', x - 6, y, z, 2.6, 0.284, 20)
      for (let t = -9; t <= 9; t += 2.32) {
        b.box(glass, x - 6, y + 1.26, z + t, 0.143, 2, 1.53, 0, windows)
        b.box(stone, x - 7.03, y + 0.618, z + t, 0.157, 0.835, 2.18)
      }
    }
  }
  for (let x = 68; x < 210; x += 16)
    for (let z = -180; z <= 185; z += 17) {
      const X = x + Math.max(0, axis(z)),
        h = rand(4, 17)
      b.box(pick(colors), X, h * 0.5, z, 12, h, 11)
      b.add(roof, terra, X, h, z, 13, 2.65, 12)
      for (let y = 2; y < h; y += 3) b.box('#626575', X - 6, y, z, 0.125, 1.36, 9)
    }
}
