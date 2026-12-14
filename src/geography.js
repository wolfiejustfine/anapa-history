import { lines, footprints } from './map-data.js'
export const mapped = new URLSearchParams(globalThis.location?.search).get('layout') !== 'art'
// Coordinates are measured on the local, 35° rotated plane. Curves are parameterized by z.
function trace(...ids) {
  return along(ids.flatMap((id) => lines[id]))
}
export const boundary = along(lines[115643485].slice(0, 14))
function along(raw) {
  const points = raw.sort((a, b) => a[1] - b[1])
  return (z) => {
    let i = 1
    if (z <= points[0][1]) return points[0][0]
    while (i < points.length && points[i][1] < z) i++
    if (i === points.length) return points.at(-1)[0]
    const [x0, z0] = points[i - 1],
      [x1, z1] = points[i]
    return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0)
  }
}
export const alignment = trace(46844613, 174295379),
  rim = trace(125813146),
  waterline = trace(400800619, 400800611),
  lechebnaya = trace(38627134)
export const blocks = footprints.map(([id, n, p]) => {
  let xs = p.map((a) => a[0]),
    zs = p.map((a) => a[1]),
    a = Math.min(...xs),
    b = Math.max(...xs),
    l = Math.min(...zs),
    r = Math.max(...zs)
  return { id, n, p, x: (a + b) * 0.5, z: (l + r) * 0.5, w: b - a, d: r - l }
})

export { lines }
// Additional covered part seen beyond the OSM polygon of 2A. Visual estimate, separate from the building database.
export const cafeCanopy = [
  [10.31, 29.63],
  [22.7, 29.21],
  [23.09, 39.6],
  [10.7, 40.02],
]
export const campus = lines[290305100]
export const roads = [
  ...[38627134, 174296421, 178542523, 174295376, 174295377, 174296428, 223956604, 112785156].map((id) => [
    id,
    id === 38627134 ? 7 : 5.8,
  ]),
  ...[290305098, 290305099].map((id) => [id, 2.7]),
  ...[
    174296433, 178313509, 223567953, 223567974, 1457507552, 1457529313, 1457529314, 1457529315, 1457533329,
  ].map((id) => [id, 1.8]),
].map(([id, width]) => ({ id, width, p: lines[id] }))
export const names = {
  174296424: '2А',
  223519320: '1А',
  156800350: '2',
  134399487: 'Музей',
  177895180: 'Батискаф',
  223519432: 'Санаторий',
}
const segments = roads.flatMap(({ p, width }) =>
  p.slice(1).map(([x, z], i) => {
    const [a, b] = p[i],
      u = x - a,
      v = z - b
    return { a, b, u, v, d: u * u + v * v, w: width / 2 }
  }),
)
export const coral = (id) => id === '743799865' || id === '652874961'
export function occupied(x, z) {
  if (!mapped) return false
  if (x > 9 && x < 25 && z > 27 && z < 41) return true
  if (
    blocks.some(
      (b) => !coral(b.id) && Math.abs(x - b.x) < b.w * 0.5 + 1.35 && Math.abs(z - b.z) < b.d * 0.5 + 1.35,
    )
  )
    return true
  return segments.some(({ u, v, a, b, d, w }) => {
    const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / d))
    return (x - a - t * u) ** 2 + (z - b - t * v) ** 2 < (w + 1.15) ** 2
  })
}
export function sideStreets(b) {
  for (const { p, width, id } of roads) {
    const main = width > 4
    for (let j = 1; j < p.length; j++) {
      const [x, z] = p[j - 1],
        [a, d] = p[j],
        len = Math.hypot(a - x, d - z),
        angle = Math.atan2(z - d, a - x)
      if (main) b.box('#dec1a1', (x + a) / 2, -0.057, (z + d) / 2, len + 0.04, 0.033, width + 2.4, angle)
      b.box(
        main ? '#716876' : width > 2 ? '#c5ad93' : '#e5cdaa',
        (x + a) / 2,
        main ? -0.046 : width > 2 ? -0.054 : -0.059,
        (z + d) / 2,
        len + 0.06,
        0.052,
        width,
        angle,
      )
    }
  }
  // The enclosure is independent of the walking boundary. Leave an opening towards Krepostnaya.
  for (let i = 1; i < campus.length; i++) {
    const [x, z] = campus[i - 1],
      [a, d] = campus[i]
    if (i === 8) continue
    const n = Math.ceil(Math.hypot(a - x, d - z) / 2.8)
    for (let j = 0; j < n; j++) {
      const f = (j + 0.5) / n,
        X = x + (a - x) * f,
        Z = z + (d - z) * f
      if (Math.abs(X - 29.6) < 2.7 && Z < -21) continue
      b.local(X, 0, Z, Math.atan2(z - d, a - x), () => {
        const w = Math.hypot(a - x, d - z) / n
        b.box('#dcc5ad', 0, 0.21, 0, w, 0.42, 0.23)
        b.box('#eee1cb', -w / 2, 0.83, 0, 0.26, 1.69, 0.26)
        b.box('#c3a78a', -w / 2, 1.658, 0, 0.344, 0.128, 0.344)
        b.box('#ffebcc', -w / 2, 1.76, 0, 0.363, 0.072, 0.363)
        b.ball('#8b6952', -w / 2, 1.88, 0, 0.099)
        b.box('#fae3c2', 0, 0.405, 0, w, 0.085, 0.29)
        for (let y of [0.5, 1.46]) b.box('#3e4345', 0, y, 0, w, 0.066, 0.094)
        for (let k = 1; k < 14; k++) b.box('#3e4345', w * (k / 14 - 0.5), 1, 0, 0.034, 1.09, 0.043)
      })
    }
  }
}
