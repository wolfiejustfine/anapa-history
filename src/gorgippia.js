import { T, pi, cream, gold, iron, texture } from './kit.js'
import { seeded, rand, pick } from './site.js'
import { enclosure, dig } from './antique-data.js'
import { cx, cz, turn, ground, siteUV, worldSite } from './antique-path.js'
import { light, seat, pine, plant, passengers } from './port-park.js'
import { russianGates } from './russian-gates.js'

const stones = ['#edcd96', '#f4e3bf', '#a79279', '#978274', '#c5b495', '#c79a65', '#d0b38b']
function paving() {
  const map = texture(512, (g, n) => {
    g.fillStyle = '#aa8971'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 20; j++)
      for (let i = -1; i < 10; i++) {
        g.fillStyle = pick(['#ebc596', '#ffe6c1', '#ebc69e', '#efdbb4', '#f3d9ae'])
        g.fillRect(i * 51.2 + (j % 2) * 25.6, j * 25.6, 49.8, 24.4)
      }
    for (let i = 0; i < 19000; i++) {
      g.fillStyle = '#6941211a'
      g.fillRect(rand(0, n), rand(0, n), 2, 2)
    }
  })
  map.repeat.setScalar(0.23)
  return new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.21, shininess: 3 })
}
function terrace(b) {
  const ring = (arr) => arr.map(([u, v]) => new T.Vector2(u, -v))
  const shape = new T.Shape(
    ring([
      [-204, -88],
      [-190, -92],
      [-28, -94],
      [-20, -92],
      [5, -69],
      [67, -59],
      [71, 74],
      [-110, 73],
      [-203, 13],
    ]),
  )
  const pit = dig.slice(0, -1).map((p) => siteUV(...p))
  shape.holes.push(new T.Path(ring(pit)))
  const mesh = new T.ExtrudeGeometry(shape, { depth: 6, bevelEnabled: false }).rotateX(-pi / 2)
  mesh.userData.plan = shape.getPoints().map((v) => worldSite(v.x, -v.y))
  b.add(mesh, '#fffdf9', 0, -6, 0, 1, 1, 1, 0, paving())
  const floor = new T.ExtrudeGeometry(new T.Shape(ring(pit)), { depth: 5, bevelEnabled: false }).rotateX(
    -pi / 2,
  )
  const soil = texture(512, (g, n) => {
    g.fillStyle = '#beac82'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 2400; i++) {
      const x = rand(0, n),
        y = rand(0, n),
        r = rand(0.8, 15)
      g.fillStyle = pick(['#71543126', '#71633344', '#eee9c029', '#96953142'])
      g.beginPath()
      g.arc(x, y, r, 0, 2 * pi)
      g.fill()
    }
  })
  soil.repeat.setScalar(0.112)
  b.add(
    floor,
    '#fff3db',
    0,
    -6,
    0,
    1,
    1,
    1,
    0,
    new T.MeshPhongMaterial({ map: soil, bumpMap: soil, bumpScale: 0.44, shininess: 1 }),
  )
}
function fence(b) {
  const post = (x, z) => {
    b.box('#ead2ab', x, 0.95, z, 0.46, 1.96, 0.46)
    b.box(cream, x, 1.98, z, 0.59, 0.133, 0.59)
    b.ball('#e8c590', x, 2.13, z, 0.127)
  }
  const ring = enclosure.map((p) => siteUV(...p))
  function piece([x, z], [a, d]) {
    const len = Math.hypot(a - x, d - z),
      count = Math.ceil(len / 4.6)
    b.local(x, 0, z, Math.atan2(z - d, a - x), () => {
      b.box('#ccaf8d', len / 2, 0.158, 0, len, 0.344, 0.34)
      for (let h of [0.39, 1.38, 1.63]) b.box(iron, len / 2, h, 0, len, 0.048, 0.052)
      for (let j = 0; j < count; j++) {
        post((j * len) / count, 0)
        for (let i = 1; i < 18; i++) {
          const X = ((j + i / 18) * len) / count
          b.box('#353640', X, 1.018, 0, 0.033, 1.37, 0.033)
          if (i % 2) b.cyl(iron, X, 1.73, 0, 0.064, 0.175, 0.006, 5)
        }
      }
    })
  }
  for (let i = 1; i < ring.length; i++) {
    if (i === 2) {
      piece([-86.82, -80.18], ring[2])
    } else if (i === 1) piece(ring[0], [-93.19, -80.05])
    else piece(ring[i - 1], ring[i])
  }
  // Leave both gate leaves folded back into the yard.
  b.local(-90, 0.03, -80.11, pi, () => {
    for (const k of [-1, 1]) {
      b.box('#ffffec', k * 3.13, 1.68, 0, 0.83, 3.43, 0.89)
      b.box(cream, k * 3.13, 3.38, 0, 1.01, 0.22, 1.05)
      b.box('#aa4e2f', k * 3.13, 2.09, 0.456, 0.672, 0.926, 0.073)
      for (let i = 0; i < 6; i++)
        b.box('#ffdc83', k * 3.13, 2.36 - i * 0.104, 0.507, i === 0 ? 0.35 : 0.49, 0.023, 0.019)
      b.cyl('#ad4b27', k * 3.13, 3.068, 0.46, 0.39, 0.092, 0.39, 28, [pi / 2, 0, 0])
      b.hoop(gold, k * 3.13, 3.066, 0.52, 0.345, 0.345, 0.032)
      b.local(2.69 * k, 0, 0, -0.32 * k, () => {
        for (let j = 0; j <= 12; j++) b.cyl(iron, 0, 1.22, -j * 0.186, 0.027, 2.41)
        for (let h of [0.13, 0.69, 1.83, 2.31]) b.box(iron, 0, h, -1.12, 0.093, 0.069, 2.32)
        for (let j = 0; j < 6; j++) b.hoop(iron, 0, 1.23, -0.187 - j * 0.372, 0.17, 0.48, 0.019, pi / 2)
      })
    }
    const map = texture(1024, (g, n) => {
      g.translate(n / 2, n * 0.52)
      g.scale(1, 6.1)
      g.font = 'bold 119px Georgia'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.lineWidth = 7
      g.strokeStyle = '#642b1b'
      g.fillStyle = '#ffd186'
      g.strokeText('ГОРГИППИЯ', 0, 0, 989)
      g.fillText('ГОРГИППИЯ', 0, 0, 989)
    })
    const material = new T.MeshPhongMaterial({
      map,
      transparent: true,
      side: T.DoubleSide,
      alphaTest: 0.25,
    })
    b.add(new T.PlaneGeometry(1, 1), cream, 0, 3.685, 0.094, 5.08, 0.88, 1, 0, material)
    for (const y of [2.67, 2.8, 3.49, 3.61]) {
      const p = []
      for (let i = -6; i <= 6; i++) p.push([i * 0.47, y + 0.57 * (1 - (i * i) / 36), 0])
      b.curve('#42312a', p, 0.034)
    }
    for (let i = -6; i <= 6; i++) b.box(iron, 0.44 * i, 3.48 - (0.48 * i * i) / 36, 0, 0.032, 0.827, 0.048)
  })
}
function masonry(b, x, z, len, n, material, angle = 0) {
  b.local(x, -1, z, angle, () => {
    b.box('#6b604b', len / 2, 0.071, 0, len, 0.17, 0.8)
    b.ao(len / 2, 0, len * 1.35, 2.35, 0.037)
    for (let row = 0; row < n; row++) {
      for (let start = 0; start < len - 0.06; ) {
        const w = Math.min(len - start, rand(0.43, 1.06))
        if (row < n - 1 || rand() < 0.78) {
          b.box(
            pick(stones),
            start + w / 2,
            row * 0.289 + 0.171,
            rand(-0.076, 0.076),
            w - 0.018,
            rand(0.26, 0.37),
            rand(0.62, 0.85),
            [rand(-0.115, 0.115), rand(-0.14, 0.14), rand(-0.092, 0.092)],
            material,
          )
          if (row === n - 1 && rand() > 0.43)
            b.rock(pick(stones), start + w / 2, n * 0.29, 0, w * 0.51, 0.17, 0.38, rand(0, pi))
        }
        start += w
      }
    }
  })
}
function excavation(b) {
  const map = texture(128, (g, n) => {
    g.fillStyle = '#f6eadf'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 5400; i++) {
      g.fillStyle = i % 3 ? '#5c412630' : '#ffffffae'
      g.fillRect(rand(0, n), rand(0, n), rand(0.4, 4), rand(0.5, 4))
    }
  })
  const material = new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.21, shininess: 1 })
  // Low walls are an interpretation. The polygon and its retaining wall follow OSM.
  for (const [x, z, len] of [
    [-158, -29, 128],
    [-159, -17, 128],
    [-158, -39, 117],
    [-159, -49, 55],
    [-158, -57, 53],
  ]) {
    for (let a = x; a < x + len - 3; ) {
      const w = Math.min(x + len - a, rand(5, 14))
      masonry(b, a, z, w, Math.floor(rand(2, 6)), material, 0.018)
      a += w + rand(0.55, 2)
    }
  }
  for (const [z, len, end] of [
    [-17.5, 11, -29],
    [-39.4, 8, -39],
    [-49, 9, -104],
    [-57, 7, -105],
  ]) {
    for (let a = -158; a < end; a += rand(5.2, 12.6))
      masonry(b, a, z, len, Math.floor(rand(2, 6)), material, z === -17.5 ? pi / 2 : -pi / 2)
  }
  for (let i = 0; i < 95; i++)
    for (let j = 0; j < 4; j++)
      b.box(
        pick(stones),
        -157 + i * 1.3,
        -0.89,
        -36.65 + j * 1.16,
        1.27,
        rand(0.18, 0.34),
        1.13,
        rand(-0.045, 0.045),
      )
  for (let i = 0; i < 460; i++) {
    const x = rand(-159, -30),
      z = rand(-37, -16)
    if (z < -31) continue
    b.rock(pick(stones), x, -0.97, z, rand(0.09, 0.47), rand(0.09, 0.29), rand(0.09, 0.29), i)
  }
  for (const [x, z] of [
    [-111, -42],
    [-97, -42],
    [-71, -45],
    [-121, -34],
    [-136, -33],
    [-73, -28],
  ]) {
    const h = rand(0.86, 2.86)
    b.box(cream, x, -0.74, z, 1.34, 0.51, 1.34)
    b.cyl('#f7deb3', x, -0.36, z, 0.569, 0.24, 0.46, 22)
    b.cyl('#ead3b1', x, h / 2 - 0.28, z, 0.413, h, 0.364, 22)
    b.cyl('#fff4d8', x, h - 0.26, z, 0.47, 0.13, 0.47, 22)
  }
  for (let j = 0; j < 6; j++) {
    const x = -126 + j * 4.42
    for (let z of [-71, -65]) b.cyl(iron, x, 1.71, z, 0.086, 3.42)
    if (j < 5) b.box('#ede5ce', x + 2.21, 3.41, -68, 4.43, 0.163, 7.77, [0.115, 0, 0])
  }
  for (let i = 0; i <= 30; i++) b.cyl(iron, -111 + i * 0.76, 0.54, -45, 0.035, 1.05)
  for (let y of [0.5, 1.034]) b.box('#63452d', -99.6, y, -45, 22.94, 0.075, 0.088)
}
function exhibit(b) {
  passengers(
    b,
    [
      [-125, -62, -106, -62, 5],
      [-84, -46, -63, -46, 6],
      [-46, -48, -36, -53, 3],
      [8, -1, 38, -1, 6],
      [-40, 5, -72, 5, 4],
      [-87, -61, -87, -70, 2],
    ],
    0,
  )
  for (let i = 0; i < 230; i++) {
    const x = rand(-156, -38),
      z = pick([-18, -30, -16, -28, -40, -38]) + rand(-0.8, 0.8)
    for (let k = 0; k < 6; k++) {
      const a = rand(0, 2 * pi)
      b.rod(
        pick(['#929638', '#7e8436', '#bfab47']),
        [x, -1, z],
        [x + 0.22 * Math.cos(a), rand(-0.86, -0.52), z + 0.22 * Math.sin(a)],
        0.052,
        0.005,
        4,
      )
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = -125 + i * 2.83
    b.box('#c3a781', x, 0.21, -67.4, 1.56, 0.42, 1.54)
    const col = pick(['#ba5730', '#e28852', '#9b4026', '#d87647'])
    b.local(
      x,
      0.42,
      -67.4,
      0,
      () => {
        b.cyl(col, 0, 0.43, 0, 0.136, 0.86, 0.446, 18)
        b.cyl(col, 0, 0.963, 0, 0.446, 0.223, 0.171, 18)
        b.cyl(col, 0, 1.211, 0, 0.17, 0.308, 0.181, 18)
        b.cyl('#7d3827', 0, 1.36, 0, 0.212, 0.08, 0.23, 18)
        b.cyl('#381c11', 0, 1.402, 0, 0.151, 0.022, 0.15, 18)
        for (let j of [-1, 1]) b.hoop(col, j * 0.282, 1.068, 0, 0.146, 0.241, 0.037)
      },
      rand(0.76, 1.19),
    )
  }
  for (let i = 0; i < 26; i++) {
    const u = -14 - i * 2.35,
      v = rand(8, 13.2)
    if (u < -21 || u > -16) pine(b, u, 0, v, rand(6.7, 11.8), i % 4 === 0)
  }
  for (let i = 0; i < 12; i++) {
    const v = rand(19, 52)
    pine(b, rand(-9, 6), 0.072, v, rand(6.2, 12.4), i % 4 === 0)
  }
}
function grounds(b) {
  for (let side of [-1, 1]) {
    b.box('#8a9e3e', 26, 0.025, side * 33, 65, 0.112, 48)
    for (let i = 0; i < 40; i++) {
      const x = rand(-5, 47),
        z = side * rand(11, 54)
      if (z > 0 && x > 27) continue
      pine(b, x, 0.081, z, rand(5, 15), i % 7 === 1)
    }
    for (let i = 0; i < 33; i++)
      b.rock(
        pick(['#5e8833', '#80a426', '#618334']),
        -6.3,
        0.52,
        side * (10 + i * 1.17),
        1,
        0.82,
        1.08,
        i,
        true,
      )
    for (let j = 0; j < 4; j++) plant(b, -7.42, 0.09, side * (8.6 + j * 1.71), 0.789)
    for (let a of [9, 20, 33]) light(b, a, 0, side * 8.15)
    for (let a of [10, 23, 37, 48]) seat(b, a, 0, side * 8.71, (side * pi) / 2)
  }
  for (let i = 0; i < 18; i++) {
    let x = -27 - 8.6 * i
    pine(b, x, 0, -6.5, rand(7, 12), i % 4 === 0)
    if (i % 2 === 0) light(b, x, 0, -3.3)
  }
  for (let i = 0; i < 8; i++) {
    const z = -18 - i * 8.2
    pine(b, -25.1, 0, z, rand(6.6, 10), i % 4 === 2)
    if (i % 2 === 0) {
      light(b, -19.45, 0, z)
      seat(b, -19.84, 0, z - 2.7, pi)
    }
    for (let x of [-19.8, -8.4]) plant(b, x, 0, z + 2, 0.826)
  }
  for (const [x, z] of [
    [-97, -75],
    [-101, -70],
    [-80, -51],
    [-76, -49],
    [-49, -73],
    [-43, -62],
    [-34, -55],
    [-112, -75],
    [-53, -48],
    [-171, -48],
    [-35, -76],
    [-62, -77],
  ])
    pine(b, x, 0, z, rand(6, 10), x % 2 === 0)
  for (let x of [-95, -85]) {
    plant(b, x, 0, -81.4, 0.895)
    light(b, x, 0, -82.9)
  }
  for (let i = 0; i < 11; i++) plant(b, -96.8 - i * 2.7, 0, -81.64, 0.72)
  for (let x of [-94, -86]) for (let z of [-60, -66, -72]) plant(b, x, 0, z, 0.74)
}
export function antiques(b) {
  seeded(47478, () => {
    b.local(cx, ground, cz, turn, () => {
      terrace(b)
      excavation(b)
      fence(b)
      grounds(b)
      exhibit(b)
      for (let [x, z, w, d] of [
        [-76.6, -67, 14, 19],
        [-62.2, -61.9, 14.7, 21],
      ]) {
        b.box('#8b4936', x, 3.95, z, w + 0.75, 0.26, d + 0.85)
        for (let side of [-1, 1]) {
          b.box('#ab4734', x + side * w * 0.25, 4.89, z, w * 0.55, 0.223, d + 0.65, [0, 0, -side * 0.235])
          for (let j = -15; j <= 15; j++)
            b.rod(
              '#d56c4a',
              [x, 5.86, z + (j * d) / 31],
              [x + side * (w * 0.5 + 0.35), 4.08, z + (j * d) / 31],
              0.073,
            )
        }
      }
    })
    russianGates(b)
  })
}
