import { T, V, s, c, pi, tau, texture, cream, gloss, iron, gold, stone } from './kit.js'
import { site, rand, towerExtension } from './site.js'
import { mapped } from './geography.js'
import { fresnel } from './details.js'
import { air } from './climate.js'
export function lighthouse(b) {
  const plaster = texture(512, (g, n) => {
    g.fillStyle = '#eeeae5'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 8; i++)
      for (let j = -1; j < 6; j++) {
        const x = ((j + (i % 2) * 0.5) * n) / 6,
          y = i * 64
        g.fillStyle = 'rgba(142,112,99,' + rand(0.035, 0.22) + ')'
        g.fillRect(x, y, n / 6, 64)
        g.strokeStyle = '#82665991'
        g.lineWidth = 2.3
        g.strokeRect(x, y, n / 6, 64)
        g.strokeStyle = '#ffffffe0'
        g.strokeRect(x + 1.5, y + 1.5, n / 6 - 2, 62)
      }
    for (let i = 0; i < 41000; i++) {
      g.fillStyle = i % 2 ? '#ffffff80' : '#86664220'
      g.fillRect(rand(0, n), rand(0, n), rand(1, 6), rand(1, 3))
    }
  })
  plaster.repeat.set(mapped ? 7 : 5, mapped ? 1.22 : 0.91)
  const wall = new T.MeshPhongMaterial({
    map: plaster,
    bumpMap: plaster,
    bumpScale: 0.079,
    specular: 0x090604,
  })
  wall.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = air.lamps
    shader.vertexShader =
      'varying vec3 towerP;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n towerP=(instanceMatrix*vec4(position,1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 towerP; uniform float lamps;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    float angle=atan(towerP.x,towerP.z);
    float flood=pow(.5+.5*cos(4.*angle+.36),3.)/(1.+towerP.y*towerP.y*.038);
    outgoingLight+=lamps*diffuseColor.rgb*(vec3(.094,.087,.135)+vec3(.68,.34,.12)*flood);
    #include <opaque_fragment>`,
      )
  }
  const lens = new T.MeshPhongMaterial({
    color: 0xfd1211,
    emissive: 0xff2103,
    emissiveIntensity: 0.79,
    shininess: 62,
    specular: 0xffbb78,
  })
  const slit = new T.MeshPhongMaterial({ emissive: 0xffa044, emissiveIntensity: 0 })
  let rings
  const glass = new T.MeshPhongMaterial({
    color: 0xa2d7ee,
    emissive: 0xc4050a,
    emissiveIntensity: 0.47,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
    shininess: 110,
    specular: 0xffffff,
  })
  b.local(site.tower[0], 0, site.tower[1], mapped ? -0.36 : -0.1, () => {
    const band = (k, y, h, r, top = r, mat) => b.cyl(k, 0, y + h / 2, 0, r, h, top, 8, pi / 8, mat)
    if (mapped) {
      b.m.multiply(new T.Matrix4().makeScale(0.89, 1, 0.89))
      b.ao(0, 0, 12, 12, 0.028)
      // Raised octagonal plinth, pilasters and blind recessed bays of the seaward elevation.
      const light = '#fff8e9',
        dark = '#292933',
        h0 = 3.92,
        H = 11.41 + towerExtension,
        course = (H - h0) / 5
      band('#90765c', -0.08, 0.37, 4.14)
      band(light, 0.29, h0 - 0.47, 4.0, 3.98, wall)
      band(stone, h0 - 0.22, 0.13, 4.085)
      band(light, h0 - 0.09, 0.09, 4.1, 3.96)
      for (let j = 0; j < 5; j++) {
        const y = h0 + j * course,
          k = j % 2 ? light : dark,
          r = 3.82 - j * 0.036
        band(k, y, course, r, r - 0.036, wall)
        for (let i = 0; i < 8; i++) {
          b.local(0, 0, 0, (pi * i) / 4, () => {
            const z = (r - 0.018) * Math.cos(pi / 8)
            for (const sign of [-1, 1]) {
              const x = sign * (r - 0.018) * 0.315
              b.box(k, x, y + course / 2, z, 0.49, course - 0.012, 0.235, [-0.0115, 0, 0])
              b.box(
                k,
                x - sign * 0.24,
                y + course / 2,
                z + 0.045,
                0.069,
                course - 0.012,
                0.089,
                [-0.0115, 0, 0],
              )
              if (j === 3) {
                for (const [offset, w, d] of [
                  [0.13, 0.64, 0.31],
                  [1.37, 0.68, 0.34],
                  [1.53, 0.81, 0.39],
                ]) {
                  b.box('#ffedd8', x, y + offset, z, w, 0.135, d)
                }
              }
            }
            if (j === 3) for (const y0 of [1.32, 1.52]) b.box(light, 0, y + y0, z, 2.88, 0.125, 0.23)
            if (i % 2 === 0 && j !== 0) {
              const d = z + 0.05,
                mid = y + course * 0.48
              b.box(j % 2 ? stone : '#191a25', 0, mid, d, 0.435, 1.17, 0.142)
              b.ball(k, 0, mid + 0.55, d, 0.218, 0.193, 0.072)
              b.box('#1e2331', 0, mid, d + 0.092, 0.28, 1.02, 0.054)
              b.ball('#1e2331', 0, mid + 0.481, d + 0.088, 0.14, 0.176, 0.039)
              b.box('#916847', 0, mid, d + 0.122, 0.133, 0.874, 0.021, 0, slit)
              b.box(gold, 0, mid + 0.1, d + 0.143, 0.285, 0.031, 0.026)
              b.box(k, 0, mid - 0.6, d + 0.045, 0.573, 0.101, 0.31)
            }
            if (!j && i === 2) {
              b.box(stone, 0, 1.43, 3.66, 1.75, 2.91, 0.37)
              b.box('#413133', 0, 1.45, 3.86, 1.47, 2.67, 0.1)
              for (let q = 0; q < 3; q++)
                b.box(stone, 0, 0.052 + q * 0.095, 4.24 - q * 0.146, 2.32 - q * 0.18, 0.12, 1.1)
              for (let a of [-1, 1]) b.box('#89614b', a * 0.363, 1.47, 3.943, 0.63, 2.4, 0.064)
              b.ball(gold, 0.12, 1.48, 4.01, 0.066)
            }
          })
        }
      }
      band('#232530', H - 0.76, 0.125, 3.785)
      band('#171d28', H - 0.11, 0.118, 3.84)
    } else {
      b.ao(0, 0, 7.6, 7.6)
      band('#b69d91', -0.06, 0.38, 2.7, 2.7, wall)
      band(cream, 0.32, 0.1, 2.69, 2.61)
      band('#ffefd6', 0.42, 0.83, 2.59, 2.42, wall)
      band(stone, 1.25, 0.06, 2.46)
      band(cream, 1.31, 0.1, 2.49)
      const course = 2 + towerExtension / 5
      for (let i = 0; i < 5; i++) {
        let k = i % 2 ? '#fff5e7' : '#343341',
          r = 2.39 - i * 0.108
        band(k, 1.41 + i * course, course, r, r - 0.108, wall)
        for (let a = 0; a < 4; a++)
          b.local(0, 0, 0, (a * pi) / 2, () => {
            let z = (r - 0.055) * 0.92388,
              y = 1.41 + (i + 0.5) * course
            if (!i) {
              if (a === 1) {
                b.box(iron, 0, 1.3, z, 0.98, 2.3, 0.19)
                b.box('#68402d', 0, 1.28, z + 0.1, 0.82, 2.1, 0.07)
                b.ball(gold, 0.28, 1.25, z + 0.15, 0.048)
              }
              return
            }
            const trim = i % 2 ? stone : '#21212a'
            b.box(trim, 0, y - 0.06, z, 0.38, 0.84, 0.114)
            b.ball(trim, 0, y + 0.34, z, 0.192, 0.19, 0.053)
            b.box('#141523', 0, y - 0.045, z + 0.064, 0.24, 0.77, 0.024)
            b.ball('#161722', 0, y + 0.32, z + 0.061, 0.12, 0.128, 0.018)
            b.box('#ffb657', 0, y, z + 0.08, 0.06, 0.65, 0.012, 0, slit)
            b.box(gold, 0, y, z + 0.09, 0.21, 0.03, 0.019)
            b.box(i % 2 ? cream : iron, 0, y - 0.495, z + 0.034, 0.46, 0.085, 0.19)
          })
      }
    }
    // Shift the complete lantern assembly without distorting its circular optics.
    b.m.multiply(new T.Matrix4().makeTranslation(0, towerExtension, 0))
    if (mapped) {
      band('#22212c', 11.41, 0.63, 3.64)
      band(cream, 11.41, 0.09, 3.9)
      for (let i = 0; i < 8; i++)
        b.local(0, 0, 0, (i * pi) / 4, () => {
          for (let x of [-1.19, -0.4, 0.4, 1.19]) {
            b.box(cream, x, 11.743, 3.45, 0.52, 0.52, 0.36)
            b.box(stone, x, 11.977, 3.45, 0.614, 0.127, 0.477)
          }
        })
      band(cream, 12, 0.12, 3.998)
      band('#ffe4c7', 12.12, 0.28, 3.96, 4.075)
      band(cream, 12.4, 0.24, 4.09)
      band('#48424a', 12.64, 0.11, 4.05)
      for (let j = 0; j < 48; j++) {
        const a = (tau * j) / 48,
          x = 3.55 * c(a),
          z = 3.55 * s(a)
        b.cyl(iron, x, 13.23, z, j % 4 ? 0.024 : 0.05, 1)
      }
      for (let y of [12.87, 13.28, 13.7]) b.hoop(iron, 0, y, 0, 3.55, 3.55, 0.04, [pi / 2, 0, 0], 64, gloss)
      b.m.multiply(new T.Matrix4().makeScale(1.62, 1, 1.62))
    } else {
      band(cream, 11.41, 0.11, 1.94)
      band('#ffedd4', 11.52, 0.47, 1.92, 2.08)
      band(stone, 11.99, 0.1, 2.12)
      for (let i = 0; i < 8; i++)
        b.local(0, 0, 0, (i * pi) / 4, () => {
          for (let x of [-0.56, 0, 0.56]) {
            b.box(stone, x, 12.12, 1.93, 0.19, 0.36, 0.25, [-0.3, 0, 0])
            b.box(cream, x, 12.24, 2.01, 0.26, 0.18, 0.26)
          }
        })
      band(cream, 12.3, 0.12, 2.26)
      band('#e6c6a9', 12.42, 0.12, 2.27, 2.39)
      band(cream, 12.54, 0.21, 2.41)
    }
    if (mapped)
      b.m
        .multiply(new T.Matrix4().makeTranslation(0, 14.06, 0))
        .multiply(new T.Matrix4().makeScale(1, 1.15, 1))
        .multiply(new T.Matrix4().makeTranslation(0, -14.06, 0))
    b.cyl(iron, 0, 12.82, 0, 1.49, 0.18, 1.49, 32)
    if (!mapped)
      for (let y of [12.87, 13.43, 13.65])
        b.hoop(iron, 0, y, 0, 2.04, 2.04, y === 13.65 ? 0.039 : 0.022, [pi / 2, 0, 0], 64, gloss)
    if (!mapped)
      for (let i = 0; i < 60; i++)
        b.local(0, 0, 0, (i * tau) / 60, () => b.cyl(iron, 2.04, 13.2, 0, i % 5 ? 0.016 : 0.035, 0.93))
    b.cyl(0xffffff, 0, 14.01, 0, 1.45, 2.23, 1.45, 16, 0, glass)
    for (let i = 0; i < 16; i++)
      b.local(0, 0, 0, (i * tau) / 16, () => {
        b.cyl(iron, 0, 14, 1.46, 0.028, 2.33)
        b.rod(gold, [0, 13.49, 1.46], [0.56, 14.97, 1.343], 0.016)
        b.rod(iron, [0, 15, 1.46], [0.56, 14.13, 1.343], 0.015)
      })
    for (let y of [13, 14.08, 15.1]) b.hoop(gold, 0, y, 0, 1.47, 1.47, 0.038, [pi / 2, 0, 0], 48, gloss)
    b.cyl(iron, 0, 13.14, 0, 0.69, 0.45)
    const ruby = new T.MeshPhongMaterial({
      emissive: 0xb60601,
      emissiveIntensity: 0.64,
      specular: 0xffc089,
      shininess: 72,
    })
    b.ball(0xffffff, 0, 14.06, 0, 0.861, 1, 0.861, 0, lens)
    for (let i = -6; i <= 6; i++) {
      const r = 0.9 * Math.sqrt(1 - (i * 0.145) ** 2)
      b.hoop('#ad080b', 0, 14.06 + i * 0.145, 0, r, r, 0.055, [pi / 2, 0, 0], 40, ruby)
    }
    for (let a = 0; a < 4; a++)
      b.local(0, 0, 0, (a * pi) / 2, () => {
        for (let r of [0.22, 0.36, 0.52, 0.67])
          b.hoop('#ff6832', 0, 14.06, 0.87 - r * 0.22, r, r, 0.036, 0, 32, gloss)
        b.ball('#ffec87', 0, 14.06, 0.89, 0.124, 0.124, 0.04, 0, new T.MeshBasicMaterial())
      })
    rings = fresnel(b)
    b.cyl(iron, 0, 15.18, 0, 1.65, 0.12, 1.62, 32)
    b.cyl(cream, 0, 15.27, 0, 1.63, 0.085, 1.55, 32)
    b.add(
      new T.SphereGeometry(1, 32, 12, 0, tau, 0, pi / 2),
      mapped ? '#abccda' : '#dddde0',
      0,
      15.28,
      0,
      1.5,
      1.03,
      1.5,
    )
    if (mapped) {
      for (let j = 0; j < 12; j++)
        b.local(0, 0, 0, (j * tau) / 12, () => {
          b.rod(iron, [2.08, 12.76, 0], [2.25, 15.37, 0], 0.016)
          b.rod(iron, [2.25, 15.37, 0], [1.6, 15.24, 0], 0.017)
        })
      b.hoop(iron, 0, 15.37, 0, 2.25, 2.25, 0.019, [pi / 2, 0, 0], 48)
    }
    for (let i = 0; i < 12; i++)
      b.local(0, 0, 0, (i * pi) / 6, () => {
        for (let j = 0; j < 7; j++) {
          const point = (k) => [1.51 * c((k * pi) / 14), 15.3 + 1.04 * s((k * pi) / 14), 0]
          b.rod('#a09387', point(j), point(j + 1), 0.023)
        }
      })
    b.cyl(gold, 0, 16.36, 0, 0.235, 0.19, 0.095)
    b.ball(cream, 0, 16.66, 0, 0.237, 0.27, 0.237, 0, gloss)
    b.cyl(iron, 0, 17.12, 0, 0.045, 0.58, 0.008)
    if (mapped) {
      b.rod(iron, [-0.34, 17.146, 0], [0.34, 17.146, 0], 0.014)
      b.rod(iron, [0, 17.124, -0.32], [0, 17.124, 0.32], 0.013)
      b.rod(iron, [-0.23, 17.33, 0], [0.305, 17.33, 0], 0.014)
      b.box('#80462c', 0.222, 17.33, 0, 0.15, 0.13, 0.025)
    }
  })
  return { lens, rings, slit }
}
