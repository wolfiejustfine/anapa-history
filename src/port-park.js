import { c, s, pi, cream, gold, iron, V } from './kit.js'
import { pick, rand, mix } from './site.js'
import { pier, trail, centralBlocks } from './central-data.js'
import { crown } from './garden.js'
import { globe, quayLights } from './lights.js'
import { nearest } from './district.js'
import { route, atDistance, radius, grade, quayY, tripLength, sea, rim } from './port-path.js'
import { houses, roads } from './harbor-data.js'
const green = ['#a2ad34', '#788e2b', '#426b2d', '#66872d', '#889b2e'],
  flowers = ['#f03756', '#da4d33', '#9762ce', '#fff6da', '#ffc93f']
export function pine(b, x, y, z, h, slim = false) {
  const r = h * 0.337
  b.ao(x, z, r * 3.1, r * 2.7, y + 0.039)
  b.cyl('#7f5039', x, y + h * 0.32, z, h * 0.033, h * 0.78, h * 0.017, 7)
  if (slim) {
    crown(b, x, y + h * 0.51, z, h * 0.124, h * 0.51, h * 0.13, '#36572c')
    crown(b, x, y + h * 0.74, z, h * 0.091, h * 0.33, h * 0.09, '#53782e')
    for (let j = 0; j < 12; j++) {
      const f = j / 13,
        w = h * (0.098 - 0.063 * f)
      crown(
        b,
        x + c(j * 2.39) * w,
        y + h * (0.23 + f * 0.7),
        z + s(j * 2.39) * w,
        0.71 * w,
        h * 0.16,
        0.71 * w,
        pick(green),
      )
    }
    return
  }
  const leaf = pick(green)
  for (let j = 0; j < 6; j++) {
    const q = j * 2.4 + x,
      d = r * rand(0.55, 1.08),
      X = x + c(q) * d,
      Z = z + s(q) * d,
      Y = y + h * rand(0.66, 0.84)
    b.rod('#855333', [x, y + h * 0.428, z], [X, Y, Z], h * 0.024, h * 0.012, 5)
    crown(b, X, Y, Z, r * 0.85, r * 0.56, r * 0.76, leaf)
    crown(b, X, Y + 0.27 * r, Z, r * 0.68, r * 0.51, r * 0.71, pick(green))
  }
  crown(b, x, y + 0.88 * h, z, r, r * 0.49, r, leaf)
}
export function light(b, x, y, z) {
  quayLights.push(V(x, y + 3.77, z).applyMatrix4(b.m))
  b.cyl(iron, x, y + 0.29, z, 0.148, 0.72, 0.093)
  b.cyl('#354554', x, y + 1.91, z, 0.073, 3.27, 0.048)
  for (const j of [0, -1, 1]) {
    const X = x + j * 0.415,
      Y = y + 3.89 - Math.abs(j) * 0.34
    if (j) b.rod(iron, [x, y + 2.99, z], [X, Y - 0.24, z], 0.05)
    b.cyl(gold, X, Y - 0.247, z, 0.084, 0.144, 0.139)
    b.ball(cream, X, Y, z, 0.219, 0.248, 0.219, 0, globe)
  }
}
export function plant(b, x, y, z, r) {
  b.ao(x, z, r * 3, r * 3, y + 0.032)
  b.cyl('#f2cc98', x, y + 0.143, z, 0.81 * r, 0.467, r, 10)
  b.rock('#688327', x, y + 0.48, z, r, 0.57 * r, r, 0, true)
  for (let k = 0; k < 22; k++) {
    const a = k * 2.4,
      f = 0.72 * Math.sqrt(k / 22)
    b.rock(
      flowers[Math.floor(x * x) % flowers.length],
      x + r * f * c(a),
      y + 0.51 + r * (0.65 - 0.36 * f),
      z + r * f * s(a),
      0.101,
      0.134,
      0.093,
      k,
      true,
    )
  }
  const col = pick(flowers)
  for (let j = 0; j < 11; j++) {
    const h = r * rand(0.11, 0.72)
    b.rock(
      col,
      x + h * c(2.4 * j),
      y + 0.49 + (1 - (h / r) * 0.5) * r * 0.58,
      z + h * s(2.4 * j),
      r * 0.209,
      r * 0.19,
      r * 0.21,
      j,
      true,
    )
  }
}
export function seat(b, x, y, z, yaw) {
  b.local(x, y, z, yaw, () => {
    b.ao(0, 0, 1.64, 3.44)
    for (let j of [-0.78, 0.78]) {
      for (let a of [-0.21, 0.21]) b.cyl(iron, a, 0.2, j, 0.044, 0.52)
      b.box(iron, 0.21, 0.65, j, 0.058, 0.74, 0.071)
      b.box(iron, 0, 0.444, j, 0.56, 0.11, 0.08)
    }
    for (let j = 0; j < 5; j++) {
      b.box('#ce7842', j * 0.11 - 0.216, 0.491, 0, 0.096, 0.06, 2.13)
      b.box('#de8c47', 0.19, 0.569 + j * 0.107, 0, 0.066, 0.094, 2.13)
    }
  })
}
function walk(b) {
  let last
  for (let d = 189; d < tripLength - 12; d += 2.34) {
    const center = atDistance(d)
    if (center.x > 933) break
    const w = center.x < 859 ? 3.13 : center.x < 900 ? 1.77 : 2.68
    const { x, z } = atDistance(d, -w),
      y = grade(x)
    if (last) {
      const [u, h, v] = last
      b.rod(cream, [x, y - 0.027, z], [x, y + 1.07, z], 0.099)
      b.ball(cream, x, y + 1.111, z, 0.133)
      for (let dy of [0.106, 0.846, 1.018])
        b.rod(
          dy === 1.018 ? '#bd9057' : cream,
          [x, y + dy, z],
          [u, h + dy, v],
          dy === 1.018 ? 0.066 : 0.044,
        )
      for (let j = 1; j <= 6; j++) {
        const t = j / 7
        b.cyl(cream, mix(x, u, t), mix(y, h, t) + 0.489, mix(z, v, t), 0.032, 0.758, 0.032, 5)
      }
    }
    last = [x, y, z]
  }
  for (let d = 194, j = 0; d < tripLength - 15; d += 8.7, j++) {
    const { x, z, yaw } = atDistance(d, atDistance(d).x < 859 ? 3.74 : 2.76)
    if ((x > 855 && x < 903) || nearest(x, z, route).dist < 3.19) continue
    if (j % 2 === 0) light(b, x, grade(x), z)
    else if (j % 4 === 1) seat(b, x, grade(x), z, yaw)
    else plant(b, x, grade(x), z, 0.81)
    if (x > 914) continue
    const p = atDistance(d + 2.6, rand(8.7, 11.6))
    if (nearest(p.x, p.z, route).dist > 8.5) pine(b, p.x, grade(p.x), p.z, rand(5.2, 9), j % 4 === 1)
    if (x > 102 && x < 844 && j % 3 === 0) {
      const t = atDistance(d + 4, -5.1)
      if (nearest(t.x, t.z, route).dist > 4.5) plant(b, t.x, grade(t.x), t.z, 1.17)
    }
  }
  for (let j = 0; j < 24; j++) {
    const x = 866.18 + (10.83 * (j + 0.5)) / 24,
      z = -637.4 + (1.77 * (j + 0.5)) / 24
    b.box('#f5dabd', x, grade(x) - 0.02, z, 0.49, 0.197, 3.41, 0)
  }
}
function contains(p, x, z) {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, d] = p[i],
      [u, v] = p[j]
    if (d > z !== v > z && x < ((u - a) * (z - d)) / (v - d) + a) hit = !hit
  }
  return hit
}
function beach(b) {
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 26; k++) {
      const x = 208 + 5.25 * k,
        z = -537 - Math.max(0, x - 244) * 0.344 + j * 6.4
      b.local(x, quayY, z, 0.31, () => {
        b.cyl(cream, 0, 1, 0, 0.051, 2.31)
        b.cyl(pick(['#e56237', '#227aa4', '#26a1af', '#e4ac39']), 0, 2.26, 0, 1.96, 0.68, 0.069, 10)
        b.cyl('#fff6de', 0, 2.51, 0, 0.78, 0.28, 0.044, 10)
        for (const i of [-1, 1]) {
          b.box('#fdedcc', i, 0.172, -0.87, 0.72, 0.254, 1.83)
          b.box('#70b1cc', i, 0.385, -0.21, 0.7, 0.415, 0.68, [-0.39, 0, 0])
        }
      })
    }
}
function dock(b) {
  for (const [x, z, r, count] of [
    [944, -687, -0.46, 5],
    [992, -663, -0.46, 4],
    [1063, -633, -0.146, 4],
    [1057, -601, -0.32, 3],
    [859, -666, -0.32, 4],
    [1025, -623, -0.41, 3],
    [1005, -565, -0.38, 1],
  ]) {
    b.local(x, quayY, z, r, () => {
      b.box('#ffedc5', 0, 0.08, 0, count * 6, 0.37, 4.35)
      b.box('#778c2a', 0, 0.24, 0, count * 6 - 0.35, 0.15, 4.01)
      for (let i = 0; i < count; i++) {
        const a = (i - (count - 1) / 2) * 6
        pine(b, a, 0, 0, rand(5.5, 8), i % 4 === 2)
        plant(b, a + 2, 0.28, 0, 1.08)
      }
    })
  }
  for (const [a, d, u, v] of [
    [922, -727, 942, -790],
    [980, -701, 1009, -763],
    [1038, -671, 1052, -766],
    [1131, -678, 1184, -747],
  ]) {
    const w = Math.hypot(u - a, v - d)
    for (let j = 1; j < w; j += 14)
      light(b, a + ((u - a) * j) / w + (a > 1020 ? 1 : -1), quayY, d + ((v - d) * j) / w - 0.22)
  }
  const blue = '#2779a0'
  // Movable canopies and check-in huts, open toward the basin.
  for (const [x, z, r, count] of [
    [946, -695, -0.464, 6],
    [994, -671, -0.457, 5],
    [1065, -641, -0.146, 4],
    [866, -671, -0.32, 6],
  ]) {
    b.local(x, quayY, z, r, () => {
      b.box('#bfaa93', 0, -0.071, 0, count * 6 + 5, 0.11, 10)
      for (let i = 0; i < count; i++) {
        const a = (i - (count - 1) / 2) * 6
        b.box(i % 2 ? blue : '#ee9451', a, 1.13, 0, 4.35, 2.34, 3.43)
        b.box('#ffe9ca', a, 1.3, -1.73, 3.65, 1.41, 0.2)
        b.box('#2b5366', a, 1.3, -1.87, 3.4, 1.17, 0.13)
        b.box(cream, a, 2.48, 0, 4.91, 0.36, 4.33)
        for (let j = -4; j <= 4; j++)
          b.box(j % 2 ? cream : blue, a + j * 0.52, 2.14, -2.61, 0.53, 0.11, 1.38, [-0.32, 0, 0])
      }
    })
  }
  b.local(1034.1, quayY, -567.15, -0.59, () => {
    for (let j of [-1, 1]) {
      light(b, 5.51 * j, 0, 1.93)
      plant(b, 2.98 * j, 0, 0.89, 0.465)
      for (let i = 0; i < 5; i++) {
        const x = j * (5.2 + i * 0.45)
        b.box(i % 2 ? cream : '#178093', x, 2.414, 0.55, 0.46, 0.115, 1.58, [0.32, 0, 0])
      }
      for (let i = 0; i < 3; i++) pine(b, (8.2 + i * 3.8) * j, 0, -3.87, 6.6 + i * 0.97, i === 1)
    }
  })
  b.local(1006, quayY, -636, -0.44, () => {
    b.box('#b5a590', 0, -0.074, 0, 171, 0.082, 9)
    for (let i = -16; i <= 17; i++) b.box('#f7deb0', i * 5, -0.025, 0, 2, 0.016, 0.155)
    for (let i = -9; i < 7; i++) {
      const x = i * 6.45,
        z = 7
      b.box('#e4ccac', x, -0.05, z, 3.3, 0.09, 5.72)
      if (i % 4 === 0) continue
      b.box(pick([cream, '#b74529', '#3a9ba8', '#516878']), x, 0.61, z, 1.85, 0.89, 4.18)
      b.box('#345268', x, 1.166, z, 1.66, 0.643, 2.9)
      b.box(cream, x, 1.492, z, 1.72, 0.095, 2.87)
      for (let a of [-1, 1])
        for (let f of [-1, 1])
          b.cyl(iron, x + a * 0.88, 0.33, z + f * 1.35, 0.34, 0.25, 0.34, 9, [0, 0, pi / 2])
    }
    for (let j = -5; j < 6; j++) light(b, j * 14, 0, -5.27)
  })
}
export function plantPort(b) {
  walk(b)
  const land = [...sea, [3420, 100], [1100, 100], [520, -90], [520, -200]],
    upper = [...rim, [935, -635], [935, -200]]
  const plots = houses.map(([, n, p]) => {
    const x = p.map((a) => a[0]),
      z = p.map((a) => a[1])
    return [Math.min(...x) - 1, Math.max(...x) + 1, Math.min(...z) - 1, Math.max(...z) + 1]
  })
  for (let i = 0; i < 6100; i++) {
    const x = rand(-15, 1250),
      z = rand(-787, -206)
    if (!contains(land, x, z)) continue
    const high = contains(upper, x, z),
      height = high ? grade(x) - 0.06 : quayY - 0.08
    if (
      (!high && x < 895) ||
      (x > 890 && z < -608) ||
      plots.some(([l, r, t, q]) => x > l && x < r && z > t && z < q)
    )
      continue
    if (
      nearest(x, z, route).dist < 11 ||
      (x > 986 && nearest(x, z, trail).dist < 102) ||
      Math.hypot(x - 1039, z + 573) < 22 ||
      roads.some((p) => nearest(x, z, p).dist < 5)
    )
      continue
    if (rand() < 0.24) pine(b, x, height, z, rand(5, 12), rand() < 0.25)
    else {
      const r = rand(2, 5.75)
      crown(b, x, height + r * 0.6, z, r, r * 1.14, r * 0.94, pick(green))
      b.ao(x, z, 3 * r, 3 * r, height + 0.032)
    }
  }
  for (let i = 0; i < 720; i++) {
    const [x, z] = rim[Math.floor(rand(9, 43))],
      a = x + rand(-23, 23),
      v = z + rand(-21, 21)
    if (
      contains(upper, a, v) &&
      nearest(a, v, route).dist > 8.65 &&
      !plots.some(([l, r, t, q]) => a > l && a < r && v > t && v < q)
    )
      pine(b, a, grade(a), v, rand(3.2, 8.5), i % 4 === 0)
  }
  beach(b)
  hedges(b)
  dock(b)
  passengers(b)
}

