import { T, V, tau, s, c, texture } from './kit.js'
import { level, rail, cliff } from './site.js'
import { air } from './climate.js'
import { time } from './kit.js'
let state = 441
const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
// Folded blades and petals have different normals and brightness on either side of the crease.
function fan(n, kind) {
  const p = [],
    t = [],
    norm = []
  function tri(a, b, c, light) {
    const u = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    if (u.y < 0) u.negate()
    u.y += 0.74
    u.normalize()
    for (const [v, k] of [
      [a, light * 0.55],
      [b, light],
      [c, light * 1.14],
    ]) {
      p.push(...v.toArray())
      t.push(k, k, k * (kind === 'grass' ? 0.78 : 1))
      norm.push(...u.toArray())
    }
  }
  for (let i = 0; i < n; i++) {
    const a = 2.399963 * i,
      r = rnd(),
      x = c(a),
      z = s(a),
      side = V(-z, 0, x)
    let base, mid, tip, w, l
    if (kind === 'grass') {
      const h = 0.29 + 0.75 * rnd()
      base = V(x * r * 0.62, 0, z * r * 0.62)
      mid = V(x * r * 0.84, h * 0.6, z * r * 0.84)
      tip = V(x * r * 1.23 + 0.16, h, z * r * 1.23)
      w = 0.063 + rnd() * 0.041
      l = 0.62 + rnd() * 0.7
    } else if (kind === 'flower') {
      const d = 0.55 + 0.47 * r,
        y = 1.09 - d * 0.79
      base = V(0, 0.15, 0)
      mid = V(x * d * 0.66, y + 0.05, z * d * 0.66)
      tip = V(x * d, y + 0.11, z * d)
      w = 0.285
      l = 0.72 + rnd() * 0.58
    } else {
      const h = r * 1.96 - 0.96,
        d = Math.sqrt(1 - h * h),
        u = V(x * d, h, z * d)
      base = u.clone().multiplyScalar(0.82)
      mid = u.clone().multiplyScalar(1.015)
      tip = u.clone().multiplyScalar(1.11 + 0.17 * rnd())
      tip.y += 0.09
      w = 0.08 + rnd() * 0.081
      l = 0.68 + 0.28 * h + 0.36 * rnd()
    }
    const left = mid.clone().addScaledVector(side, w),
      right = mid.clone().addScaledVector(side, -w)
    mid.y += w * 0.69
    tri(base, left, mid, l)
    tri(mid, left, tip, l)
    tri(base, mid, right, l * 0.86)
    tri(right, mid, tip, l * 0.92)
  }
  const g = new T.BufferGeometry()
  for (const [name, data] of [
    ['position', p],
    ['normal', norm],
    ['color', t],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  return g
}
export const bloom = fan(12, 'flower'),
  sprig = fan(53, 'leaf')
export const tuft = fan(17, 'grass')
export const velvet = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
export const reed = velvet.clone()
reed.onBeforeCompile = (shader) => {
  shader.uniforms.seconds = time
  shader.uniforms.wind = air.gust
  shader.vertexShader =
    'uniform float seconds,wind;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 #include <begin_vertex>
 vec2 pos=instanceMatrix[3].xz;
 transformed.x+=position.y*position.y*wind*(.11+.074*sin(dot(pos,vec2(.73,.41))-seconds*2.7));
 `,
    )
}
export function grasses(b) {
  for (let i = 0; i < 3420; i++) {
    const z = (rnd() - 0.5) * 205,
      at = cliff(z),
      span = Math.max(0, rail(z) - at - 0.37)
    const x = at + rnd() ** 1.8 * span
    const spread = 0.15 + 0.36 * rnd(),
      h = 0.17 + 0.38 * rnd() * (0.65 + 0.35 * s(z * 0.4))
    b.add(
      tuft,
      ['#bead42', '#8f9b37', '#99a433', '#c9ab4e', '#daa947'][i % 5],
      x,
      level(z) - 0.083,
      z,
      spread,
      h,
      spread,
      rnd() * tau,
      reed,
    )
    if (i % 11 === 0) {
      for (let j = 0; j < 5; j++)
        b.add(
          bloom,
          j === 1 ? '#fff5c3' : '#ffb317',
          x + rnd() * 0.42,
          level(z) + h * 0.73 - 0.09,
          z + 0.33 * rnd(),
          0.049,
          0.057,
          0.049,
          [0.35, rnd() * tau, 0.46],
          velvet,
        )
    }
  }
}
export function meadow() {
  const m = new T.MeshLambertMaterial({ color: '#899741' })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 lawn;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n lawn=position.xz;')
    shader.fragmentShader =
      'varying vec2 lawn;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 float r=sin(lawn.x*.65+sin(lawn.y*.29))*cos(lawn.y*.35+lawn.x*.19);
 float q=sin(lawn.x*4.4+lawn.y*.3)*sin(lawn.y*5.2-lawn.x*2.);
 diffuseColor.rgb*=vec3(.99+.22*r,1.+.085*r,1.-.052*r)*(.94+.092*q);
 `,
      )
  }
  return m
}
