import { T, pi, cream, stone, iron, texture } from './kit.js'
import { windows } from './lights.js'
import { frontBlock, sideBlock, frontHeight, sideHeight, entrance, veranda } from './krepost.js'

const ivory = '#f8e7d2',
  cocoa = '#976254',
  bronze = '#684537',
  silver = '#a3a4a5',
  wine = '#903547'
const pitch = frontHeight / 5
const panels = new T.MeshPhongMaterial({
  map: texture(128, (ctx, n) => {
    ctx.fillStyle = '#fffcf9'
    ctx.fillRect(0, 0, n, n)
    ctx.strokeStyle = '#c2b5ae'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) ctx.strokeRect(i * 32, j * 32, 32, 32)
  }),
  shininess: 13,
  specular: 0x130e09,
})
function pane(b, x, y, w, h, depth = 0.12) {
  b.box('#fffcf7', x, y, depth, w, h, 0.115)
  b.box('#385264', x, y, depth + 0.065, w - 0.14, h - 0.15, 0.035, 0, windows)
  b.box(cream, x + 0.12 * w, y, depth + 0.1, 0.061, h, 0.065)
  b.box(cream, x, y + h * 0.28, depth + 0.102, w, 0.047, 0.048)
  b.box(stone, x, y - h / 2, depth + 0.076, w + 0.09, 0.07, 0.29)
}
// Tangential segments trace a shallow bow in local facade space.
function arc(b, width, base, bulge, fn) {
  const at = (t) => [width * (t - 0.5), base + bulge * 4 * t * (1 - t)]
  for (let i = 0; i < 10; i++) {
    const [x, z] = at(i / 10),
      [u, v] = at((i + 1) / 10)
    b.local((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x), () =>
      fn(Math.hypot(u - x, v - z) + 0.015, i),
    )
  }
}
const curvedSlabs = new Map()
function balcony(b, w, rounded, tone) {
  const depth = rounded ? 1.32 : 1.04
  const edge = rounded ? depth * 0.54 : depth
  if (rounded) {
    if (!curvedSlabs.has(w)) {
      const shape = new T.Shape()
      shape.moveTo(-w / 2, 0)
      for (let i = 0; i <= 10; i++) {
        const t = i / 10
        shape.lineTo(w * (t - 0.5), -edge - (depth - edge) * 4 * t * (1 - t))
      }
      shape.lineTo(w / 2, 0)
      curvedSlabs.set(w, new T.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: false }).rotateX(-pi / 2))
    }
    b.add(curvedSlabs.get(w), cream, 0, -0.045, 0, 1, 1, 1)
  } else b.box(cream, 0, 0.03, depth / 2, w, 0.15, depth)
  for (const a of [-1, 1]) b.box(tone, a * (w / 2 - 0.056), 0.512, edge * 0.5, 0.111, 0.98, edge)
  const screen = (l) => {
    b.box(tone, 0, 0.522, 0, l, 0.96, 0.145)
    b.box(cream, 0, 1.008, 0, l, 0.052, 0.17)
    b.box(silver, 0, 1.17, 0, l, 0.046, 0.054)
  }
  if (rounded) {
    arc(b, w, depth * 0.54, depth * 0.46, (l, i) => {
      screen(l)
      if (i % 3 === 0) b.cyl(silver, 0, 1.07, 0, 0.023, 0.24)
    })
  } else {
    b.local(0, 0, depth, 0, () => screen(w))
    for (const a of [-1, 0, 1]) b.cyl(silver, a * (w / 2 - 0.05), 1.08, depth, 0.021, 0.19)
  }
}
// Rounded stair bay at the intersection. The fifth floor is an open loggia.
function corner(b, L) {
  const H = sideHeight
  b.box(cream, 0, H / 2, 0.095, L, H, 0.21)
  arc(b, L, 0.19, 0.68, (w, i) => {
    b.box(ivory, 0, H / 2, 0, w, H, 0.25)
    for (let j = 1; j < 20; j++) b.box('#cebba7', 0, (j * H) / 20, 0.127, w, 0.02, 0.018)
    b.box(cream, 0, H, 0.05, w, 0.19, 0.52)
    for (let y of [0.24, 0.46, 0.68, 0.9, 1.08]) b.box(silver, 0, H + y, 0.24, w, 0.045, 0.045)
    if (i % 3 === 0) b.cyl(cream, 0, H + 1.54, 0.21, 0.062, 3.04)
    b.box(cream, 0, frontHeight, 0.09, w, 0.17, 1.62)
    b.box(cocoa, 0, 0.36, 0.04, w, 0.73, 0.22)
  })
  for (let i = 0; i < 4; i++)
    for (let a of [-1, 1])
      b.local(a * L * 0.341, pitch * i, 0.553, a * 0.48, () => pane(b, 0, 1.72, 0.84, 1.46, 0.185))
  pane(b, 0, H + 1.52, 2.4, 2.69, 0.13)
  b.box(cream, 0, frontHeight + 0.16, 0.35, L + 1.41, 0.2, 2.63)
}
function frontage(b, L, kind) {
  const side = kind === 'side',
    court = kind === 'court',
    front = kind === 'street'
  const H = side ? sideHeight : frontHeight
  const bays = Math.max(1, Math.round(L / (court ? 4.1 : 3.64))),
    step = L / bays
  b.box(side ? '#fffefa' : ivory, 0, H / 2, 0.012, L, H, 0.109)
  b.box(bronze, 0, 0.25, 0.04, L, 0.52, 0.13)
  b.box(cream, 0, H - 0.035, 0.316, L + 0.14, 0.206, side ? 1.49 : 1.79)
  for (let f = 0; f < (side ? 4 : 5); f++) {
    for (let i = 0; i < bays; i++)
      b.local((i + 0.5) * step - L * 0.5, f * pitch, 0, 0, () => {
        const end = (kind === 'end' && i === 0) || (front && i === bays - 1)
        const loggia = (front || kind === 'end' || kind === 'porch') && f > 0
        const round = (kind === 'porch' && i % 2 === 1) || (side && i === bays - 1 && f > 0)
        if (!front && !court && !side && !loggia && L < 5) return
        if (kind === 'porch' && !f && i === bays - 1) return
        const wide = loggia || round
        b.box(
          (end && f > 2) || (f === 4 && !court) ? cocoa : side ? '#fcfcff' : ivory,
          0,
          pitch / 2,
          0.054,
          step - 0.012,
          pitch - 0.012,
          0.079,
          0,
          panels,
        )
        if (end && f === 3) {
          b.box(cocoa, 0, 1.64, 0.52, step - 0.05, 3.27, 1.04, 0, panels)
          b.cyl('#244151', 0, 1.76, 1.058, 0.742, 0.092, 0.742, 40, [pi / 2, 0, 0], windows)
          b.hoop(cream, 0, 1.76, 1.116, 0.74, 0.74, 0.05, 0, 36)
          return
        }
        pane(b, 0, wide ? 1.49 : 1.77, Math.min(step - 0.49, wide ? 2.45 : 1.53), wide ? 2.47 : 1.62)
        if (wide) balcony(b, step - 0.033, round, side ? '#fffdf9' : round || end ? cocoa : '#debfa8')
        if (loggia && f === 3 && !end) {
          b.box('#b88758', 0, 2.7, 0.79, step - 0.15, 0.057, 1.47, [0.2, 0, 0])
          for (let a of [-1, 1])
            b.rod(iron, [a * (step / 2 - 0.17), 2.02, 0.16], [a * (step / 2 - 0.17), 2.61, 1.25], 0.019)
        }
      })
  }
}
function arcade(b) {
  const [a, d] = veranda[0],
    [u, v] = veranda[1]
  const len = Math.hypot(a - u, d - v)
  b.local((a + u) / 2, 0, (d + v) / 2, Math.atan2(d - v, u - a), () => {
    b.box(wine, 0, 3.31, 1.26, len, 0.16, 2.81)
    b.box(cream, 0, 3.129, 2.62, len, 0.2, 0.17)
    b.box('#dcbda0', -2, 0.205, 1.25, len - 4, 0.44, 2.58)
    const span = (len - 4) / 8
    for (let i = 0; i <= 8; i++) {
      const x = -len / 2 + 0.18 + i * span
      b.cyl(cream, x, 1.61, 2.41, 0.089, 3.24)
      if (i === 8) continue
      for (const h of [1.32, 0.48, 2.84]) b.box(cream, x + span / 2, h, 2.41, span, 0.052, 0.056)
      for (let j = 0; j < 4; j++)
        for (const r of [-1, 1]) {
          const X = x + (j * span) / 4
          b.rod(cream, [X, 0.9 + 0.38 * r, 2.4], [X + span / 4, 0.9 - 0.38 * r, 2.4], 0.021)
        }
    }
  })
  b.local(entrance[0], 0, entrance[1], 0.013, () => {
    b.box(bronze, 0, 1.74, 0.147, 3.54, 2.69, 0.22)
    for (let a of [-1, 1]) pane(b, a * 0.73, 1.78, 1.42, 2.4, 0.267)
    for (let i = 0; i < 4; i++)
      b.box(stone, 0, i * 0.135 + 0.073, 1.27 - i * 0.135, 3.58, 0.15, 2.46 - i * 0.27)
    for (let a of [-1, 1]) {
      b.cyl(cream, a * 1.71, 1.63, 2.36, 0.087, 3.27)
      b.rod(silver, [a * 1.55, 1.4, 1.44], [a * 1.55, 0.91, 2.47], 0.035)
      b.rod(silver, [a * 1.55, 0.91, 2.47], [a * 1.55, 0.082, 2.47], 0.029)
    }
    b.cyl(wine, 0, 3.22, 2.13, 1.91, 0.236, 1.91, 36)
    b.cyl(cream, 0, 3.068, 2.13, 1.921, 0.071, 1.921, 36)
  })
}

