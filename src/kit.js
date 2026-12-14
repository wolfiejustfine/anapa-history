import * as T from '../vendor/three.module.min.js'
export { T }
export const pi = Math.PI,
  tau = 2 * pi,
  s = Math.sin,
  c = Math.cos,
  V = (...a) => new T.Vector3(...a),
  col = (v) => new T.Color(v)
export const iron = '#3a3640',
  gold = '#bb8142',
  cream = '#fff0d3',
  stone = '#dec2a2'
export const standard = new T.MeshPhongMaterial({ shininess: 15, specular: 0x100d09 })
export const gloss = new T.MeshPhongMaterial({ shininess: 65, specular: 0x85756a })
export const flat = new T.MeshLambertMaterial({ flatShading: true })
export const time = { value: 0 }
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 16, 10),
  low = new T.IcosahedronGeometry(1, 0),
  round = new T.DodecahedronGeometry(1, 0)
const cache = new Map(),
  geom = (k, fn) => {
    if (!cache.has(k)) cache.set(k, fn())
    return cache.get(k)
  }
const unit = V(0, 1, 0)
export function texture(size, paint) {
  const e = document.createElement('canvas')
  e.width = e.height = size
  paint(e.getContext('2d'), size)
  const t = new T.CanvasTexture(e)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 8
  t.colorSpace = T.SRGBColorSpace
  return t
}
const shade = new T.MeshBasicMaterial({
  transparent: true,
  opacity: 0.62,
  depthWrite: false,
  map: texture(64, (g, n) => {
    let r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    r.addColorStop(0, '#2c1622')
    r.addColorStop(0.55, '#31193294')
    r.addColorStop(1, '#37172800')
    g.fillStyle = r
    g.fillRect(0, 0, n, n)
  }),
})
const plane = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
export class Batch {
  constructor(host, sector = 0) {
    this.host = host
    this.m = new T.Matrix4()
    this.parts = new Map()
    this.sector = sector
  }
  local(x, y, z, angle, fn, scale = 1) {
    let old = this.m
    this.m = old
      .clone()
      .multiply(new T.Matrix4().makeRotationY(angle).setPosition(x, y, z))
      .scale(V(scale, scale, scale))
    fn(this)
    this.m = old
  }
  add(geo, color, x, y, z, w, h, d, r = 0, mat = standard) {
    let q = r?.isQuaternion
      ? r
      : new T.Quaternion().setFromEuler(new T.Euler(...(Array.isArray(r) ? r : [0, r, 0]), 'YXZ'))
    let m = new T.Matrix4().compose(V(x, y, z), q, V(w, h, d)).premultiply(this.m)
    let key =
      geo.id +
      '_' +
      mat.id +
      (this.sector
        ? '_' + Math.round(m.elements[14] / this.sector) + '_' + Math.round(m.elements[12] / this.sector)
        : '')
    if (!this.parts.has(key)) this.parts.set(key, { geo, mat, items: [] })
    this.parts.get(key).items.push([m, col(color)])
  }
  box(...a) {
    this.add(cube, ...a)
  }
  ball(color, x, y, z, w, h = w, d = w, r = 0, mat = standard) {
    this.add(sphere, color, x, y, z, w, h, d, r, mat)
  }
  rock(color, x, y, z, w, h, d, r = 0, fine = false, mat = flat) {
    this.add(fine ? round : low, color, x, y, z, w, h, d, r, mat)
  }
  cyl(color, x, y, z, rb, h, rt = rb, n = 10, r = 0, mat = standard) {
    const k = Math.round((rt / rb) * 1000) / 1000
    this.add(
      geom('c' + n + '_' + k, () => new T.CylinderGeometry(k, 1, 1, n)),
      color,
      x,
      y,
      z,
      rb,
      h,
      rb,
      r,
      mat,
    )
  }
  rod(color, a, b, r, end = r, n = 7, mat = standard) {
    const u = V(...a),
      v = V(...b),
      p = u.clone().lerp(v, 0.5),
      len = u.distanceTo(v)
    if (len < 0.0001) return
    this.cyl(
      color,
      p.x,
      p.y,
      p.z,
      r,
      len,
      end,
      n,
      new T.Quaternion().setFromUnitVectors(unit, v.sub(u).normalize()),
      mat,
    )
  }
  hoop(color, x, y, z, w, h, t, r = 0, n = 24, mat = standard) {
    let k = Math.round((t / w) * 1000) / 1000
    this.add(
      geom('t' + n + '_' + k, () => new T.TorusGeometry(1, k, 6, n)),
      color,
      x,
      y,
      z,
      w,
      h,
      w,
      r,
      mat,
    )
  }
  curve(color, points, t, mat = standard, segments = 16) {
    const spline = new T.CatmullRomCurve3(points.map((p) => V(...p)))
    this.add(new T.TubeGeometry(spline, segments, t, 7, false), color, 0, 0, 0, 1, 1, 1, 0, mat)
  }
  ao(x, z, w, d, y = 0.012) {
    this.add(plane, 0xffffff, x, y, z, w, 1, d, 0, shade)
  }
  finish(shadow = true) {
    for (let { geo, mat, items } of this.parts.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      items.forEach(([m, k], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, k)
      })
      mesh.castShadow = shadow && !mat.transparent
      mesh.receiveShadow = !mat.transparent
      mesh.computeBoundingSphere()
      this.host.add(mesh)
    }
    this.parts.clear()
  }
}
export function surface(parent, vertices, indices, mat, uv, colors) {
  const g = new T.BufferGeometry(),
    attr = (k, v, n) => g.setAttribute(k, new T.Float32BufferAttribute(v, n))
  attr('position', vertices, 3)
  if (uv) attr('uv', uv, 2)
  if (colors) attr('color', colors, 3)
  g.setIndex(indices)
  g.computeVertexNormals()
  let o = new T.Mesh(g, mat)
  parent.add(o)
  o.receiveShadow = true
  return o
}
export function strip(parent, edges, mat, min = -270, max = 270, step = 0.5) {
  const v = [],
    uv = [],
    idx = []
  for (let z = min, i = 0; z <= max; z += step, i += 2) {
    const [x, x2, y = 0, u = 0, u2 = 1, t = z] = edges(z)
    v.push(x, y, z, x2, y, z)
    uv.push(u, t, u2, t)
    if (i) idx.push(i - 2, i, i - 1, i - 1, i, i + 1)
  }
  return surface(parent, v, idx, mat, uv)
}
