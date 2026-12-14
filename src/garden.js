import { T, V, s, c, pi, tau, cream, gold, iron, stone, gloss, standard, Batch, col, time } from './kit.js'
import { seeded, site, level, axis, road, rail, cliff, garden, rand, pick, clamp } from './site.js'
import { mapped, occupied } from './geography.js'
import { needles, noise, barkMat } from './details.js'
import { grasses, velvet, bloom, sprig } from './botany.js'
import { air } from './climate.js'
import { alley, sidewalk, nearest } from './district.js'
const nearPath = (x, z) =>
  mapped &&
  ((z > -32 && z < 43 && Math.abs(x - 76) < 10) ||
    (z > 6 && z < 52 && Math.min(nearest(x, z, alley).dist, nearest(x, z, sidewalk).dist) < 8))
const bark = '#8b5636',
  herbs = ['#427129', '#66932c', '#789425', '#3c6519', '#99b32a']
const leaves = new T.MeshLambertMaterial({ vertexColors: true })
leaves.onBeforeCompile = (shader) => {
  shader.uniforms.seconds = time
  shader.uniforms.gust = air.gust
  shader.uniforms.solar = air.solar
  shader.uniforms.night = air.night
  shader.uniforms.cover = air.overcast
  shader.vertexShader =
    'uniform float seconds, gust; varying vec3 vLeaf;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 vec3 transformed=position;
 vLeaf=position;
 transformed.x+=(.028*gust)*position.y*sin(seconds*1.35+instanceMatrix[3].x*1.7+instanceMatrix[3].z); `,
    )
  shader.fragmentShader =
    'varying vec3 vLeaf;uniform vec3 solar;uniform float night,cover;\n' +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 float dapple=sin(vLeaf.x*44.+vLeaf.y*20.)*cos(vLeaf.z*53.);
 diffuseColor.rgb*=1.+.18*dapple;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      vec3 sunRay=normalize(mat3(viewMatrix)*solar);
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
      float light=smoothstep(-.4,.74,dot(sunRay,normal));
      float wrap=(1.-night)*(1.-cover)*(.24+.76*light)*(.7+.3*dapple);
      outgoingLight+=wrap*diffuseColor.rgb*vec3(1.52,1.01,.26)*(.23+.94*edge);
      #include <opaque_fragment>`,
      )
}
function foliageGeo(k) {
  const g = new T.IcosahedronGeometry(1, k),
    p = g.attributes.position,
    C = []
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = 1 + 0.088 * s(14 * x + 19 * y) * c(17 * z + 9 * y) + 0.048 * c(23 * x + 8 * z + 11 * y)
    p.setXYZ(i, x * a, y * a, z * a)
    const f = 0.615 + y * 0.43 + 0.197 * s(22 * x + 12 * z) * c(y * 11)
    C.push(f * (1 + 0.38 * y), f, f * (1 - 0.23 * y))
  }
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3))
  return g
}
const tuft = foliageGeo(1),
  leaf = foliageGeo(0),
  bush = foliageGeo(3)

