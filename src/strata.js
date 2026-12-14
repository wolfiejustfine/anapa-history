import { T, s, c, pi, col, surface, texture } from './kit.js'
import { clamp, cliff, level, shore, site, mix, rail } from './site.js'
import { mapped } from './geography.js'
import { noise as baseNoise } from './details.js'
import { outcrop, wetLimestone } from './breakers.js'
import { tuft, reed, sprig, velvet } from './botany.js'
// Correlated faults, beds and eroded ledges. Each seam is shared with the next layer.
function limestone() {
  let seed = 807
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const topo = texture(512, (g, n) => {
    g.fillStyle = '#fffbf6'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 68; j++) {
      const y = rnd() * n
      g.fillStyle = 'rgba(102,61,46,' + (0.03 + rnd() * 0.18) + ')'
      g.fillRect(0, y, n, rnd() ** 3 * 16 + 1)
    }
    for (let i = 0; i < 78; i++) {
      let x = rnd() * n,
        y = rnd() * n,
        dir = rnd() - 0.5
      g.strokeStyle = 'rgba(70,39,34,' + (0.15 + rnd() * 0.35) + ')'
      g.lineWidth = rnd() * 1.8 + 0.65
      g.beginPath()
      g.moveTo(x, y)
      for (let k = 0; k < 6; k++) {
        x += dir * 9 + 4 * (rnd() - 0.5)
        y += rnd() * 9
        g.lineTo(x, y)
      }
      g.stroke()
    }
    for (let j = 0; j < 36500; j++) {
      g.fillStyle = j % 3 ? '#57261729' : '#ffffffae'
      g.fillRect(rnd() * n, rnd() * n, rnd() * 3.46, rnd() * 2.36)
    }
  })
  return new T.MeshPhongMaterial({
    map: topo,
    bumpMap: topo,
    bumpScale: 0.091,
    specular: 0x100b06,
    vertexColors: true,
    side: T.DoubleSide,
    flatShading: true,
  })
}
export function strata(scene, b, tide) {
  const pos = [],
    rgb = [],
    uv = [],
    idx = []
  let southSeed = 852
  const southernNoise = () => (southSeed = (Math.imul(southSeed, 1664525) + 1013904223) >>> 0) / 4294967296
  const noise = baseNoise
  const bands = mapped ? 26 : 15,
    heights = [0],
    tones = []
  for (let j = 0; j < bands; j++) {
    heights.push(heights[j] + 0.44 + noise() ** 2 * 1.35)
    tones.push(col([0xe6c6a5, 0xd3b89e, 0xffddb4, 0xecc499, 0xf4dabc, 0xcab29e][Math.floor(noise() * 6)]))
  }
  const cross = (z, f) => {
    const span = cliff(z) - shore(z)
    const cut = 0.55 * s(z * 0.19 + 0.25) + 0.38 * s(z * 0.44 - 2 * f) + 0.19 * c(z * 0.91 + f * 3.1)
    const face = mapped ? Math.pow(f, 1.68) : Math.pow(f, 1.22)
    // At the foot of the southern cliff the slope breaks onto a sliver of shingle.
    const beach = mapped ? clamp((z - 58) / 44, 0, 1) * (7.8 + 1.24 * c(z * 0.087) + 0.65 * s(z * 0.36)) : 0
    return (
      cliff(z) -
      span * face +
      beach * (face - Math.pow(f, 42)) +
      Math.sin(pi * f) * ((mapped ? 2.12 : 0.87) * cut + 0.115 * s(z * 3.8 + 3 * f) + 0.093 * c(z * 6.6 - f))
    )
  }
  const N = bands * 4 + 2
  const start = mapped ? 675 : 0
  for (let k = start; k <= 2350; k++) {
    const z = (k - 1175) * 0.4,
      tilt = 1.1 * s(0.162 * z) + 0.27 * s(0.38 * z) + 0.084 * s(1.09 * z)
    let u = col('#a8a948')
    function add(x, y, t) {
      const i = pos.length / 3
      pos.push(x, y, z)
      uv.push((z + 0.23 * x + 0.11 * y) / 4.3, (y - 0.18 * x - 0.16 * tilt + 0.046 * s(2.4 * z)) / 4.3)
      const damp = Math.min(1, Math.max(0, (y - site.sea) / 2.3))
      rgb.push(
        ...t
          .clone()
          .multiplyScalar(mapped && z > 90 ? 0.65 + 0.35 * damp : 0.48 + 0.52 * damp)
          .toArray(),
      )
      if (k > start && i % N) idx.push(i - N - 1, i - 1, i, i - N - 1, i, i - N)
    }
    add(cliff(z) + 0.39, level(z) - 0.056, u)
    for (let j = 0; j < bands; j++) {
      let t = tones[j],
        shade = 0.925 + 0.085 * c(z * 0.56 + j * 0.5) + 0.058 * s(z * 4.44)
      const y = (f) => level(z) - 0.093 + site.sea * f + tilt * Math.sin(Math.PI * f)
      for (const [a, ox, light] of [
        [0, 0.071, 0.41],
        [0.1, -0.145, 1.17],
        [0.82, -0.126, 1.04],
        [0.98, 0.012, 0.7],
      ]) {
        let f = mix(heights[j], heights[j + 1], a) / heights[bands]
        add(
          cross(z, f) +
            ox * (1.17 + 0.54 * c(j * 1.44 + z * 0.59)) +
            0.041 * s(5 * z + j) +
            0.096 * s(j * 3.71 + z * 0.47),
          y(f) +
            Math.sin(Math.PI * f) *
              (0.087 * s(z * 1.23 + j * 0.62) + 0.12 * c(z + j * 0.21) + 0.032 * s(z * 4.2 + f * 11)),
          (mapped && z > 90 && f > 0.957 ? col('#d9c6a9') : t.clone()).multiplyScalar(light * shade),
        )
      }
    }
    add(shore(z) - 1.4, site.sea - 1.42, tones[0])
  }
  // Lay each pebble on a terrain triangle, including the wet fringe of the beach.
  if (mapped) {
    const tones = ['#bca891', '#99867a', '#cfb997', '#807575', '#d3c3a9']
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3,
        u = idx[i + 1] * 3,
        v = idx[i + 2] * 3
      if (pos[a + 2] < 94 || pos[a + 2] > 345 || pos[a + 1] > site.sea + 1.6 || pos[a + 1] < site.sea - 0.05)
        continue
      const extent = Math.abs(pos[u] - pos[a]) + Math.abs(pos[v] - pos[a])
      if (extent < 0.24) continue
      for (let j = 0; j < Math.ceil(extent * 1.12); j++) {
        let m = southernNoise(),
          n = southernNoise()
        if (m + n > 1) {
          m = 1 - m
          n = 1 - n
        }
        const at = (k) => (1 - m - n) * pos[a + k] + m * pos[u + k] + n * pos[v + k]
        const r = 0.044 + 0.29 * southernNoise() ** 3
        b.rock(tones[(j + i) % 5], at(0), at(1), at(2), r, 0.68 * r, r * 1.3, southernNoise() * pi)
      }
    }
  }
  const chalk = limestone()
  surface(scene, pos, idx, chalk, uv, rgb)
  const shapes = [outcrop(1), outcrop(3), outcrop(5)]
  const rock = wetLimestone(chalk.map)
  for (let i = 0; i < (mapped ? 7490 : 4950); i++) {
    const noise = i < 4950 ? baseNoise : southernNoise
    let z = i < 4950 ? noise() * 270 - 135 : 135 + noise() * 206,
      f = noise() ** 0.68,
      r = 0.09 + noise() ** (mapped ? 4 : 3) * (mapped ? 1.09 : 0.87),
      base = i % 3 === 0 || f > 0.922
    let x = base ? shore(z) - noise() ** 2 * 4.68 : cross(z, f),
      y = base
        ? site.sea + noise() * 0.3 - 0.16
        : level(z) +
          site.sea * f +
          (0.78 * s(0.37 * z) + 0.36 * s(0.61 * z) + 0.114 * s(z * 2.3)) * Math.sin(Math.PI * f)
    if (base && r > 0.34) {
      tide.record(x, z, r)
      b.add(
        shapes[i % 3],
        ['#aa9077', '#ceb293', '#ceb99b', '#a6958e'][i % 4],
        x,
        y,
        z,
        r * 1.13,
        r,
        r * 1.21,
        [0.2 * s(z * 0.4), noise() * 4.6, -0.23],
        rock,
      )
      continue
    }
    b.rock(
      base ? ['#83654e', '#ab8b72', '#bbaa92', '#675453'][i % 4] : tones[i % bands],
      x,
      y,
      z,
      r * (base ? 1.13 : 0.77),
      r * (base ? 0.98 : 0.64),
      r * (base ? 1.21 : 1.75),
      [0.2 * s(z * 0.4), noise() * 0.46, -0.23],
      i % 4 === 0,
    )
  }
  // Clumps on upper shelves and fractured outcrops at the water's edge.
  for (let i = 0; i < (mapped ? 375 : 232); i++) {
    const z = i < 232 ? 127 * s(i * 4.137) : 225 + 98 * s(i * 4.137),
      f = 0.027 + 0.39 * (0.5 + 0.5 * c(i * 2.174)) ** 3
    const size = 0.47 + 0.31 * c(i * 2.33),
      green = i % 5 !== 0
    const tilt = 1.1 * s(0.162 * z) + 0.27 * s(0.38 * z) + 0.084 * s(1.09 * z)
    for (let k = 0; k < 8; k++) {
      const Z = z + 0.85 * c(k * 2.49),
        F = f + 0.019 * s(k * 1.07)
      const X = cross(Z, F) - 0.13,
        Y = level(Z) + F * site.sea + tilt * s(pi * F)
      if (green && Math.abs(z) < 87) {
        const h = size * (0.8 + 0.18 * c(k * 3.1))
        b.add(sprig, k % 2 ? '#82922e' : '#c1ab36', X, Y, Z, size, h, size * 1.18, k, velvet)
        for (let l = 0; l < 3; l++) {
          const a = k * 2.39 + l * 2.09
          b.add(
            tuft,
            l === 1 ? '#c29c36' : '#d9bb4a',
            X + 0.6 * size * c(a),
            Y + 0.22 * h,
            Z + 0.7 * size * s(a),
            0.51 * size,
            h * (0.74 + 0.23 * s(a)),
            0.57 * size,
            [0.35 * c(a), a, 0.53],
            reed,
          )
        }
      }
      b.rock(
        green ? ['#8f922c', '#76832a', '#977f27', '#b79b37'][k % 4] : '#dfbb94',
        X,
        Y,
        Z,
        size * 0.92,
        size * (green ? 0.72 : 1.04),
        size * 1.2,
        k * 0.8,
        true,
      )
    }
  }
  for (let i = 0; i < (mapped ? 148 : 96); i++) {
    const z = i < 96 ? 117 * s(i * 2.4) : 213 + 96 * s(i * 2.4),
      x = shore(z) - 3 + 3.4 * c(i * 1.36),
      r = 0.56 + 1.6 * (0.5 + 0.5 * c(1.47 * i)) ** 3
    tide.record(x, z, r * 0.93)
    b.add(
      shapes[i % 3],
      i % 2 ? '#bfab98' : '#d6b895',
      x,
      site.sea + 0.26,
      z,
      r,
      r * 1.19,
      r * 0.87,
      [0.3, c(i), -0.36],
      rock,
    )
  }
  for (let i = 0; i < 4900; i++) {
    let z = noise() * 240 - 120,
      h = noise() ** 2 * 0.37 + 0.045,
      x = cliff(z) + noise() * Math.max(0.14, rail(z) - cliff(z) - 0.39)
    b.rock(i % 2 ? '#9caa33' : '#d7b747', x, level(z) - 0.065, z, h * 0.42, h * 0.44, h * 0.49, [
      0.28,
      noise() * 3,
      0.37,
    ])
  }
}
