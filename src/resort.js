import { T, V, texture, s, c, pi, cream, gold, iron, stone, gloss } from './kit.js'
import { plaster } from './details.js'
import { windows, globe, wetStone } from './lights.js'
import { material } from './museum.js'
import { northWalk } from './district.js'

const shell = '#ffc296',
  wood = '#633325',
  tile = '#b34431',
  white = '#ffefda',
  frame = '#492c2a',
  glass = '#355d74'
const canvas = new T.MeshPhongMaterial({ side: T.DoubleSide, shininess: 8 })
const awning = new T.SphereGeometry(1, 32, 12, 0, pi, 0, pi / 2)
const arch = new T.CircleGeometry(1, 24, 0, pi)
const arc = new T.TorusGeometry(1, 0.08, 6, 18, pi)
const glassMat = windows.clone()
glassMat.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
 vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
 float a=atan(ray.x,ray.z);
 float ridge=.026+.06*sin(a*13.)+.02*cos(a*31.)+.009*cos(a*121.);
 float sky=smoothstep(ridge-.006,ridge+.006,ray.y);
 vec3 light=mix(vec3(.064,.12,.08),vec3(.39,.72,1.),sky);
 light+=.04*cos(ray.y*57.+sin(a*16.));
 outgoingLight+=light*max(.015,dot(outgoingLight,vec3(.57)));
 #include <opaque_fragment>`,
  )
}
function sign(b, x, y, z, w, h, top, bottom, color, ink) {
  const map = texture(512, (g, n) => {
    g.fillStyle = color
    g.fillRect(0, 0, n, n)
    g.fillStyle = ink
    g.textAlign = 'center'
    g.scale(1, 1.9)
    g.font = 'bold 54px Arial'
    g.fillText(top, 256, 84, 463)
    g.font = 'bold 150px Georgia'
    g.fillText(bottom, 256, 226, 474)
  })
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
    new T.MeshPhongMaterial({ map, shininess: 6 }),
  )
}
function sash(b, x, y, w, h, door = false) {
  b.box(frame, x, y, 0.048, w + 0.15, h + 0.12, 0.16)
  b.box(glass, x, y, 0.14, w, h, 0.04, 0, glassMat)
  for (const j of door ? [0] : [-1, 1]) b.box(frame, x + j * w * 0.1667, y, 0.18, 0.072, h, 0.075)
  b.box(frame, x, y + h * 0.235, 0.18, w, 0.085, 0.081)
  b.box(wood, x, y - h * 0.5, 0.135, w + 0.28, 0.084, 0.25)
  if (door) {
    for (const j of [-1, 1]) {
      b.box('#6a3622', x + j * w * 0.25, y - h * 0.42, 0.2, w * 0.5, 0.37, 0.075)
      b.box(gold, x + 0.11 * j, y - 0.24, 0.254, 0.038, 0.39, 0.066)
    }
  }
}
function cornice(b, y, w) {
  for (const [dy, h, d, k] of [
    [-0.36, 0.09, 0.16, stone],
    [-0.12, 0.19, 0.3, cream],
    [0.021, 0.096, 0.44, white],
    [0.112, 0.125, 0.51, tile],
  ]) {
    b.box(k, 0, y + dy, 0, w + d, h, d * 2)
  }
  for (let x = -w / 2 + 0.23; x < w / 2; x += 0.52) b.box('#ffe0b9', x, y - 0.25, 0.154, 0.166, 0.23, 0.25)
}
function turret(b, x) {
  b.local(x, 0, -1.73, 0, () => {
    b.box(shell, 0, 7.63, 0, 3.98, 4.35, 3.98, 0, plaster)
    for (let i = 0; i < 4; i++)
      b.local(0, 0, 0, (i * pi) / 2, () =>
        b.local(0, 0, 1.992, 0, () => {
          cornice(b, 9.42, 4.15)
          for (const j of [-1, 1]) {
            for (let n = 0; n < 10; n++) b.box(white, j * 1.78, 5.92 + n * 0.351, 0, 0.512, 0.331, 0.222)
            const X = j * 0.64
            b.box(frame, X, 7.23, 0.043, 0.788, 1.35, 0.116)
            b.box(glass, X, 7.23, 0.115, 0.655, 1.26, 0.051, 0, windows)
            b.add(arch, glass, X, 7.9, 0.13, 0.36, 0.41, 1, 0, gloss)
            b.add(arc, wood, X, 7.9, 0.132, 0.38, 0.43, 0.38)
            b.box(frame, X, 7.91, 0.158, 0.784, 0.082, 0.08)
            b.box(white, X, 6.51, 0.094, 1.02, 0.108, 0.26)
          }
        }),
      )
    b.box(cream, 0, 9.48, 0, 4.83, 0.18, 4.83)
    b.cyl(tile, 0, 9.93, 0, 3.47, 0.84, 0.042, 4, pi / 4)
    for (let dx of [-1, 1])
      for (let dz of [-1, 1]) b.rod('#8f3828', [0, 10.36, 0], [2.43 * dx, 9.54, 2.43 * dz], 0.047)
  })
}
function hood(b, x) {
  b.local(x, 3.5, 0.18, 0, () => {
    b.add(awning, '#c52d2a', 0, 0, 0, 1.34, 1.21, 1.33, 0, canvas)
    for (let i = 0; i < 9; i++) {
      const a = (i * pi) / 8,
        dx = 1.34 * c(a),
        dz = 1.33 * s(a)
      for (let j = 0; j < 6; j++) {
        const u = (j * pi) / 12,
          v = u + pi / 12
        b.rod('#f79561', [dx * s(u), 1.21 * c(u), dz * s(u)], [dx * s(v), 1.21 * c(v), dz * s(v)], 0.013)
      }
    }
    for (let j = 0; j < 20; j++) {
      const a = ((j + 0.5) * pi) / 20
      b.box('#ad241e', 1.34 * c(a), -0.061, 1.33 * s(a), 0.218, 0.135, 0.043, pi / 2 - a)
      b.ball('#b62a23', 1.34 * c(a), -0.116, 1.33 * s(a), 0.108, 0.066, 0.023, pi / 2 - a)
    }
  })
}
function seafront(b, hip) {
  // Local +z looks towards the sea. The two towers sit over the two doors.
  b.local(-8.955, 0, -111.1, -pi / 2 + 0.012, () => {
    b.box(shell, 0, 2.75, 0, 19.65, 5.66, 0.35, 0, plaster)
    b.box(stone, 0, 0.42, 0.11, 19.75, 0.87, 0.24)
    cornice(b, 5.86, 19.83)
    for (const x of [-3.02, 0, 3.02]) b.local(x, 0, 0.162, 0, () => sash(b, 0, 2.807, 2.55, 2.87))
    for (const j of [-1, 1]) {
      const x = j * 6.67
      turret(b, x)
      b.local(x, 0, 0.2, 0, () => {
        b.box(shell, 0, 3.02, 0, 4.04, 5.97, 0.222, 0, plaster)
        for (const a of [-1, 1]) {
          b.box(white, 1.722 * a, 2.99, 0.16, 0.598, 5.45, 0.351, 0, plaster)
          b.box(cream, 1.722 * a, 5.452, 0.19, 0.75, 0.23, 0.443)
          b.box(stone, 1.722 * a, 0.43, 0.18, 0.713, 0.88, 0.448)
        }
        b.local(0, 0, 0.124, 0, () => sash(b, 0, 1.958, 1.814, 2.91, true))
        hood(b, 0)
        cornice(b, 5.9, 4.24)
        b.box('#653e2b', j * 1.7, 1.956, 0.358, 0.43, 0.545, 0.055)
        for (let k = 0; k < 6; k++) b.box(gold, j * 1.7, 2.12 - 0.07 * k, 0.39, 0.276, 0.016, 0.009)
      })
    }
    for (let i = 0; i < 18; i++)
      b.box(i % 3 ? '#ae6233' : '#c37a45', 0, 0.246, 0.13 + i * 0.143, 19.92, 0.516, 0.139)
    for (const j of [-1, 1])
      for (let i = 0; i < 3; i++)
        b.box('#be703c', 6.67 * j, 0.36 - 0.16 * i, 2.68 + i * 0.31, 2.78, 0.23, 0.32)
    for (let i = 0; i < 4; i++) {
      const x = [-3.2, -1.87, 0.67, 2.05][i]
      b.local(x, 0.51, 1.22, -0.13 + i * 0.067, () => {
        b.ao(0, 0, 1.55, 1.48)
        b.ball('#dda340', 0, 0.406, 0, 0.482, 0.441, 0.48)
        b.ball('#ffe09a', 0, 0.525, 0.174, 0.37, 0.314, 0.31)
        for (let j = 0; j < 10; j++) b.hoop('#96522a', 0, 0.42, 0, 0.49, 0.445, 0.012, (j * pi) / 10, 14)
      })
    }
    for (let k = 0; k < 3; k++) {
      const cord = (t) => [-9.32 + t * 6.215 + k * 6.215, 4.02 - 0.84 * 4 * t * (1 - t), 2.29]
      for (let i = 0; i < 13; i++) {
        const p = cord(i / 13)
        b.rod(iron, p, cord((i + 1) / 13), 0.011)
        b.cyl(iron, p[0], p[1] - 0.041, p[2], 0.026, 0.082)
        b.ball(cream, p[0], p[1] - 0.114, p[2], 0.054, 0.077, 0.054, 0, globe)
      }
    }
    for (const x of [-9.32, 9.32]) b.cyl(iron, x, 2.26, 2.29, 0.032, 3.53)
  })
  b.box(tile, 1.34, 5.755, -111.12, 21.32, 0.293, 20.44, 0.012)
  hip(
    b,
    [
      [-9.27, -121.15],
      [11.98, -121.3],
      [12.15, -100.88],
      [-9, -100.82],
    ],
    5.82,
    tile,
    true,
  )
  hip(
    b,
    [
      [-8.93, -101],
      [12.08, -101.17],
      [12.15, -89.12],
      [-8.8, -89.02],
    ],
    4.43,
    tile,
    true,
  )
  hip(
    b,
    [
      [-1.71, -89.14],
      [12.19, -89.21],
      [12.25, -82.33],
      [-1.65, -82.25],
    ],
    4.43,
    tile,
    false,
  )
  b.box(shell, 1.45, 5.03, -111, 20.65, 1.67, 19.93, 0.012, plaster)
  for (const [x, z, r, w] of [
    [1.31, -121.05, pi, 20.73],
    [11.97, -101.74, pi / 2, 38.52],
    [5.3, -82.32, 0, 13.43],
    [-8.73, -95, -pi / 2, 11.86],
  ]) {
    b.local(x, 0, z, r, () => {
      cornice(b, 4.39, w)
      const n = Math.floor(w / 3.5)
      for (let i = 0; i < n; i++) sash(b, ((i + 0.5) / n - 0.5) * w, 2.24, 1.54, 2.3)
    })
  }
  // Glass veranda towards Krepostnaya, treated separately from the mapped stone walls.
  b.local(-9, 0, -85.35, -pi / 2, () => {
    b.box('#733927', 0, 3.65, -3.9, 22.05, 0.26, 8.48)
    b.box('#a9522a', 0, 0.253, -3.76, 22.05, 0.58, 8.26)
    for (let k = -5; k <= 5; k++) {
      b.box(glass, 2 * k, 2.06, 0, 1.95, 2.99, 0.079, 0, glassMat)
      b.box(wood, 2 * k - 0.97, 2.07, 0.06, 0.142, 3.21, 0.17)
    }
    for (let j = 0; j < 6; j++) b.box('#713b23', 0, 3.277 + j * 0.11, 0.18, 22.14, 0.097, 0.18)
    sign(b, 0, 3.53, 0.295, 3.42, 0.695, 'К А Ф Е', 'VOICE', '#63321f', '#fff2dd')
    for (let j of [-1, 1]) b.box(glass, j * 11, 2, -3.9, 0.16, 3.05, 8, 0, windows)
  })
}
function rail(b, x, z, X, Z, high = 1.11) {
  const L = Math.hypot(X - x, Z - z)
  b.local(x, 0, z, Math.atan2(z - Z, X - x), () => {
    b.box('#b59b84', L / 2, 0.095, 0, L, 0.28, 0.18)
    for (let y of [0.36, high]) b.box(iron, L / 2, y, 0, L, 0.051, 0.056)
    const n = Math.ceil(L / 0.152)
    for (let i = 0; i <= n; i++) b.box(iron, (L * i) / n, (high + 0.3) / 2, 0, 0.022, high - 0.16, 0.026)
    const N = Math.ceil(L / 2.3)
    for (let j = 0; j <= N; j++) {
      const a = (L * j) / N
      b.box(iron, a, high * 0.51, 0, 0.081, high * 1.02, 0.081)
      b.ball(iron, a, high + 0.07, 0, 0.068)
    }
  })
}
function gate(b) {
  b.local(74.39, 0, -135.3, pi / 2, () => {
    b.box('#fff7e2', 0, 2, -1.85, 4.14, 4.12, 3.75)
    for (let i = 0; i < 31; i++) b.box('#f8ebd9', 0, 0.265 + i * 0.122, 0.043, 4.168, 0.116, 0.041)
    b.box('#3e74a0', 0, 0.124, 0, 4.31, 0.27, 0.25)
    b.box('#fcead2', 0, 2.48, 0.082, 1.82, 1.98, 0.088)
    b.box(glass, 0, 2.48, 0.144, 1.629, 1.82, 0.066, 0, glassMat)
    for (let x of [-0.54, 0, 0.54]) b.box(cream, x, 2.48, 0.198, 0.061, 1.851, 0.053)
    b.box(white, 0, 2.91, 0.193, 1.67, 0.077, 0.073)
    b.box(stone, 0, 1.434, 0.156, 1.89, 0.083, 0.32)
    for (let i = 0; i < 20; i++) b.box('#fff1da', 0, 4.053 + i * 0.049, 0, 4.22 - i * 0.205, 0.056, 0.125)
    for (let j of [-1, 1]) {
      b.box('#60717c', j * 1.157, 4.52, -1.84, 2.61, 0.14, 4.48, [0, 0, -j * 0.437])
      b.box(cream, j * 1.157, 4.49, 0.409, 2.61, 0.16, 0.086, [0, 0, -j * 0.437])
    }
    sign(b, 0, 4.32, 0.104, 2.15, 0.881, 'САНАТОРИЙ', 'МАЯК', '#fff1da', '#193b7d')
    b.box(cream, 0, 0.061, 0.291, 4.48, 0.134, 0.69)
    for (const j of [-1, 1]) {
      const L = j === -1 ? 1.66 : 4.7
      b.local(j * (2.15 + L / 2), 0, 0, 0, () => {
        for (let a of [-1, 1]) {
          b.box(iron, (a * L) / 2, 0.8, 0, 0.11, 1.69, 0.13)
          b.ball(gold, (a * L) / 2, 1.69, 0, 0.076)
        }
        for (let y of [0.148, 1.24, 1.46]) b.box(iron, 0, y, 0, L, 0.059, 0.067)
        for (let i = 1; i < Math.round(L / 0.136); i++)
          b.cyl(iron, L * (i / Math.round(L / 0.136) - 0.5), 0.854, 0, 0.016, 1.449)
      })
    }
    b.box('#88602b', -2.99, 1, 0.034, 0.56, 0.331, 0.034)
    for (let x of [-2.26, 2.26]) {
      b.cyl(iron, x, 1.09, 0.18, 0.047, 2.21)
      b.ball(white, x, 2.294, 0.18, 0.143, 0.151, 0.143, 0, globe)
    }
  })
  rail(b, 74.39, -131.49, 74.22, -121.64, 1.5)
  rail(b, 74.22, -121.64, 73.02, -35.15)
  rail(b, 74.39, -142.22, 74.15, -149.5, 1.52)
  rail(b, 74.15, -149.5, 82.28, -149.42, 1.52)
  rail(b, 82.28, -149.42, 82.75, -186, 1.52)
}
export function resort(b, id, hip) {
  if (id === '223519432') {
    seafront(b, hip)
    return true
  }
  if (id !== '223519454') return false
  b.box(tile, 56, 7.77, -115.81, 34.4, 0.175, 12.12)
  // Older two-storey block facing the gate, with a lighter stone return on Lechebnaya.
  hip(
    b,
    [
      [38.85, -121.84],
      [73.15, -121.84],
      [73.15, -109.77],
      [38.85, -109.77],
    ],
    7.78,
    tile,
    true,
  )
  hip(
    b,
    [
      [60.1, -112],
      [73.21, -112],
      [73.21, -96.92],
      [60.1, -96.92],
    ],
    7.78,
    '#ac5542',
    false,
  )
  for (const [x, z, r, w, k] of [
    [56, -121.76, pi, 34, true],
    [73.1, -109.4, pi / 2, 24.5, false],
    [49.7, -109.88, 0, 21, false],
    [66.72, -97.15, 0, 12.74, false],
    [60.25, -103.58, -pi / 2, 12.6, false],
    [39, -115.8, -pi / 2, 11.7, true],
  ]) {
    b.local(x, 0, z, r, () => {
      b.box(k ? '#edb265' : '#efd9b7', 0, 3.81, 0, w, 7.84, 0.104, 0, plaster)
      for (let y of [0.48, 3.72, 7.49]) b.box(k ? '#af522a' : white, 0, y, 0, w + 0.12, 0.174, 0.296)
      const n = Math.floor(w / 3.2)
      for (let i = 0; i < n; i++) {
        let X = ((i + 0.5) / n - 0.5) * w
        for (let y of [2.089, 5.624]) {
          b.box(k ? '#983d24' : white, X, y, 0.089, 1.784, 2.298, 0.162)
          b.box(glass, X, y, 0.177, 1.49, 2.057, 0.06, 0, windows)
          for (let j of [-1, 1]) b.box(cream, X + 0.245 * j, y, 0.228, 0.057, 2.092, 0.056)
          b.box(white, X, y + 0.458, 0.244, 1.54, 0.065, 0.044)
          b.box(cream, X, y - 1.128, 0.175, 1.867, 0.12, 0.306)
          if (k) b.add(arc, '#ad4624', X, y + 1.086, 0.16, 0.842, 0.336, 0.84)
        }
      }
      if (k)
        for (let j of [-1, 1])
          for (let i = 0; i < 18; i++)
            b.box(
              i % 2 ? '#bb572e' : '#ffe19f',
              j * (w / 2 - 0.303),
              0.29 + i * 0.42,
              0.086,
              0.664,
              0.391,
              0.287,
            )
    })
  }
  return true
}