// Sprays are an extra layer over solid crowns. Keep the underlying silhouettes
// at all distances, and skip individual needles below a few screen pixels.
export function foliageDetail(scene) {
  const layers = scene.children
    .filter((o) => o.isInstancedMesh && (o.geometry === sprig || o.geometry === needles))
    .map((mesh) => {
      const m = mesh.instanceMatrix,
        tint = mesh.instanceColor
      m.setUsage(T.DynamicDrawUsage)
      tint.setUsage(T.DynamicDrawUsage)
      const source = m.array.slice(),
        colors = tint.array.slice()
      const sizes = new Float32Array(mesh.count)
      for (let i = 0; i < sizes.length; i++) {
        const k = i * 16
        sizes[i] = Math.hypot(source[k], source[k + 1], source[k + 2])
      }
      return { mesh, source, colors, sizes }
    })
  const prev = V()
  let lastScale = -1
  return (camera, quality) => {
    const scale = camera.projectionMatrix.elements[5] * (quality === 0 ? 34 : quality === 1 ? 61 : 94)
    if (Math.abs(scale - lastScale) < lastScale * 0.06 && prev.distanceToSquared(camera.position) < 16) return
    prev.copy(camera.position)
    lastScale = scale
    for (const { mesh, source, colors, sizes } of layers) {
      const m = mesh.instanceMatrix,
        tint = mesh.instanceColor
      let n = 0
      for (let i = 0; i < sizes.length; i++) {
        const k = i * 16
        const dx = source[k + 12] - prev.x,
          dy = source[k + 13] - prev.y,
          dz = source[k + 14] - prev.z
        const range = 12 + scale * sizes[i]
        if (dx * dx + dy * dy + dz * dz > range * range) continue
        for (let j = 0; j < 16; j++) m.array[n * 16 + j] = source[k + j]
        for (let j = 0; j < 3; j++) tint.array[n * 3 + j] = colors[i * 3 + j]
        n++
      }
      mesh.count = n
      for (const attr of [m, tint]) {
        attr.clearUpdateRanges()
        if (n) attr.addUpdateRange(0, n * attr.itemSize)
        attr.needsUpdate = true
      }
    }
  }
}
export const crown = (b, x, y, z, w, h, d, color, geo = tuft) => {
  const yaw = rand(0, tau)
  if ((w > 1.15 || geo === leaf) && Math.abs(z) < 84 && x < 77) {
    b.add(sprig, color, x, y, z, w, h, d, yaw, velvet)
    if (w > 1.67 && x < 45) {
      for (let j = 0; j < 7; j++) {
        const a = yaw + j * 2.4,
          r = j > 4 ? 0.52 : 0.83
        const X = x + w * c(a) * r,
          Z = z + d * s(a) * r,
          Y = y + h * (j > 4 ? 0.74 : 0.39 * c(j * 4.2))
        b.add(tuft, j % 3 ? color : '#7a9926', X, Y, Z, 0.41 * w, 0.483 * h, 0.417 * d, a, leaves)
        b.add(sprig, color, X, Y, Z, 0.416 * w, 0.487 * h, 0.418 * d, a, velvet)
      }
    }
  }
  if (geo === tuft && w > 0.26 && w < 0.62 && h > 0.21 && Math.abs(z) < 5 && y > 5.2)
    b.add(sprig, color, x, y, z, w * 1.04, h * 1.08, d * 1.04, yaw, velvet)
  b.add(geo, color, x, y, z, w, h, d, yaw, leaves)
  if ((geo === tuft && w < 0.65 && Math.abs(z) < 42) || (geo === bush && Math.abs(z) < 45))
    b.add(needles, color, x, y, z, w, h, d, yaw, leaves)
}
function pine(b, x, z, h) {
  x = Math.max(garden(z) + 0.74, x)
  const turn = rand(0, 6),
    coastal = z === -9
  b.local(
    x,
    level(z) - 0.12,
    z,
    coastal ? 0 : turn,
    () => {
      b.ao(0, 0, 4, 4, 0.073)
      let trunk = [
        [0, 0, 0],
        [0.22, 1.93, 0.11],
        [-0.49, 4.27, 0.1],
        [0.08, 5.91, -0.29],
        [0.3, 6.89, -0.06],
      ]
      if (coastal)
        trunk = [
          [0, 0, 0],
          [-0.65, 2.1, 0],
          [-1.88, 4.27, 0.1],
          [-2.49, 5.91, -0.29],
          [-3.13, 6.89, -0.06],
        ]
      for (let j = 0; j < 4; j++)
        b.rod(bark, trunk[j], trunk[j + 1], 0.32 - 0.053 * j, 0.286 - 0.053 * j, 13, barkMat)
      for (let j = 0; j < 13; j++) {
        let a = j * 2.4,
          r = j > 8 ? rand(0.32, 1.68) : rand(1.8, 3.54),
          y = 8 - r * 0.38 + rand(-0.39, 0.31),
          X = r * c(a) - (coastal ? 3.5 : 0),
          Z = r * s(a),
          start = trunk[j > 8 ? 3 : 2]
        const arm = [X * 0.5 - (coastal ? 1.39 : 0.25), y - 1.11, Z * 0.5]
        b.rod(bark, start, arm, 0.143, 0.09, 9, barkMat)
        b.rod(bark, arm, [X, y, Z], 0.093, 0.037, 8, barkMat)
        for (let u of [-1, 1]) b.rod('#996141', arm, [X + 0.69 * u, y - 0.041, Z - 0.42 * u], 0.06, 0.021)
        const color = pick(['#668327', '#698723', '#839929', '#6a9126', '#628223'])
        crown(b, X, y, Z, 1.49, 0.674, 1.34, color, bush)
        for (let k = 0; k < 27; k++) {
          let t = k * 2.399,
            r1 = Math.sqrt(rand()) * 1.67,
            size = rand(0.23, 0.59)
          crown(
            b,
            X + r1 * c(t),
            y + 0.59 - r1 * 0.29 + rand(-0.15, 0.22),
            Z + r1 * s(t),
            size,
            size * 0.89,
            size,
            pick([color, '#9baf26', '#82a01c', '#b2b528']),
          )
        }
      }
    },
    h / 8,
  )
}
function spire(b, x, z, h) {
  b.cyl(bark, x, level(z) + h * 0.27, z, 0.115, h * 0.65)
  crown(b, x, level(z) + h * 0.5, z, h * 0.062, h * 0.448, h * 0.062, '#265327', bush)
  for (let i = 0; i < 36; i++) {
    let a = i * 2.4,
      t = rand(0.14, 0.94),
      f = h * 0.105 * Math.pow(1 - t, 0.56)
    crown(
      b,
      x + c(a) * f,
      level(z) + h * t,
      z + s(a) * f,
      f * 0.661,
      h * rand(0.073, 0.17),
      f * 0.71,
      pick(['#487322', '#426822', '#68811a', '#31582b']),
      leaf,
    )
  }
}
function flower(b, x, y, z, k, lavender = false) {
  if (lavender) {
    for (let j = 0; j < 25; j++) {
      const u = rand(-0.18, 0.18),
        v = rand(-0.17, 0.17),
        h = rand(0.21, 0.57)
      b.rod('#4d762f', [x, y, z], [x + u, y + h, z + v], 0.007, 0.004, 4)
      for (let i = 0; i < 4; i++)
        b.add(
          bloom,
          pick(['#8848b2', '#b75ad3', '#eb9dff', '#ac6ceb']),
          x + u * (1 + i * 0.068),
          y + h + i * 0.042,
          z + v * (1 + i * 0.068),
          0.041 - i * 0.004,
          0.062,
          0.04 - i * 0.004,
          [v * 2, i * 2.4, -u * 2],
          velvet,
        )
    }
    return
  }
  for (let j = 0; j < 17; j++) {
    const a = j * 2.4,
      r = rand(0.012, 0.212),
      X = x + c(a) * r,
      Z = z + s(a) * r,
      Y = y + 0.177 - r * 0.63 + rand(-0.023, 0.018)
    b.add(bloom, k, X, Y, Z, 0.106, 0.066, 0.109, [0.44 * c(a), a, 0.53 * s(a)], velvet)
    b.rock('#ffd04c', X, Y + 0.049, Z, 0.023, 0.024, 0.021)
  }
}
export function gardenLife(scene, b) {
  // Keep the procedural sequence stable when sites are replaced by hand-built gardens.
  const skipped = new Batch(scene)
  skipped.add = () => {}
  const target = (x, z) =>
    mapped &&
    (z < -185 ||
      (z > 54 && x < garden(z) + 1.55 && z < 155) ||
      (nearPath(x, z) && Math.min(nearest(x, z, alley).dist, nearest(x, z, sidewalk).dist) < 3.5) ||
      (z < -26 && z > -40 && x < 81) ||
      (z < -70 && z > -136 && x < 1) ||
      (z >= -32 && z < 43 && Math.abs(x - 76.15 - 0.026 * z) < 1.49) ||
      (z < -32 && z > -148 && x > 70 && x < 88) ||
      (z < -130 && z > -137 && x > 8 && x < 70) ||
      (z < -151 && z > -202 && x > 62 && x < 134) ||
      (x > 14 && x < 40 && z < -83 && z > -104))
      ? skipped
      : b
  if (mapped) {
    for (let i = 0; i < 880; i++) {
      const z = noise() * 300 - 150,
        x = garden(z) + 2.5 + noise() * 148
      if (occupied(x, z) || Math.hypot(x, z) < 6 || Math.abs(x - 117) < 3 || (x < 9 && Math.abs(z) < 28))
        continue
      if (i % 11 === 0) spire(target(x, z), x, z, rand(6, 12))
      else {
        const h = Math.max(nearPath(x, z) ? 7.95 : 0, rand(2.4, 9)),
          r = Math.min(rand(1.45, 3.8), 0.54 * (x - Math.max(garden(z), garden(z - 4), garden(z + 4))))
        const b = target(x, z)
        b.cyl(bark, x, h * 0.33, z, 0.18, h * 0.71, 0.139, 9, 0, barkMat)
        crown(b, x, h * 0.73, z, r, h * 0.4, r, pick(herbs), bush)
        b.ao(x, z, r * 3, r * 3, -0.05)
      }
    }
  }
  grasses(b)
  site.pines.forEach((t) => pine(b, ...t))
  site.spires.forEach(([x, z, h]) => spire(b, Math.max(garden(z) + 1, x), z, h))
  for (let i = 0; i < 175; i++) {
    let z = rand(-130, 130),
      x = road(z) + pick([-6.59, 6.36, 18, 21, 24, 41, 46, 54]) + rand(-0.52, 0.52)
    if (occupied(x, z) || x < garden(z) + 0.78 || (x < road(z) && Math.abs(z) < 12)) continue
    if (i % 4 === 0) spire(target(x, z), x, z, rand(5, 11))
    else {
      const b = target(x, z)
      let h = Math.max(nearPath(x, z) ? 6.9 : 0, rand(4, 9))
      b.cyl(bark, x, level(z) + h * 0.36, z, 0.163, h * 0.74)
      for (let k = 0; k < 9; k++)
        crown(
          b,
          x + rand(-1.61, 1.61),
          h + rand(-1.53, 0.1),
          z + rand(-1.4, 1.4),
          1.85,
          1.73,
          1.86,
          pick(herbs),
        )
    }
  }
  for (let z = -146; z <= 146; z += 0.52) {
    if (mapped ? Math.abs(z + 31) < 4 || Math.abs(z - 50) < 4 : Math.abs(z) < 3) continue
    let x = garden(z) + rand(0.84, 1.14),
      h = rand(0.46, 1.14),
      y = level(z)
    const b = target(x, z)
    if (mapped && Math.abs(z - 43.28) < 2.06) {
      pick(herbs)
      rand()
      continue
    }
    crown(b, x, y + 0.31, z, 0.81, h * 0.72, 0.73, pick(herbs), bush)
    if (Math.abs(z) < 36) {
      for (let i = 0; i < 9; i++) {
        let r = rand(0.17, 0.43)
        crown(
          b,
          x + rand(-0.25, 0.58),
          y + h * 0.69 + rand(-0.23, 0.287),
          z + rand(-0.48, 0.48),
          r,
          r,
          r,
          pick(herbs),
        )
      }
      let k = pick(['#fb2440', '#f54559', '#ff87a2', '#ffec93', '#fffced'])
      for (let i = 0; i < 10; i++)
        b.rock(
          k,
          x + rand(-0.6, 0.24),
          y + 0.21 + h * 0.75 + rand(-0.13, 0.22),
          z + rand(-0.26, 0.26),
          0.086,
          0.092,
          0.084,
        )
    }
  }
  for (let i = 0; i < 120; i++) {
    const x = rand(1, 13),
      z = rand(-8, 11)
    if (
      occupied(x, z) ||
      (x > 3.1 && x < 12.93 && z > -2.39 && z < 6.45) ||
      x < garden(z) + 0.5 ||
      Math.hypot(x, z) < 3
    )
      continue
    const h = rand(0.41, 1.6)
    crown(b, x, h * 0.49, z, 0.824, h * 0.72, 0.82, pick(herbs), bush)
    for (let k = 0; k < 8; k++)
      b.rock(
        pick(['#ff3851', '#fffdd6', '#ffdb39']),
        x + rand(-0.51, 0.51),
        h + rand(-0.08, 0.26),
        z + rand(-0.51, 0.51),
        0.112,
        0.105,
        0.118,
      )
  }
  for (let j = 0; j < 390; j++) {
    let z = rand(-54, 53),
      x = rand(garden(z) + 1.4, road(z) - 6.3)
    if (
      occupied(x, z) ||
      (x > 2.65 && x < 12.93 && z > -2.56 && z < 6.57) ||
      Math.abs(z) < 2.78 ||
      Math.abs(z - 16) < 2
    )
      continue
    const b = target(x, z)
    let h = rand(0.28, 0.99)
    crown(b, x, level(z) + 0.44 * h, z, h * 1.4, h, h * 1.36, pick(herbs))
    if (j % 3 === 0)
      for (let k = 0; k < 8; k++)
        b.rock(
          pick(['#ff3e73', '#fb8fa5', '#fff8c7']),
          x + rand(-0.48, 0.46),
          level(z) + 1.4 * h + rand(-0.12, 0.12),
          z + rand(-0.45, 0.43),
          0.103,
          0.121,
          0.113,
        )
  }
  if (mapped) {
    // Low salt-tolerant vegetation clings to the upper lip of the cliff.
    for (let i = 0; i < 330; i++) {
      const z = noise() * 220 - 110,
        span = rail(z) - cliff(z)
      if (span < 2.1) continue
      const x = cliff(z) + 0.25 + noise() ** 2 * (span - 1.6),
        size = 0.28 + noise() ** 1.8 * 0.85
      for (let j = 0; j < 7; j++) {
        const a = j * 2.39,
          r = noise() * size * 1.35,
          h = (0.23 + noise() * 0.47) * size * (0.45 + 0.55 * clamp((Math.abs(z) - 15) / 15, 0, 1))
        b.add(
          tuft,
          ['#677923', '#a3ac2a', '#718625', '#8c9a26'][j % 4],
          x + c(a) * r,
          0.01,
          z + s(a) * r * 1.65,
          h * 1.44,
          h,
          h * 1.62,
          a,
          leaves,
        )
      }
    }
    // Continue the promenade planting past the last walkable viewpoints.
    for (const dir of [-1, 1])
      for (let n = 0; n < 73; n++) {
        const z = dir * (94 + n * 1.86)
        const x = garden(z) + (dir > 0 ? 2.67 : 1.2)
        if (!occupied(x, z)) {
          const b = target(x, z)
          const size = 0.68 + 0.33 * noise()
          crown(b, x, 0.53, z, size, size, 1.48, herbs[n % herbs.length])
          if (n % 5 === 1) spire(b, x + 0.6, z, 5.9 + 2.7 * noise())
        }
        if (dir < 0 && n > 11 && n % 4 === 0) {
          const p = rail(z) - 1.4
          if (cliff(z) < p - 0.85) crown(b, p, 0.36, z, 1.05, 0.72, 1.73, herbs[n % herbs.length])
        }
      }
    // Keep the distant tree line free of invented buildings.
    for (let i = 0; i < 1300; i++) {
      const side = i % 2 ? 1 : -1,
        z = side * (136 + noise() * 236),
        x = garden(z) + 7 + noise() * 153
      if (occupied(x, z)) continue
      const b = target(x, z)
      const r = 2 + noise() * 5
      if ((z < -132 && z > -189) || (z > 0 && x < 69)) continue
      b.rock(herbs[i % herbs.length], x, r * 0.52, z, r, r * 1.16, r, 0.4)
    }
  }
  if (mapped) {
    for (const [x, z, h] of [
      [-3, -21, 8.5],
      [13.2, 15.9, 8.7],
      [55, -8, 8.5],
      [6.3, -24.4, 8.7],
      [3, 12, 6.1],
      [12.1, 25.2, 7.8],
      [-11.6, -71, 9.6],
      [11, -51, 8.3],
    ]) {
      if (!occupied(x, z)) pine(b, x, z, h)
    }
    for (const [x, z] of [
      [6, -10],
      [2, 14],
      [4, 20],
      [13, -3],
      [13, -6],
      [8, 23],
      [-2.2, -19.8],
      [-2.25, 17],
      [6, 11],
      [12, -24],
    ])
      if (!occupied(x, z)) spire(b, x, z, 7 + 2.55 * c(z))
  }
  for (let [x, z, r] of site.beds) {
    b.add(new T.CylinderGeometry(1, 1, 1, 48), '#62421f', x, 0.13, z, 0.81, 0.26, r)
    for (let j = 0; j < 48; j++) {
      const a = (j * tau) / 48,
        X = x + 0.81 * c(a),
        Z = z + r * s(a)
      b.box(
        stone,
        X,
        0.125,
        Z,
        0.235,
        0.25,
        0.16 + Math.abs(c(a)) * 0.422,
        Math.atan2(-0.81 * s(a), r * c(a)),
      )
      b.box(cream, X, 0.27, Z, 0.27, 0.078, 0.16 + Math.abs(c(a)) * 0.422, Math.atan2(-0.81 * s(a), r * c(a)))
    }
    for (let j = 0; j < 89; j++) {
      const a = rand(0, tau),
        l = Math.sqrt(rand()),
        X = x + 0.68 * c(a) * l,
        Z = z + (r - 0.12) * s(a) * l
      crown(b, X, 0.348, Z, 0.32, 0.282, 0.374, pick(herbs))
      b.add(sprig, j % 3 ? '#659334' : '#41903b', X, 0.37, Z, 0.34, 0.305, 0.38, a, velvet)
      if (j % 2 === 0)
        flower(b, X, 0.586, Z, pick(['#ed1136', '#ff3038', '#ff4161']), Math.abs(Z - z) > 1.24 || j % 7 === 0)
    }
  }
}