function hedges(b) {
  for (let d = 207; d < 1510; d += 1.17) {
    const pos = atDistance(d)
    if (pos.x > 854) break
    const side = Math.sin(d * 0.095) > 0.58 ? -1 : 1
    const p = atDistance(d, side * (side > 0 ? 5.12 : 4.32) + 0.28 * s(d * 0.659))
    if (nearest(p.x, p.z, route).dist < 3.79 || (p.x > 31 && p.x < 135)) continue
    const y = grade(p.x),
      h = 0.39 + 0.34 * c(d * 0.53) ** 2
    b.ao(p.x, p.z, 3.8, 2.4, y - 0.03)
    const colour = green[Math.floor(d) % green.length]
    for (let i = 0; i < 4; i++) {
      const a = 2.41 * i + d,
        X = p.x + c(a) * 0.56,
        Z = p.z + s(a) * 0.56
      crown(b, X, y + 0.18, Z, 0.56, h, 0.62, colour)
      if (s(d * 0.29) > 0.08)
        for (let k = 0; k < 4; k++) {
          b.rock(
            flowers[Math.floor(d * 0.284) % flowers.length],
            X + 0.23 * c(k * 2),
            y + 0.116 + h,
            Z + 0.23 * s(k * 2),
            0.098,
            0.114,
            0.093,
            k,
            true,
          )
        }
    }
  }
}