export function grounds(b) {
  gate(b)
  const pavers = material(10, 2.1)
  for (let i = 1; i < northWalk.length - 1; i++) {
    const [x, z] = northWalk[i - 1],
      [u, v] = northWalk[i],
      len = Math.hypot(u - x, v - z)
    const n = Math.ceil(len / 10),
      l = len / n
    b.local(x, 0, z, Math.atan2(z - v, u - x), () => {
      for (let j = 0; j < n; j++) {
        b.box('#ffefd6', (j + 0.5) * l, -0.061 + 0.001 * i, 0, l + 0.01, 0.114, 2.07, 0, pavers)
        for (const side of [-1, 1]) b.box(stone, (j + 0.5) * l, -0.035, side * 1.03, l, 0.087, 0.104)
      }
    })
  }
  const apron = material(12, 12)
  b.box('#dfd4cc', 80.43, -0.054, -135.55, 12.02, 0.059, 12.1, 0, apron)
  b.box('#ede0cc', -12.72, -0.06, -102, 6.65, 0.108, 57, 0.014, material(6.65, 57))
  b.box('#cabbab', 32.6, -0.05, -134, 84, 0.05, 5.1, 0.018)
  b.box('#dfccab', 16.28, -0.056, -82, 4.14, 0.051, 92, -0.012)
  b.box('#d9b786', 27.3, 0.047, -93.83, 18.3, 0.197, 13.27)
  b.box(cream, 27.3, 0.166, -93.83, 16.75, 0.081, 11.83)
  b.box('#26baca', 27.3, 0.205, -93.83, 15.95, 0.069, 11.09, 0, gloss)
  for (let x = 0; x < 5; x++) b.box('#167e9e', 27.3, 0.242, -98.1 + x * 2.15, 15.52, 0.012, 0.07)
  for (let j = 0; j < 2; j++) {
    const z = -138.5 + j * 3.1
    b.box('#dbcea5', 79.69, -0.016, z, 0.046, 0.014, 2.45)
  }
  for (let z of [-139.8, -136.9]) {
    b.box('#e6e1d0', 77.4, -0.005, z, 4.66, 0.018, 0.106)
  }
}
