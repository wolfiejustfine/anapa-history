import { T, pi, cream, gold, iron, stone, gloss, texture } from './kit.js'
import { front, angle, building, alley, sidewalk } from './district.js'
import { plaster } from './details.js'
import { windows, globe, wetStone } from './lights.js'

const bronze = '#593832',
  limestone = '#d2b69a',
  granite = '#786466'
function panel(b, x, y, z, w, h, paint) {
  const map = texture(512, paint)
  b.add(
    new T.PlaneGeometry(w, h),
    '#ffffff',
    x,
    y,
    z,
    1,
    1,
    1,
    0,
    new T.MeshPhongMaterial({ map, shininess: 8 }),
  )
}
function boards(b) {
  for (const sign of [-1, 1]) {
    const x = sign * 3.48
    b.box(bronze, x, 2.77, 0.165, 1.56, 1.99, 0.09)
    panel(b, x, 2.77, 0.215, 1.46, 1.88, (g, n) => {
      const blue = sign < 0 ? '#194362' : '#712e27'
      g.fillStyle = '#ffedcd'
      g.fillRect(0, 0, n, n)
      g.fillStyle = blue
      g.fillRect(14, 14, n - 28, n - 28)
      g.textAlign = 'center'
      g.fillStyle = '#ffda91'
      g.font = 'bold 32px Georgia'
      g.fillText('А Н А П А', 256, 78)
      g.font = 'bold 35px Georgia'
      g.fillStyle = '#fff5dc'
      g.fillText(sign < 0 ? 'ПРИРОДА' : 'ИСТОРИЯ', 256, 394)
      g.fillText(sign < 0 ? 'ЧЕРНОМОРЬЯ' : 'КУРОРТА', 256, 440)
      g.fillStyle = '#ffcf80'
      g.beginPath()
      g.arc(270, 218, 87, 0, 2 * pi)
      g.fill()
      for (let j = 0; j < 4; j++) {
        g.fillStyle = ['#984b37', '#306976', '#224959', blue][j]
        g.beginPath()
        for (let i = 40; i <= 472; i++) g.lineTo(i, 243 + j * 26 + Math.sin(i * 0.016 + j * 2) * 16)
        g.lineTo(472, 360)
        g.lineTo(40, 360)
        g.fill()
      }
      if (sign > 0) {
        g.fillStyle = '#ffefc3'
        g.fillRect(224, 167, 61, 124)
        g.fillRect(212, 156, 85, 11)
        g.fillStyle = blue
        for (let i = 0; i < 3; i++) g.fillRect(224, 181 + i * 42, 61, 20)
        g.fillRect(223, 130, 62, 28)
        g.fillRect(246, 108, 14, 24)
      }
    })
  }
  panel(b, 0, 3.98, 0.265, 3.75, 0.69, (g, n) => {
    g.fillStyle = '#312b33'
    g.fillRect(0, 0, n, n)
    g.fillStyle = '#f9d79b'
    g.textAlign = 'center'
    g.font = 'bold 43px Georgia'
    g.save()
    g.scale(1, 4.15)
    g.fillText('КРАЕВЕДЧЕСКИЙ', 256, 54, 465)
    g.fillText('М У З Е Й', 256, 107)
    g.restore()
  })
}
function glazing() {
  const mat = gloss.clone()
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float s=atan(ray.x,ray.z);
 float ridge=.1+.06*sin(s*15.)+.03*cos(s*5.)+.009*cos(s*114.);
 float sky=smoothstep(ridge-.008,ridge+.008,ray.y);
 vec3 reflection=mix(vec3(.055,.122,.089),vec3(.29,.64,.97),sky);
 reflection+=.026*cos(ray.y*53.+sin(s*8.));
 outgoingLight+=reflection*max(.015,dot(outgoingLight,vec3(.45)));
 #include <opaque_fragment>`,
    )
  }
  return mat
}
function porch(b) {
  const glass = glazing()
  // Local positive z faces the square, left leads to Protapova.
  b.box('#ffb38f', 0, 3.25, 0, 15.59, 6.52, 0.23, 0, plaster)
  b.box('#ffb38f', 0, 6.7, 0, 5.48, 0.46, 0.23, 0, plaster)
  for (const [x, w, y] of [
    [0, 5.57, 6.96],
    [-5.28, 5.1, 6.53],
    [5.28, 5.1, 6.53],
  ])
    b.box(bronze, x, y, 0.04, w, 0.08, 0.36)
  for (let i = -6; i <= 6; i++) b.box('#cc8e76', i * 1.25, 3.42, 0.12, 0.016, 6, 0.012)
  b.box('#6a5046', 0, 2.82, 0.14, 4.4, 3.21, 0.06)
  for (let i = -2; i <= 2; i++) {
    b.box(bronze, i * 1.065, 2.75, 0.201, 0.086, 2.98, 0.1)
    if (i === 2) break
    const x = (i + 0.5) * 1.065
    b.box('#376987', x, 2.54, 0.18, 0.99, 2.06, 0.04, 0, glass)
    b.box('#4c7388', x, 4, 0.18, 0.99, 0.68, 0.03, 0, gloss)
    b.box('#865035', x, 1.48, 0.2, 1, 0.41, 0.09)
    b.box(gold, x, 1.72, 0.23, 1, 0.037, 0.045)
    b.box(bronze, x, 3.59, 0.195, 1.08, 0.085, 0.09)
  }
  for (let sign of [-1, 1]) {
    const x = sign * 0.15
    for (let y of [2.1, 2.62]) b.rod(gold, [x, y, 0.23], [x, y, 0.35], 0.023)
    b.rod(gold, [x, 2.1, 0.35], [x, 2.62, 0.35], 0.025, 0.025, 10, gloss)
  }
  boards(b)
  b.box('#743e32', 0, 4.94, 1.2, 9, 0.145, 2.68, [0.068, 0, 0])
  b.box('#f9cca4', 0, 4.83, 2.52, 9, 0.12, 0.11)
  for (let x of [-4.26, -2.36, 2.36, 4.26]) {
    b.rod(bronze, [x, 3.64, 0.12], [x, 4.82, 2.34], 0.043)
    b.rod(bronze, [x, 4.84, 0.12], [x, 4.82, 2.36], 0.039)
    b.rod(bronze, [x, 4.21, 0.12], [x, 4.77, 1.14], 0.032)
    b.box(cream, x * 0.78, 4.78, 1.54, 0.67, 0.085, 0.13, 0, globe)
  }
  b.box(granite, 0, 0.61, 0.92, 8, 1.34, 1.84)
  for (let i = 0; i < 8; i++) {
    const h = (8 - i) * 0.16,
      z = 2 + i * 0.32
    b.box('#8a736b', 0, (h - 0.08) / 2, z, 7.99, h + 0.08, 0.321)
    b.box('#e0bfa2', 0, h - 0.021, z + 0.145, 8.01, 0.045, 0.055)
    b.box('#e4aa37', 0, h - 0.018, z + 0.166, 1.18, 0.042, 0.034)
  }
  for (let side of [-1, 1]) {
    const depth = side < 0 ? 2.52 : 4.36
    b.box(limestone, 4.14 * side, 0.61, 4.36 - depth / 2, 0.4, 1.35, depth, 0, plaster)
    b.box(cream, 4.14 * side, 1.324, 4.36 - depth / 2, 0.48, 0.1, depth + 0.07)
    b.ao(4.14 * side, 2.5, 2.35, 7)
  }
  // Opening between the landing and ramp.
  b.box(granite, -4.14, 0.6, 0.93, 0.49, 1.32, 1.84)
  const slope = Math.atan2(1.28, 9)
  b.box(limestone, -8.5, 0.57, 0.99, 9.12, 0.14, 1.76, [0, 0, slope])
  for (let z of [0.23, 1.81]) {
    for (let i = 0; i <= 10; i++) b.cyl(bronze, -13 + i * 0.9, 0.42 + i * 0.128, z, 0.031, 0.89)
    for (let h of [0.48, 0.87]) b.rod(bronze, [-13, h, z], [-4, h + 1.28, z], 0.044)
    for (let i = 0; i < 24; i++) {
      const x = -12.81 + i * 0.375
      b.box('#b7977e', x, (x + 13) * 0.071 - 0.062, z, 0.377, (x + 13) * 0.142 + 0.02, 0.13)
    }
  }
  b.ao(0, 4.25, 14, 3.6)
}
export function museum(b) {
  b.local(building.x, 0, building.z, angle - pi / 2, () => {
    b.box(limestone, 0, 0.52, 0, 32.46, 1.2, 15.78, 0, plaster)
    b.box('#683931', 0, 5.59, 0, 32.44, 0.27, 15.95)
    b.box(cream, 0, 5.385, 0, 32.41, 0.16, 15.85)
    for (let side of [-1, 1])
      b.local(0, 0, side * 7.75, side > 0 ? 0 : pi, () => {
        for (let i = -4; i <= 4; i++) {
          let x = i * 3.38
          b.box('#e8b498', x, 3.25, 0.04, 2.02, 2.82, 0.23)
          b.box(cream, x, 3.25, 0.15, 1.87, 2.61, 0.14)
          b.box('#35586b', x, 3.25, 0.233, 1.65, 2.42, 0.05, 0, windows)
          for (let v of [-0.3, 0.3]) b.box('#fae6ce', x + v, 3.25, 0.28, 0.061, 2.45, 0.07)
          b.box(cream, x, 3.73, 0.28, 1.79, 0.081, 0.07)
          b.box(cream, x, 1.9, 0.2, 2.12, 0.14, 0.5)
        }
      })
  })
  b.local(front[0], 0, front[1], angle, () => porch(b))
}
export function material(w, h) {
  const map = texture(512, (g, n) => {
    g.fillStyle = '#876a62'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        const q = (i + 3 * j + i * j * 7) % 7
        g.fillStyle =
          [1, 6, 9, 14].includes(i) && [1, 6, 9, 14].includes(j)
            ? '#c06c51'
            : ['#e6c19b', '#edcbab', '#d6ab88', '#dcac8e', '#e7c7ae', '#e8bd95', '#e1b395'][q]
        g.fillRect(32 * i + 1, 32 * j + 1, 30.75, 30.75)
        g.fillStyle = '#ffefd199'
        g.fillRect(32 * i + 1, 32 * j + 1, 30.75, 1.2)
      }
  })
  map.repeat.set(w / 5.44, h / 5.44)
  const mat = new T.MeshPhongMaterial({ map, bumpMap: map, bumpScale: 0.035, specular: 0x160f0c })
  wetStone(mat)
  return mat
}
export function pavement(b) {
  const plaza = material(31, 19),
    tile = material(10.88, 2.82)
  b.local(front[0], 0, front[1], angle, () => {
    b.box('#fff8f1', -1, -0.04, 9.26, 31.6, 0.083, 19.28, 0, plaza)
  })
  for (const path of [alley, sidewalk]) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [a, d] = path[i],
        L = Math.hypot(a - x, d - z)
      b.local(x, 0, z, Math.atan2(z - d, a - x), () => {
        const end = path === sidewalk && i === 1 ? L - 3.54 : L,
          start = path === sidewalk && i === 2 ? 3.54 : 0
        const count = Math.ceil((end - start) / 10.88),
          w = (end - start) / count
        for (let k = 0; k < count; k++) {
          const u = start + (k + 0.5) * w
          b.box(
            '#fffaf1',
            u,
            -0.049 + i * 0.001 + (path === alley ? 0.006 : 0),
            0,
            w + 0.003,
            0.072,
            2.82,
            0,
            tile,
          )
          for (let side of [-1, 1]) b.box(stone, u, -0.034, side * 1.39, w, 0.087, 0.11)
        }
      })
    }
  }
  for (let i = -5; i <= 5; i++)
    b.box('#fff1cf', 81.31 + i * 0.64, -0.016, 39.97 - i * 0.025, 0.351, 0.012, 2.9, 0.038)
}