function onEdge(b, outline, j, draw) {
  const [x, z] = outline[j],
    [u, v] = outline[(j + 1) % outline.length]
  b.local((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x) + pi, () => draw(Math.hypot(u - x, v - z)))
}

export function seasideHotel(b, hip) {
  const upper = new T.ExtrudeGeometry(new T.Shape(frontBlock.map(([x, z]) => new T.Vector2(x, -z))), {
    depth: pitch,
    bevelEnabled: false,
  }).rotateX(-pi / 2)
  upper.userData.hull = frontBlock
  b.add(upper, '#c7a290', 0, sideHeight, 0, 1, 1, 1)
  // Clockwise in plan, starting from the seaward end. The junction of the
  // two wings is an interior wall and must not receive balconies.
  for (const [j, kind] of [
    'court',
    'court',
    'court',
    null,
    'end',
    'corner',
    'street',
    'recess',
    'porch',
  ].entries()) {
    if (!kind) continue
    onEdge(b, frontBlock, j, (L) => (kind === 'corner' ? corner(b, L) : frontage(b, L, kind)))
  }
  for (const j of [0, 1, 2]) onEdge(b, sideBlock, j, (L) => frontage(b, L, 'side'))
  b.box('#dcc5a7', 32.6, -0.015, -35.62, 25.9, 0.073, 3.15, 0.013)
  b.box('#dfc7a6', 73.45, -0.018, -42.33, 2.69, 0.062, 14.06)
  arcade(b)
  hip(b, sideBlock, sideHeight, '#315273', true)
  // Main roof, the raised strip along the rear and the open seaward deck.
  hip(
    b,
    [
      [44.5, -48.05],
      [72, -48.24],
      [72.16, -35.13],
      [44.64, -34.85],
    ],
    frontHeight,
    wine,
    true,
  )
  hip(
    b,
    [
      [24.35, -47.72],
      [44.5, -48.05],
      [44.6, -42.25],
      [20.15, -41.99],
    ],
    frontHeight,
    wine,
    true,
  )
  b.local(32.45, frontHeight, -39.62, 0.013, () => {
    b.box('#dbc4a2', 0, 0.046, 0, 24.8, 0.12, 5.13)
    for (const z of [-2.56, 2.52]) {
      b.box(cream, 0, 0.373, z, 24.9, 0.63, 0.156)
      b.box(silver, 0, 0.978, z, 24.9, 0.056, 0.055)
      for (let i = -12; i <= 12; i++) b.cyl(silver, i, 0.815, z, 0.024, 0.33)
    }
    b.box(cream, -12.39, 0.51, 0, 0.18, 0.99, 5.12)
    for (let i = 0; i < 4; i++) b.box('#c59166', -9 + 5.73 * i, 0.128, 0, 0.043, 0.018, 4.87)
  })
  for (const x of [49, 57, 65]) {
    b.box(cream, x, frontHeight + 1.57, -42.5, 0.84, 3.15, 0.85)
    b.box(bronze, x, frontHeight + 3.18, -42.5, 0.95, 0.124, 1)
  }
}