export function park(b) {
  if (!mapped) return
  seeded(813, () => {
    for (let z of [65, 90, 118, 144, 171, 197, 225, 249, 277, 309, 342]) {
      pine(b, garden(z) + 3.6, z, rand(6.6, 9.3))
      spire(b, garden(z + 6) + 1.85, z + 6, rand(6, 10))
    }
    for (let i = 0; i < 298; i++) {
      const z = rand(127, 374),
        x = garden(z) + rand(6, 60),
        h = rand(3.6, 12),
        r = rand(1.3, 3.8)
      b.cyl(bark, x, h * 0.34, z, 0.19, h * 0.71, 0.11, 7)
      for (let j = 0; j < 4; j++)
        crown(
          b,
          x + r * 0.47 * c(j * 2.4),
          h * 0.74 + j * 0.28,
          z + r * 0.48 * s(j * 2.4),
          r * 0.81,
          r * 0.73,
          r * 0.78,
          herbs[(i + j) % herbs.length],
          bush,
        )
    }
  })
  seeded(8615, () => {
    for (let j = 0; j < 68; j++) {
      const x = rand(-7, 70),
        z = rand(-185, -140)
      if ((x > 60 && z < -157) || (x > 21 && x < 43 && z < -159) || (x > 63 && z > -152)) continue
      const h = rand(5.5, 10.4),
        r = rand(1.65, 3.8)
      b.cyl(bark, x, h * 0.33, z, 0.219, h * 0.71, 0.148, 9, 0, barkMat)
      crown(b, x, h * 0.73, z, r, h * 0.37, r, pick(herbs), bush)
      b.ao(x, z, r * 3, r * 3, -0.05)
    }
    for (const [x, z, h] of [
      [51, -150, 8.6],
      [64, -155, 9.3],
      [6, -144, 10.43],
      [-5.7, -142, 9.7],
      [73, -150, 8.4],
      [83, -147, 8.1],
      [94, -145, 8.6],
    ])
      pine(b, x, z, h)
  })
  seeded(45130, () => {
    for (const [x, z, h] of [
      [-11.3, -129.3, 9.3],
      [-11.12, -99.2, 8.65],
      [-10.8, -90.5, 8.78],
      [-10.6, -77, 9.61],
      [69, -128.6, 9.2],
      [71.7, -144, 10.6],
      [63, -137.3, 9.55],
      [44, -127.6, 10.8],
      [83.85, -114, 7.3],
      [84.1, -86, 9.6],
      [84.6, -65.1, 10.4],
      [49.5, -56.75, 7.4],
      [12.5, -39, 8.7],
    ])
      pine(b, x, z, h)
    for (const [x, z, h] of [
      [-10.43, -127.1, 6.6],
      [-10.61, -97.8, 5.4],
      [72, -124.5, 4.7],
      [70, -140.6, 6.1],
      [67, -141, 8],
      [69, -143, 6],
      [52.3, -127, 7.2],
      [73.25, -89, 4.5],
      [84, -106, 5.26],
      [84.6, -62, 5.83],
      [57.9, -59, 5.26],
      [15, -37, 6.1],
    ])
      spire(b, x, z, h)
    for (const [x, z, dx, dz, count] of [
      [-11, -127.6, 0, 4.87, 10],
      [-11.09, -101.4, 0, 9.85, 19],
      [-10.9, -93, 0, 15, 29],
      [72.67, -130, 0, 6.62, 13],
      [72.58, -148, 0, 5.44, 12],
      [71.36, -95, 0.31, 22, 32],
      [84, -123, 1, 69, 72],
      [13, -36.74, 5.6, 0, 9],
      [26, -34.83, 13, -0.15, 26],
    ]) {
      for (let i = 0; i < count; i++) {
        const X = x + (dx * i) / count,
          Z = z + (dz * i) / count
        const h = rand(0.38, 0.84)
        crown(b, X, h * 0.53, Z, 0.62, h * 0.68, 0.618, pick(herbs), bush)
        b.ao(X, Z, 1.83, 1.83, 0.012)
        if (i % 2 === 0)
          flower(b, X, h * 1.14, Z, pick(['#ee2547', '#ffad25', '#fff2ce', '#f2346a']), i % 9 === 1)
      }
    }
  })
  seeded(532, () => {
    for (let j = 0; j < 620; j++) {
      const x = rand(181, 355),
        z = rand(-112, 134)
      if (
        occupied(x, z) ||
        Math.abs(z - 14.4) < 2.1 ||
        Math.abs(z - 43.7) < 2.8 ||
        Math.abs(z - 52.1) < 6.2 ||
        Math.abs(x - 254) < 6
      )
        continue
      const h = rand(5, 13),
        r = rand(1.7, 3.8)
      b.cyl(bark, x, h * 0.34, z, 0.22, h * 0.69, 0.128, 9, 0, barkMat)
      for (let i = 0; i < 5; i++) {
        const a = i * 2.39
        const color = pick(herbs)
        if (x < 222 && z > -45 && z < 82) {
          crown(
            b,
            x + c(a) * r * 0.58,
            h * (0.78 + 0.1 * c(i * 5)),
            z + s(a) * r * 0.58,
            r * 0.94,
            h * 0.27,
            r * 0.96,
            color,
            bush,
          )
          b.rod(bark, [x, h * 0.41, z], [x + c(a) * r * 0.58, h * 0.75, z + s(a) * r * 0.58], 0.115, 0.067)
          continue
        }
        b.rock(
          color,
          x + c(a) * r * 0.58,
          h * (0.78 + 0.1 * c(i * 5)),
          z + s(a) * r * 0.58,
          r * 0.94,
          h * 0.27,
          r * 0.96,
          a,
          true,
        )
      }
      b.ao(x, z, r * 3, r * 3, -0.05)
    }
    for (let z of [-14, -3, 6, 20, 28, 37]) pine(b, 185 + rand(-2, 3), z, rand(8.7, 12))
    for (let i = 0; i < 60; i++) {
      const x = rand(183, 283),
        z = rand(19, 38)
      crown(b, x, 0.44, z, 1.3, 1.1, 1.33, pick(herbs), bush)
    }
  })
  seeded(61237, () => {
    for (const [x, z, h] of [
      [162.3, 20, 8.35],
      [163.7, 35, 9.3],
      [170.7, 17, 8],
      [177.3, 23, 9.9],
      [177, 36, 9.2],
      [160, 9, 10],
      [148, 37.6, 8.6],
      [119, 37.5, 9.5],
      [102, 23.5, 8],
      [71, 44, 7.65],
      [38, 44.35, 7.9],
      [14.5, 45.4, 8],
    ]) {
      pine(b, x, z, h)
      b.ao(x, z, 5, 5, 0.018)
    }
    for (let [x, z, h] of [
      [158.5, 18.3, 5.6],
      [161, 37.4, 6.1],
      [156, 16, 6.3],
      [153, 38.5, 5.25],
      [181, 26, 8.2],
      [182, 22, 6.3],
      [114, 37, 8],
      [98, 31, 6.5],
      [8.6, 45.55, 5.9],
      [44.5, 44.24, 6.6],
    ])
      spire(b, x, z, h)
    for (const [x, z, r] of [
      [162.3, 20, 1.52],
      [163.7, 35, 1.52],
      [170.7, 17, 1.22],
      [177, 36, 1.45],
      [177.3, 23, 1.45],
    ]) {
      b.cyl(stone, x, 0.14, z, r, 0.28, r, 24)
      b.cyl(cream, x, 0.298, z, r + 0.045, 0.063, r + 0.045, 24)
      b.cyl('#653725', x, 0.339, z, r - 0.12, 0.025, r - 0.12, 24)
      for (let j = 0; j < 20; j++) {
        let a = j * pi * 0.1,
          X = x + c(a) * (r - 0.39),
          Z = z + s(a) * (r - 0.39)
        crown(b, X, 0.545, Z, 0.383, 0.343, 0.383, pick(herbs))
        flower(b, X, 0.79, Z, j % 5 === 1 ? '#ffe9a8' : j % 2 ? '#f52439' : '#e05462', j % 6 === 0)
      }
    }
    for (const [x, z, dx, dz] of [
      [121, 9, 30, 1],
      [128, 37, 17, 0.36],
      [7, 45.6, 39, -1.45],
      [51, 44.1, 14, -0.4],
      [94, 43.4, 12, 0.5],
      [103, 35, 10, -10],
      [180, 15, 0, 24],
      [155, 16, 0, 2.5],
    ]) {
      for (let i = 0; i < Math.hypot(dx, dz); i += 0.65) {
        const u = i / Math.hypot(dx, dz),
          X = x + u * dx,
          Z = z + u * dz,
          h = rand(0.3, 0.82)
        b.ao(X, Z, 2, 2, -0.048)
        crown(b, X, h * 0.52, Z, 0.67, h * 0.7, 0.71, pick(herbs), bush)
        if (i % 3 < 1.6) flower(b, X, h * 1.12, Z, pick(['#ffa812', '#f63147', '#fff0ad']))
      }
    }
    for (const z of [28, 32, 40]) {
      b.local(176.5, 0, z, -pi / 2, () => {
        b.ao(0, 0, 4.4, 2.3, 0.014)
        for (const side of [-1, 1]) b.box(stone, 1.2 * side, 0.23, 0, 0.29, 0.46, 0.74)
        for (let i = 0; i < 6; i++)
          b.box(i % 2 ? '#b9622a' : '#d88441', 0, 0.474, (i - 2.5) * 0.11, 2.82, 0.095, 0.102)
      })
    }
  })
}
