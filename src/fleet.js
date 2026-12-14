import { T, s, c, pi, tau, cream, gold, iron, stone, gloss } from './kit.js'
import { site } from './site.js'
const white = '#fff8e6',
  blue = '#133f60',
  glass = '#1a536c',
  trim = '#e27836'
// Sections run from the transom to the stem. The sheer and the beam vary independently.
function shell(b, colour) {
  const pos = [],
    idx = []
  for (let j = 0; j <= 16; j++) {
    const t = j / 16,
      l = -5.4 + 11 * t,
      w = 1.72 * (1 - 0.23 * (1 - t) ** 5 - 0.99 * t ** 4.1),
      y = 1.01 + 0.31 * t ** 4
    const section = [
      [-w, y],
      [-w * 0.96, 0.49],
      [-w * 0.77, -0.19],
      [0, -0.63],
      [w * 0.77, -0.19],
      [w * 0.96, 0.49],
      [w, y],
    ]
    for (const [x, h] of section) {
      let i = pos.length / 3
      pos.push(x, h, l)
      if (i > 6 && i % 7 !== 0) idx.push(i - 7, i, i - 1, i - 7, i - 1, i - 8)
    }
    if (j === 0 || j === 16)
      for (let k = 1; k < 6; k++) idx.push(j * 7, j * 7 + k + (j ? 0 : 1), j * 7 + k + (j ? 1 : 0))
    if (j) {
      const n = j * 7
      idx.push(n - 7, n, n + 6, n - 7, n + 6, n - 1)
    }
    if (j > 0)
      for (let k of [-1, 1]) {
        const q = (j - 1) / 16,
          W = 1.72 * (1 - 0.23 * (1 - q) ** 5 - 0.99 * q ** 4.1),
          z = l - 11 / 16,
          Y = 1.01 + 0.31 * q ** 4
        b.rod(white, [k * w, y, l], [k * W, Y, z], 0.05)
        b.rod(colour, [k * w, 0.6, l], [k * W, 0.6, z], 0.076)
        b.rod(white, [k * w, y + 0.44, l], [k * W, Y + 0.44, z], 0.021)
        if (!(j % 2)) b.rod(white, [k * w, y, l], [k * w, y + 0.44, l], 0.023)
      }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  const panels = geo.toNonIndexed()
  panels.computeVertexNormals()
  b.add(panels, white, 0, 0, 0, 1, 1, 1)
}
function vessel(b, kind, tint) {
  shell(b, tint)
  const liner = kind === 2
  const L = liner ? 7.64 : 5.48
  b.box(white, 0, 1.32, -0.5, 2.77, 0.713, L)
  b.box(glass, 0, 1.59, -0.5, 2.8, 0.433, L + 0.07)
  b.box(white, 0, 1.89, -0.5, 3.04, 0.157, L + 0.38)
  b.box(tint, 0, 1.97, -0.5, 3.06, 0.062, L + 0.4)
  for (let j of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = -0.5 + L * (i / 8 - 0.5)
      b.box(white, j * 1.396, 1.59, z, 0.056, 0.48, 0.066)
      if (liner) {
        b.box(white, j * 1.436, 2.29, z, 0.047, 0.67, 0.044)
        b.box(tint, j * 1.437, 2.34, -0.5, 0.04, 0.055, L)
        b.box(white, j * 1.437, 2.17, -0.5, 0.04, 0.047, L)
      }
    }
    if (liner)
      for (let z of [-3, 0.6, 2.6]) b.hoop('#ff542c', 1.47 * j, 2.24, z, 0.22, 0.22, 0.06, pi / 2, 12)
  }
  if (liner) {
    b.box(white, 0, 2.36, 2.15, 2.56, 0.86, 2.29)
    b.box(glass, 0, 2.54, 2.15, 2.59, 0.43, 2.33)
    b.box(white, 0, 2.86, 2.15, 2.88, 0.18, 2.68)
    b.box(tint, 0, 2.83, -1.62, 2.98, 0.16, 5.6)
    for (let i = -1; i <= 1; i++) b.box(cream, 0.71 * i, 2.54, 3.319, 0.053, 0.51, 0.048)
    for (let i = -1; i <= 1; i++) b.cyl(cream, i * 0.49, 3.073, 2.39, 0.159, 0.3, 0.155)
    b.rod(cream, [-0.54, 3.51, 1.12], [0.54, 3.51, 1.12], 0.049)
    b.cyl(white, 0, 3.38, 1.12, 0.042, 1.23)
    b.ball(white, 0, 3.8, 1.12, 0.226)
    for (let k = 0; k < 6; k++)
      for (let j of [-1, 1]) b.box('#609fa8', j * 0.83, 2.14, -3.62 + k * 0.73, 0.79, 0.32, 0.38)
  } else if (kind === 1) {
    b.cyl(cream, 0, 6.17, 0.82, 0.057, 10.43, 0.033)
    b.rod(tint, [0, 2.51, 0.83], [0, 2.51, -3.54], 0.147)
    b.box(white, 0, 7.53, 0.82, 2.93, 0.041, 0.046)
    for (let z of [-5, 5]) b.rod('#a7b2b8', [0, 11.31, 0.82], [0, 1.32, z], 0.015)
    for (let j of [-1, 1]) b.rod('#bdc9ce', [0, 11.31, 0.82], [j * 1.63, 1.12, 0.7], 0.014)
  } else {
    b.box(white, 0, 2.2, -1, 2.14, 0.51, 2.86)
    b.box(glass, 0, 2.36, -1, 2.16, 0.33, 2.9)
    b.box(white, 0, 2.57, -1, 2.38, 0.13, 3.13)
    b.ball(white, 0, 2.86, -1.27, 0.259)
  }
}
export function fleet(scene, solid, moves) {
  const colors = [blue, '#bd3b26', '#008c9b', '#385ea0']
  let id = 0
  function launch(kind, x, z, yaw, scale, path) {
    const n = id++,
      o = solid(scene, (b) => vessel(b, kind, colors[n % 4]))
    o.scale.setScalar(scale)
    const shadow = new T.Mesh(
      new T.PlaneGeometry(3.6, 10.2).rotateX(-pi / 2),
      new T.MeshBasicMaterial({ transparent: true, opacity: 0.26, color: '#093447', depthWrite: false }),
    )
    shadow.scale.setScalar(scale)
    scene.add(shadow)
    const trail = path ? new T.Group() : null
    if (trail) {
      scene.add(trail)
      const geo = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
      const mat = new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.43,
        depthWrite: false,
        color: '#b3f4fc',
      })
      const foam = new T.InstancedMesh(geo, mat, 130)
      const tmp = new T.Object3D()
      for (let j = 0; j < 130; j++) {
        const f = j / 130
        tmp.position.set(
          (j % 2 ? 1 : -1) * (1.13 + 3.46 * f + 0.39 * s(j * 31)),
          0.088 + 0.036 * c(j * 7),
          -0.63 - 13.53 * f,
        )
        tmp.rotation.y = (j % 2 ? -0.264 : 0.264) + 0.44 * s(7 * j)
        tmp.scale.set((1 - f) * 0.37 + 0.08, 1, 0.26 + 0.61 * c(j * 2) ** 2)
        tmp.updateMatrix()
        foam.setMatrixAt(j, tmp.matrix)
      }
      trail.add(foam)
      trail.scale.setScalar(Math.min(scale, 1.81))
    }
    moves.push((t) => {
      let [a, d, h] = path ? path(t) : [x, z, yaw]
      o.position.set(a, site.sea + 0.098 * s(t * 1.7 + n), d)
      o.rotation.set(0.019 * s(t + n), h, 0.026 * c(t * 1.3 + n * 5), 'YXZ')
      shadow.position.set(a, site.sea + 0.08, d)
      shadow.rotation.y = h
      if (trail) {
        trail.position.set(a, site.sea, d)
        trail.rotation.y = h
      }
    })
  }
  // Stationary vessels lie parallel to the faces of the OSM piers.
  for (const [x, z, u, v, count, offset] of [
    [921.72, -728.82, 942.33, -790.63, 4, 4],
    [979.54, -700.95, 1008.85, -763.18, 4, 4],
    [1038.16, -671.3, 1052.42, -766.59, 6, -3.89],
    [911.35, -773.25, 891.95, -685.63, 5, -4],
    [778, -747, 799, -804, 3, 4],
  ]) {
    const dx = u - x,
      dz = v - z,
      L = Math.hypot(dx, dz)
    for (let i = 0; i < count; i++) {
      const a = (i + 0.6) / count
      launch(
        i % 3 ? 1 : 0,
        x + a * dx - (offset * dz) / L,
        z + a * dz + (offset * dx) / L,
        Math.atan2(dx, dz),
        0.87 + 0.185 * c(i * 5),
      )
    }
  }
  launch(2, 1058, -722, 2.99, 3.07)
  launch(2, 1145, -711, 2.49, 2.82)
  launch(2, 973, -724, 2.692, 2.42)
  launch(0, 1106, -685, 1.42, 1.12, (t) => {
    const a = t * 0.107
    return [1083 + 14 * c(a), -713 + 32 * s(a), Math.atan2(-14 * s(a), 32 * c(a))]
  })
  launch(2, 0, 0, 0, 2.73, (t) => {
    const a = t * 0.027
    return [971 + 173 * c(a), -889 + 47 * s(a), Math.atan2(-173 * s(a), 47 * c(a))]
  })
  launch(0, 0, 0, 0, 1.18, (t) => {
    const a = t * 0.069
    return [289 + 63 * c(a), -668 + 44 * s(a), Math.atan2(-63 * s(a), 44 * c(a))]
  })
}
