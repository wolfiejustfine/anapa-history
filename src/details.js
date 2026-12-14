import { T, V, texture, s, c, tau, pi, cream, gold, iron, gloss } from './kit.js'
let state = 1932
export const noise = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
// Materials use a separate generator so adding a detail never shifts scenery.
const wood = texture(512, (g, n) => {
  g.fillStyle = '#eddfc9'
  g.fillRect(0, 0, n, n)
  for (let i = 0; i < 1800; i++) {
    let x = noise() * n,
      y = noise() * n - 50,
      L = noise() * 138
    g.strokeStyle = i % 4 ? '#55231557' : '#fff1c8b3'
    g.lineWidth = 0.6 + noise() * 4
    g.beginPath()
    g.moveTo(x, y)
    g.bezierCurveTo(x - 11 * noise(), y + L * 0.44, x + 14 * noise(), y + L * 0.5, x + noise() * 6, y + L)
    g.stroke()
  }
})
wood.repeat.set(2, 1.5)
export const barkMat = new T.MeshPhongMaterial({
  map: wood,
  bumpMap: wood,
  bumpScale: 0.061,
  specular: 0x100b06,
})
const render = texture(256, (g, n) => {
  g.fillStyle = '#fff9f0'
  g.fillRect(0, 0, n, n)
  for (let i = 0; i < 35000; i++) {
    g.fillStyle = i % 2 ? '#ffffffbb' : '#9b795129'
    g.fillRect(noise() * n, noise() * n, 1 + noise() * 1.7, 1 + noise())
  }
})
render.repeat.set(4, 2)
export const plaster = new T.MeshPhongMaterial({
  map: render,
  bumpMap: render,
  bumpScale: 0.018,
  specular: 0x080808,
})
// Tapered sprays, shaded from their base to tip. Repeated in the same space as the canopy.
function sprays() {
  const geo = new T.BufferGeometry(),
    pts = [],
    rgb = [],
    norm = []
  for (let i = 0; i < 27; i++) {
    const a = i * 2.39996,
      h = noise() * 1.68 - 0.68,
      r = Math.sqrt(1 - h * h),
      u = V(r * c(a), h, r * s(a))
    const right = V(-s(a), 0, c(a)),
      base = u.clone().multiplyScalar(0.78),
      tip = u.clone().multiplyScalar(1 + noise() * 0.22)
    tip.y += 0.099
    let n = u.clone()
    n.y += 0.24
    n.normalize()
    for (let j = 0; j < 3; j++) {
      const mid = base
        .clone()
        .lerp(tip, 0.57)
        .addScaledVector(right, (j - 1) * 0.132)
      const top = tip.clone().addScaledVector(right, (j - 1) * 0.237)
      top.y += 0.086 * noise()
      const f = 0.59 + 0.28 * h + 0.25 * noise()
      for (let [p, v] of [
        [base, 0.32],
        [mid.clone().addScaledVector(right, 0.082), f],
        [top, f * 1.52],
        [base, 0.32],
        [top, f * 1.52],
        [mid.clone().addScaledVector(right, -0.082), f],
      ]) {
        pts.push(...p.toArray())
        rgb.push(v * (1 + h * 0.22), v, v * 0.79)
        norm.push(...n.toArray())
      }
    }
  }
  for (const [name, data] of [
    ['position', pts],
    ['color', rgb],
    ['normal', norm],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  return geo
}
export const needles = sprays()
export function facade(b, Y, cottage, j, i) {
  for (let side of [-1, 1]) {
    b.box('#dfbd93', side * 0.518, Y, 0.161, 0.027, 1.89, 0.056)
    b.box('#fff2d6', side * 0.566, Y + 0.904, 0.196, 0.171, 0.096, 0.159)
    b.box('#e1b992', side * 0.422, Y - 1.1, 0.121, 0.133, 0.189, 0.171, [-0.29, 0, 0])
    b.box('#fff7e2', side * 0.22, Y - 0.271, 0.13, 0.408, 0.038, 0.06)
  }
  b.box('#ffebc5', 0, Y + 1.17, 0.145, 0.131, 0.17, 0.13)
  if (j === 0 || j === 3) {
    if (!cottage)
      for (let side of [-1, 1]) {
        b.box('#3e7577', side * 0.873, Y, 0.083, 0.392, 1.85, 0.089)
        for (let k = 0; k < 11; k++)
          b.box('#619691', side * 0.873, Y - 0.779 + k * 0.155, 0.133, 0.341, 0.11, 0.041, [0.22, 0, 0])
      }
    if (cottage || i % 2 === 0) {
      b.box('#a65735', 0, Y - 0.854, 0.24, 1.04, 0.18, 0.245)
      b.box('#ce7842', 0, Y - 0.769, 0.24, 1.11, 0.05, 0.28)
      for (let h = 0; h < 15; h++) {
        const x = (h - 7) * 0.069
        b.rock(h % 2 ? '#398334' : '#638e27', x, Y - 0.72 + noise() * 0.08, 0.277, 0.121, 0.108, 0.13)
        b.rock(
          h % 3 ? '#e82d3c' : '#ffb4a1',
          x,
          Y - 0.65 + noise() * 0.14,
          0.25 + noise() * 0.113,
          0.062,
          0.059,
          0.067,
          0,
          true,
        )
      }
    }
  }
}
export function fresnel(b) {
  const ring = new T.MeshPhongMaterial({
    emissive: 0xff2802,
    emissiveIntensity: 0.23,
    shininess: 120,
    specular: 0xffceac,
  })
  const light = new T.MeshBasicMaterial({ color: 0xffecab })
  for (let j = 0; j < 5; j++)
    b.local(0, 14.06, 0, (j * tau) / 5 - 0.09, () => {
      for (let i = 0; i < 10; i++) {
        const r = 0.124 + i * 0.067
        b.hoop(i % 2 ? '#ff3e11' : '#ae0711', 0, 0, 1.01 - 0.31 * r * r, r, r, 0.029, 0, 48, ring)
      }
      b.ball(0xffffff, 0, 0, 1.037, 0.101, 0.101, 0.033, 0, light)
      b.hoop(gold, 0, 0, 0.85, 0.793, 0.793, 0.026, 0, 48, gloss)
      for (let side of [-1, 1]) {
        b.rod(iron, [side * 0.738, -0.885, 0.65], [side * 0.738, 0.894, 0.65], 0.021)
        b.ball(gold, side * 0.73, 0, 0.83, 0.045)
      }
    })
  for (let z of [13.118, 14.997]) {
    b.cyl(iron, 0, z, 0, 1.091, 0.083, 1.091, 40)
    b.hoop(gold, 0, z + 0.049, 0, 1.087, 1.087, 0.026, [pi / 2, 0, 0], 48, gloss)
  }
  return ring
}
