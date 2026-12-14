import { T, s, c } from './kit.js'
import { site, shore } from './site.js'

// Shore-relative metres keep even a winding coast within a narrow texture.
// Encode the distance to the nearest exposed boulder once, before the first frame.
export function tidalZone() {
  const width = 192,
    height = 4096,
    scale = 8
  const field = new Uint8Array(width * height).fill(255)
  const at = Array.from({ length: height }, (_, i) => shore((i + 0.5) / scale - 150))
  const texture = new T.DataTexture(field, width, height, T.RedFormat)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  function record(x, z, radius) {
    const v = (z + 150) * scale,
      r = radius * scale,
      span = r + 16
    for (let j = Math.max(0, Math.floor(v - span)); j < Math.min(height, v + span); j++) {
      const u = (at[j] - x + 5) * scale
      for (let i = Math.max(0, Math.floor(u - span)); i < Math.min(width, u + span); i++) {
        const dist = Math.hypot(i + 0.5 - u, j + 0.5 - v) - r
        const k = j * width + i
        field[k] = Math.min(field[k], Math.max(0, Math.round((dist / scale + 1) * 85)))
      }
    }
  }
  return { texture, record }
}

// Fractured, uneven blocks with bevelled upper edges. All instances share the meshes.
export function outcrop(seed) {
  const g = new T.IcosahedronGeometry(1, 2)
  const p = g.attributes.position,
    rgb = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const fault = s(5 * x + 7 * z + seed) * c(3 * y - seed) + 0.48 * s(13 * y + 9 * z - 4 * x)
    const r = 1 + 0.115 * fault
    const face = Math.min(0.78 + x * 0.19, y + 0.08 * fault)
    p.setXYZ(i, x * r + 0.14 * y, face, z * r - 0.08 * x)
    const tint = 0.84 + 0.32 * face + 0.12 * fault
    rgb.push(tint, tint, tint)
  }
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}

export function wetLimestone(map) {
  const stone = new T.MeshPhongMaterial({
    map,
    vertexColors: true,
    flatShading: true,
    shininess: 28,
    specular: 0x35231b,
  })
  stone.onBeforeCompile = (shader) => {
    shader.uniforms.seaLevel = { value: site.sea }
    shader.vertexShader =
      'varying vec3 rock;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      rock = (instanceMatrix * vec4(position,1.)).xyz;
      vMapUv = (rock.xz + rock.y * vec2(.37,1.8)) * .85;`,
      )
    shader.fragmentShader =
      'varying vec3 rock;uniform float seaLevel;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      float top = smoothstep(.04,.64,rock.y-seaLevel+.065*sin(dot(rock.xz,vec2(8.,4.))));
      diffuseColor.rgb *= mix(vec3(.38,.47,.59),vec3(1.34,1.27,1.23),top);`,
      )
  }
  return stone
}
