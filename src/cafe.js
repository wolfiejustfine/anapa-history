import { T, V, pi, s, c, tau, cream, gold, iron, gloss, texture, Batch } from './kit.js'
import { sprig, velvet, bloom } from './botany.js'
import { blocks, mapped } from './geography.js'
import { air } from './climate.js'
const building = blocks.find((b) => b.id === '174296424')
const { x: X, z: Z } = building
const angle = Math.atan2(0.49, 14.42),
  deck = 3.56,
  inside = 0.075
const oak = '#a6643c',
  teak = '#72432c',
  white = '#fff5de',
  ocean = '#32727a'
const lamp = new T.MeshBasicMaterial({ color: '#fff1b1' })
const textile = new T.MeshLambertMaterial({
  transparent: true,
  opacity: 0.6,
  depthWrite: false,
  side: T.DoubleSide,
})
const sign = new T.MeshBasicMaterial({
  map: texture(512, (g, w) => {
    g.fillStyle = '#175355'
    g.fillRect(0, 0, w, w)
    g.strokeStyle = '#e9cd8e'
    g.lineWidth = 7
    g.strokeRect(7, 21, 498, 470)
    g.scale(1, 3.8)
    g.fillStyle = '#fff0c1'
    g.font = '600 86px Georgia'
    g.textAlign = 'center'
    g.fillText('М А Я К', 256, 97)
  }),
})
const floorBoards = texture(256, (g, w) => {
  g.fillStyle = '#ffebc9'
  g.fillRect(0, 0, w, w)
  for (let i = 1; i < 188; i++) {
    g.fillStyle = i % 3 ? '#74402114' : '#fff8d942'
    g.fillRect(Math.sin(39 * i) * 128 + 128, i * 1.41, 1.3, 120)
  }
})
const timber = new T.MeshPhongMaterial({ map: floorBoards, shininess: 12 })
// The two spaces share the existing rotated footprint. Collision coordinates
// are in the same frame as the furniture, in metres relative to the centre.
const bounds = { hall: [], terrace: [] }
function world(u, v) {
  return [X + u * c(angle) + v * s(angle), Z - u * s(angle) + v * c(angle)]
}
export function local(x, z) {
  return [(x - X) * c(angle) - (z - Z) * s(angle), (x - X) * s(angle) + (z - Z) * c(angle)]
}
export function roomPose(room) {
  const up = room === 'terrace',
    [x, z] = world(...(up ? [-2.91, 3.84] : [0.25, 3.75]))
  return {
    x,
    z,
    y: (up ? deck : inside) + 1.62,
    pitch: up ? 0.12 : -0.085,
    yaw: angle + (up ? 0.066 : -0.058),
    fov: up ? 61 : 68,
  }
}
export function roomClear(room, x, z) {
  return (
    Math.abs(x) < 6.65 &&
    Math.abs(z) < 4.68 &&
    !bounds[room].some(([a, b, w, h]) => Math.abs(x - a) < w && Math.abs(z - b) < h)
  )
}
export function walkRoom(room, p, dx, dz) {
  const [x, z] = local(p.x, p.z),
    [u, v] = local(p.x + dx, p.z + dz)
  const legal = (x, z) => roomClear(room, x, z)
  const A = legal(u, z) ? u : x,
    B = legal(A, v) ? v : z
  ;[p.x, p.z] = world(A, B)
  return Math.hypot(x - A, z - B)
}
function plant(b, x, z, h = 1) {
  b.cyl('#ad532d', x, 0.221, z, 0.157, 0.433, 0.248, 15)
  b.cyl('#de8352', x, 0.405, z, 0.256, 0.07, 0.258, 15)
  b.cyl('#392926', x, 0.445, z, 0.224, 0.017, 0.224, 14)
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      r = 0.17 + 0.08 * s(i)
    const top = [x + r * c(a), h * (0.88 + 0.12 * s(i * 4)), z + r * s(a)]
    b.rod('#495626', [x, 0.416, z], top, 0.011)
    const leaf = ['#326536', '#829825', '#869e2f', '#38633c'][i % 4]
    b.ball(leaf, ...top, 0.068, h * 0.164, 0.031, [0.77, -a, 0])
    if (i % 3 === 0) b.add(sprig, leaf, ...top, 0.148, 0.116, 0.148, a, velvet)
    if (i % 2 === 0)
      b.add(
        bloom,
        i % 4 ? '#ef432c' : '#f9a638',
        top[0],
        top[1] + 0.125,
        top[2],
        0.109,
        0.089,
        0.109,
        a,
        velvet,
      )
    if (i % 3 === 0)
      for (let k = 0; k < 4; k++)
        b.ball(
          i % 2 ? '#f63843' : '#ffb42c',
          top[0] + 0.043 * s(k * 1.57),
          top[1] + 0.09,
          top[2] + 0.043 * c(k * 1.57),
          0.048,
          0.033,
          0.048,
        )
  }
  b.ao(x, z, 0.85, 0.85)
}
function seat(b, x, z, yaw, tint) {
  b.local(x, 0, z, yaw, () => {
    for (const a of [-1, 1])
      for (const j of [-1, 1])
        b.rod(teak, [a * 0.287, 0.03, j * 0.29], [a * 0.246, 0.448, j * 0.243], 0.027, 0.034)
    b.box(oak, 0, 0.393, 0, 0.612, 0.086, 0.626)
    b.box(tint, 0, 0.484, 0, 0.58, 0.122, 0.59)
    b.ball(tint, 0, 0.525, 0, 0.3, 0.042, 0.3)
    b.box(tint, 0, 0.749, -0.292, 0.615, 0.474, 0.106, [-0.11, 0, 0])
    for (const a of [-1, 1]) {
      b.box(teak, a * 0.304, 0.696, 0, 0.045, 0.045, 0.587)
      b.box(oak, a * 0.304, 0.537, 0.221, 0.042, 0.282, 0.044)
      b.box(teak, a * 0.304, 0.687, -0.279, 0.044, 0.573, 0.052, [-0.1, 0, 0])
      b.box(cream, a * 0.28, 0.49, 0, 0.008, 0.009, 0.594)
    }
    b.ao(0, 0, 1.13, 1.1)
  })
}
function table(b, x, z, room) {
  const outdoor = room === 'terrace'
  bounds[room].push([x, z, 0.88, 1.53])
  b.local(x, 0, z, 0, () => {
    b.cyl(iron, 0, 0.051, 0, 0.273, 0.065, 0.256, 20)
    b.cyl(iron, 0, 0.39, 0, 0.052, 0.74)
    b.cyl(oak, 0, 0.76, 0, 0.49, 0.07, 0.5, 32)
    b.cyl(white, 0, 0.801, 0, 0.487, 0.025, 0.486, 32)
    b.ao(0, 0, 1.64, 1.62)
    for (const j of [-1, 1]) {
      seat(b, 0, j * 0.871, j === 1 ? pi : 0, outdoor ? '#dcd5c9' : '#76b5bd')
      b.cyl(ocean, 0.06 * j, 0.828, 0.28 * j, 0.126, 0.015, 0.135, 24)
      b.cyl(cream, 0.06 * j, 0.883, 0.28 * j, 0.061, 0.101, 0.078, 20)
      b.cyl('#673424', 0.06 * j, 0.935, 0.28 * j, 0.067, 0.002, 0.067, 20)
      b.hoop(white, 0.06 * j + 0.079, 0.888, 0.28 * j, 0.031, 0.034, 0.009)
    }
    b.ball('#2e8a88', -0.175, 0.915, 0.017, 0.087, 0.113, 0.087)
    for (let n = 0; n < 6; n++) {
      const q = n * 2.4,
        p = [-0.17 + 0.079 * c(q), 1.142 + 0.058 * c(7 * q), 0.074 * s(q)]
      b.rod('#697533', [-0.175, 0.93, 0], p, 0.005)
      b.ball(n % 2 ? '#ffbf35' : '#ff6348', ...p, 0.051, 0.035, 0.051)
    }
  })
}
function pendant(b, x, z, h) {
  b.rod(teak, [x, 3.13, z], [x, h, z], 0.011)
  for (let i = 0; i < 7; i++)
    b.hoop('#c2854d', x, h - 0.037 * i, z, 0.095 + i * 0.029, 0.095 + i * 0.029, 0.015, [pi / 2, 0, 0], 20)
  for (let n = 0; n < 12; n++)
    b.rod(
      oak,
      [x + 0.087 * s((n * pi) / 6), h, z + 0.087 * c((n * pi) / 6)],
      [x + 0.28 * s((n * pi) / 6), h - 0.23, z + 0.28 * c((n * pi) / 6)],
      0.009,
    )
  b.ball(white, x, h - 0.18, z, 0.079, 0.094, 0.079, 0, lamp)
}
function woodFloor(b) {
  b.box(teak, 0, -0.071, 0, 14.51, 0.086, 10.43)
  for (let k = 0; k < 72; k++)
    b.box(
      [oak, '#c38b63', '#bf8559', '#ad764e'][k % 4],
      (k - 35.5) * 0.2,
      -0.019,
      0,
      0.196,
      0.035,
      10.39,
      0,
      timber,
    )
}
function terrace(b) {
  woodFloor(b)
  for (const j of [-1, 1]) {
    for (let k = 0; k < 9; k++) b.box(white, (k - 4) * 1.78, 0.57, j * 5.09, 0.12, 1.17, 0.12)
    for (let k = 0; k < 7; k++) b.box(white, j * 7.11, 0.57, (k - 3) * 1.68, 0.125, 1.17, 0.125)
    for (let y = 0.2; y < 1.17; y += 0.18) {
      b.box(white, 0, y, j * 5.09, 14.32, 0.081, 0.072)
      b.box(white, j * 7.11, y, 0, 0.07, 0.081, 10.22)
    }
  }
  for (const v of [-3.23, 0, 3.23]) {
    for (const x of [-5.68, 0.72, 4.54]) table(b, x, v, 'terrace')
    for (const u of [-0.88, 6.42]) {
      b.box(white, u, 2.77, v, 0.152, 0.151, 3.23)
      b.cyl(white, u, 1.389, v - 1.6, 0.074, 2.78, 0.072, 8)
      bounds.terrace.push([u, v - 1.6, 0.41, 0.41])
      for (let n = 0; n < 6; n++)
        b.box(
          white,
          u + 0.07 * s(2 * n),
          1.47,
          v - 1.485 + n * 0.068,
          0.065,
          2.455,
          0.12,
          [0.08 * s(n), 0, 0.055 * s(n)],
          textile,
        )
    }
    for (const u of [0.75, 4.55]) pendant(b, u, v, 2.58)
    for (let i = 0; i < 12; i++) b.box(cream, 2.77, 2.86, v + (i - 5.5) * 0.269, 7.53, 0.08, 0.102)
    for (let j of [-1, 1]) b.box(white, 2.77, 2.75, v + 1.6 * j, 7.58, 0.15, 0.136)
  }
  for (const u of [-0.88, 6.42]) {
    b.box(white, u, 1.38, 4.84, 0.151, 2.77, 0.151)
    bounds.terrace.push([u, 4.84, 0.42, 0.42])
  }
  for (const z of [-4.56, -1.59, 1.59, 4.56]) {
    for (const x of [-4.74, -1.29]) {
      plant(b, x, z, 0.88)
      bounds.terrace.push([x, z, 0.56, 0.56])
    }
  }
  for (let k = 0; k < 3; k++) {
    const pts = Array.from({ length: 16 }, (_, i) => [
      -7.05 + (6.18 * i) / 15,
      2.77 - 0.42 * s((i * pi) / 15),
      -2.95 + k * 3.3,
    ])
    b.curve(iron, pts, 0.009)
    for (const [x, y, z] of pts) b.ball(white, x, y - 0.044, z, 0.044, 0.063, 0.044, 0, lamp)
    b.rod(iron, [-7.05, 1, pts[0][2]], pts[0], 0.021)
  }
}
function salon(b) {
  woodFloor(b)
  b.box(cream, 0, 3.146, 0, 14.17, 0.102, 10.106)
  for (const j of [-1, 1]) {
    b.box('#efe3c6', 0, 1.58, j * 4.974, 14.21, 3.18, 0.138)
    b.box('#eedab5', j * 6.993, 1.58, 0, 0.119, 3.18, 10)
    for (let i = -2; i <= 2; i++) b.box(teak, i * 2.83, 3.01, j * 2.47, 0.177, 0.169, 5.04)
    for (let k = -1; k <= 1; k++) {
      const v = k * 3.14
      b.box('#306374', j * 6.89, 1.645, v, 0.098, 2.36, 2.39)
      for (let r = -1; r <= 1; r++) b.box(cream, j * 6.815, 1.645, v + r * 1.2, 0.093, 2.43, 0.07)
      for (let y of [0.48, 2.23, 2.83]) b.box(cream, j * 6.81, y, v, 0.095, 0.086, 2.47)
      b.box(white, j * 6.79, 0.459, v, 0.22, 0.102, 2.66)
      for (const dir of [-1, 1])
        for (let n = 0; n < 6; n++)
          b.box(
            cream,
            j * (6.686 - 0.042 * c(n * 2)),
            1.54,
            v + dir * (1.22 - 0.068 * n),
            0.07,
            2.79,
            0.083,
          )
      table(b, j * 4.74, v, 'hall')
      pendant(b, j * 4.74, v, 2.56)
    }
    for (let z of [-2.1, 1.96]) {
      plant(b, j * 2.91, z, 1.35)
      bounds.hall.push([j * 2.91, z, 0.647, 0.647])
    }
  }
  for (let i = -32; i <= 32; i++)
    b.box(i % 3 ? oak : '#c68749', i * 0.201, 1.56, -4.823, 0.192, 3.1, 0.111, 0, timber)
  for (let j = 0; j < 68; j++)
    for (const y of [0.74, 2.86])
      b.rock(
        ['#455f22', '#5c732e', '#476128'][j % 3],
        (j - 33.5) * 0.195,
        y,
        -4.736,
        0.214,
        0.293,
        0.154,
        j * 0.54,
        true,
      )
  b.box(white, 0, 2.1, -4.707, 2.32, 0.634, 0.056, 0, sign)
  b.box(teak, 0, 0.555, -2.886, 4.39, 1.11, 0.812)
  for (let j = -13; j <= 13; j++) b.box(oak, j * 0.158, 0.545, -2.469, 0.142, 1.049, 0.057)
  b.box('#f8dfbf', 0, 1.103, -2.88, 4.62, 0.12, 0.98)
  b.box(gold, 0, 0.182, -2.413, 4.386, 0.05, 0.058)
  b.ao(0, -2.83, 6.05, 2.6)
  bounds.hall.push([0, -2.88, 2.63, 0.88])
  for (let i = -1; i <= 1; i++) pendant(b, i * 1.53, -2.912, 2.59)
  for (let i = 0; i < 6; i++) {
    b.cyl(white, 1.05 + i * 0.156, 1.23, -2.77, 0.058, 0.131, 0.079, 16)
    b.hoop(cream, 1.12 + i * 0.156, 1.248, -2.77, 0.031, 0.031, 0.008)
  }
  for (const a of [-1, 1]) {
    for (const [j, h] of [1.32, 1.96].entries()) {
      const centre = a * 3.23
      b.box(teak, centre, h, -4.43, 2.77, 0.066, 0.542)
      b.box(gold, centre, h + 0.015, -4.151, 2.77, 0.028, 0.034)
      for (let k = 0; k < 8; k++) {
        const x = centre - 0.99 + 0.288 * k,
          y = h + 0.038
        if (k % 3 === j) {
          b.cyl(cream, x, y + 0.095, -4.42, 0.09, 0.19, 0.114)
          b.hoop(cream, x + 0.108, y + 0.11, -4.42, 0.052, 0.054, 0.013)
        } else {
          const height = 0.184 + 0.082 * s(k)
          b.cyl(
            [ocean, teak, '#639187', '#d2904c'][k % 4],
            x,
            y + height / 2,
            -4.42,
            0.083,
            height,
            0.076,
            14,
          )
          b.cyl(gold, x, y + height + 0.03, -4.42, 0.044, 0.094, 0.035)
          b.cyl(cream, x, y + height * 0.56, -4.42, 0.085, 0.079, 0.084)
        }
      }
    }
  }
  for (const i of [-1, 0, 1]) {
    const x = 0.128 + 0.315 * i
    b.cyl(cream, x, 1.179, -2.61, 0.14, 0.026, 0.153, 24)
    b.cyl('#ad532d', x, 1.242, -2.61, 0.111, 0.111, 0.114, 20)
    b.cyl('#f9d29b', x, 1.252, -2.61, 0.115, 0.025, 0.115, 20)
    b.cyl(white, x, 1.306, -2.61, 0.115, 0.031, 0.115, 20)
    for (let j = 0; j < 5; j++)
      b.ball('#d52833', x + 0.051 * c(j * 1.25), 1.334, -2.61 + 0.051 * s(j * 1.25), 0.025)
  }
  b.box('#26636b', -1.386, 1.441, -2.96, 0.97, 0.55, 0.548)
  b.box(iron, -1.386, 1.501, -2.657, 0.932, 0.204, 0.102)
  for (let i = -1; i <= 1; i++) b.cyl(gold, -1.386 + i * 0.3, 1.35, -2.661, 0.064, 0.125)
  b.box(cream, -1.386, 1.2, -2.699, 0.984, 0.039, 0.384)
  for (let x of [-2.33, 2.33]) {
    b.box(oak, x, 1.34, 4.841, 1.46, 2.68, 0.136)
    b.box(ocean, x, 1.73, 4.74, 1.163, 1.48, 0.06)
    b.ball(gold, x + 0.512, 1.06, 4.67, 0.064)
  }
}
export function buildCafe(scene, staticBatch) {
  if (!mapped) return () => {}
  bounds.hall.length = bounds.terrace.length = 0
  staticBatch.local(X, deck, Z, angle, () => terrace(staticBatch))
  const group = new T.Group(),
    b = new Batch(group)
  b.local(X, inside, Z, angle, () => salon(b))
  b.finish()
  scene.add(group)
  for (const z of [-2.15, 2.15]) {
    const sun = new T.PointLight(0xffe6bc, 12, 9, 1.6)
    sun.position.set(X, 2.36, Z + z)
    group.add(sun)
  }
  const lights = []
  for (const x of [-3.6, 2.42]) {
    const bulb = new T.PointLight(0xffbf78, 0, 8, 1.64)
    const [u, v] = world(x, 0)
    bulb.position.set(u, deck + 2.42, v)
    scene.add(bulb)
    lights.push(bulb)
  }
  return (room) => {
    for (const l of lights) {
      l.visible = room === 'terrace'
      l.intensity = air.lamps.value * 19
    }
    group.visible = room === 'hall'
    lamp.color.setRGB(1 + 0.85 * air.lamps.value, 0.92 + 0.43 * air.lamps.value, 0.58)
  }
}