export function passengers(b, rows = null, height = quayY) {
  // Keep the centre of the deck open and place onlookers by the rail.
  for (const [x, z, u, v, count] of rows ?? [
    [1040.64, -676, 1052, -752, 14],
    [976, -708, 998, -753, 9],
    [1065, -646, 1100, -641, 8],
    [956, -700, 1019, -669, 13],
    [914, -667, 997, -627, 11],
    [896, -695, 907, -760, 7],
    [231, -519, 338, -553, 16],
    [1937, -725, 2108, -568, 22],
    [2026, -466, 2091, -504, 11],
    [2156, -522, 2234, -576, 14],
    [2172, -578, 2260, -660, 20],
    [2147, -525, 2214, -554, 13],
    [2193, -505, 2283, -560, 12],
  ]) {
    const ang = Math.atan2(u - x, v - z)
    for (let i = 0; i < count; i++) {
      const d = (i + rand(0.17, 0.8)) / count,
        w = rand(-1.06, 1.06)
      let px = mix(x, u, d) + c(ang) * w,
        pz = mix(z, v, d) - s(ang) * w
      const onPier = x === 1937 && z === -725
      if (onPier) {
        const q = nearest(px, pz, pier),
          side = i % 2 ? 1.26 : -1.26
        px = q.u + c(ang) * side
        pz = q.v - s(ang) * side
      }
      b.local(
        px,
        height + (onPier ? 0.22 : 0),
        pz,
        ang + pi * (i % 2) + rand(-0.31, 0.31),
        () => {
          const skin = pick(['#c8865d', '#e9b181', '#ffcb95']),
            shirt = pick(['#f23829', '#117e8a', '#f7a523', '#376da8', cream])
          b.ao(0, 0, 1.65, 1.69)
          for (let side of [-1, 1]) {
            b.rod(skin, [side * 0.087, 0.86, 0], [side * 0.115, 0.06, side * 0.174], 0.078, 0.048)
            b.ball(cream, side * 0.115, 0.048, side * 0.174, 0.084, 0.066, 0.136)
            b.rod(skin, [side * 0.194, 1.247, 0], [side * 0.23, 0.817, -side * 0.1], 0.058, 0.041)
          }
          b.cyl(i % 3 ? '#1f3a5b' : shirt, 0, 0.769, 0, i % 3 ? 0.18 : 0.276, 0.423, 0.157, 8)
          b.ball(shirt, 0, 1.127, 0, 0.223, 0.348, 0.159)
          b.ball(skin, 0, 1.537, 0, 0.143, 0.186, 0.158)
          b.ball('#543127', 0, 1.623, -0.025, 0.148, 0.118, 0.141)
          if (i % 3 === 0) {
            b.cyl('#ebce8f', 0, 1.63, 0, 0.261, 0.038)
            b.cyl('#f2cc71', 0, 1.693, 0, 0.167, 0.11, 0.14)
          }
        },
        rand(0.93, 1.07),
      )
    }
  }
}
