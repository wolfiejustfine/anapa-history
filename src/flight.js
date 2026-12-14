import { historicZone } from './antique-path.js'
import { trail } from './central-data.js'
import { nearest } from './district.js'
import { grade, inPort, route as promenade } from './port-path.js'
import { mapped } from './geography.js'
import { T, V } from './kit.js'
import { garden, rail, axis, site, level, clamp } from './site.js'
const solids = [],
  padding = 0.195
const grid = new Map()
const roofs = new Map()
const cell = (n) => Math.floor(n / 10)
function indexBounds(index, box, object) {
  for (let x = cell(box.min.x); x <= cell(box.max.x); x++)
    for (let z = cell(box.min.z); z <= cell(box.max.z); z++) {
      const id = x * 4096 + z
      if (!index.has(id)) index.set(id, [])
      index.get(id).push(object)
    }
}
function contains(plan, x, z) {
  let inside = false
  for (let i = 0, j = plan.length - 1; i < plan.length; j = i++) {
    const [a, b] = plan[i],
      [u, v] = plan[j]
    if (b > z !== v > z && x < a + ((u - a) * (z - b)) / (v - b)) inside = !inside
  }
  return inside
}
// The walking grid stores wall segments. A camera descending between walls
// also needs the roof interior, excluding any open courtyard.
export function roofHeight(x, z) {
  const list = roofs.get(cell(x) * 4096 + cell(z))
  let top = -Infinity
  if (list)
    for (const { plan, courtyard, y } of list)
      if (y > top && contains(plan, x, z) && (!courtyard || !contains(courtyard, x, z))) top = y
  return top
}
let ceiling = 0
// Slice the concave footprint at every bend, pairing intersections in each
// strip so the courtyard and recessed entrance stay open to the camera.
function buildingSlices(plan, bound, register) {
  const rows = [...new Set(plan.map((p) => p[1]))].sort((a, b) => a - b)
  for (let i = 1; i < rows.length; i++) {
    const lo = rows[i - 1],
      hi = rows[i]
    const edges = plan.flatMap(([x, z], k) => {
      const [u, v] = plan[(k + 1) % plan.length]
      if (Math.min(z, v) > lo || Math.max(z, v) < hi) return []
      return [(y) => x + ((u - x) * (y - z)) / (v - z)]
    })
    edges.sort((a, b) => a((lo + hi) / 2) - b((lo + hi) / 2))
    const count = Math.ceil((hi - lo) / 0.45)
    for (let j = 0; j < count; j++) {
      const a = lo + ((hi - lo) * j) / count,
        b = lo + ((hi - lo) * (j + 1)) / count
      for (let k = 1; k < edges.length; k += 2) {
        const xs = [edges[k - 1](a), edges[k - 1](b), edges[k](a), edges[k](b)]
        register(
          new T.Box3(
            V(Math.min(...xs) - padding, bound.min.y, a - padding),
            V(Math.max(...xs) + padding, bound.max.y, b + padding),
          ),
        )
      }
    }
  }
}
// World-space bounds are derived from the exact instance transforms, including rotated branches.
export function buildClearance(batch) {
  solids.length = 0
  ceiling = 0
  grid.clear()
  roofs.clear()
  const v = V()
  for (const { geo, items, mat } of batch.parts.values()) {
    if (mat.transparent) continue
    if (!geo.boundingBox) geo.computeBoundingBox()
    for (const [matrix] of items) {
      const bound = geo.boundingBox.clone().applyMatrix4(matrix)
      const harbor = mapped && (bound.min.z < -182 || bound.min.x > 1000)
      if (
        bound.max.y < (harbor ? grade(bound.max.x) + 1.23 : 1.32) ||
        bound.min.x > (mapped ? 2900 : 185) ||
        bound.max.x < -175 ||
        bound.min.z > (mapped ? 370 : 196) ||
        bound.max.z < (mapped ? -980 : -196)
      )
        continue
      if (bound.min.y < 3 && bound.max.x < 6 && geo.type === 'CylinderGeometry') {
        // Tighten the AABB of diagonal stems in the landing corridor.
        bound.makeEmpty()
        const p = geo.attributes.position
        for (let k = 0; k < p.count; k++)
          bound.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(matrix))
      }
      bound.expandByScalar(padding + (mat.vertexColors ? 0.055 : 0))
      if (geo.type === 'ShapeGeometry' && geo.userData.plan)
        indexBounds(roofs, bound, {
          plan: geo.userData.plan,
          courtyard: geo.userData.courtyard,
          y: bound.max.y + 0.12,
        })
      function register(box) {
        // Peripheral scenery is only needed by the free camera's spatial queries.
        if (box.min.x <= (harbor ? 2900 : 185) && box.max.x >= -80 && box.max.z >= -930) solids.push(box)
        indexBounds(grid, box, box)
      }
      const center = bound.getCenter(v)
      const extent = Math.max(bound.max.x - bound.min.x, bound.max.z - bound.min.z)
      if (geo.userData.hull) {
        buildingSlices(geo.userData.hull, bound, register)
      } else if (
        harbor &&
        extent > 1 &&
        (geo.userData.plan || geo.type === 'BoxGeometry') &&
        (historicZone(center.x, center.z) ||
          nearest(
            center.x,
            center.z,
            center.x > 1140 || (center.x > 1020 && center.z > -532) ? trail : promenade,
          ).dist <
            extent * 0.72 + 6)
      ) {
        // Fit vertical prisms to wall spans instead of blocking the corners of a rotated building.
        const polygon =
          geo.userData.plan ||
          [
            [-0.5, -0.5],
            [-0.5, 0.5],
            [0.5, 0.5],
            [0.5, -0.5],
          ].map(([x, z]) => {
            const p = V(x, 0, z).applyMatrix4(matrix)
            return [p.x, p.z]
          })
        for (let i = 0; i < polygon.length; i++) {
          const [a, d] = polygon[i],
            [u, w] = polygon[(i + 1) % polygon.length],
            len = Math.hypot(u - a, w - d)
          const n = Math.ceil(
            len /
              (historicZone(center.x, center.z) ||
              nearest(
                (a + u) / 2,
                (d + w) / 2,
                center.x > 1140 || (center.x > 1020 && center.z > -532) ? trail : promenade,
              ).dist <
                len * 0.5 + 4
                ? 0.64
                : 5),
          )
          for (let j = 0; j < n; j++) {
            const l = a + ((u - a) * j) / n,
              r = a + ((u - a) * (j + 1)) / n,
              f = d + ((w - d) * j) / n,
              g = d + ((w - d) * (j + 1)) / n
            register(
              new T.Box3(
                V(Math.min(l, r) - padding, bound.min.y, Math.min(f, g) - padding),
                V(Math.max(l, r) + padding, bound.max.y, Math.max(f, g) + padding),
              ),
            )
          }
        }
      } else register(bound)
      ceiling = Math.max(ceiling, bound.max.y)
    }
  }
}
export function lift(p) {
  if (p.y > ceiling + 0.45) return p.y
  let height = p.y
  for (const { min, max } of solids) {
    if (max.y + 0.45 <= height) continue
    const dist = Math.max(0, min.x - p.x, p.x - max.x, min.z - p.z, p.z - max.z)
    height = Math.max(height, max.y + 0.45 - 1.55 * dist)
  }
  return height
}
export function blocked(p) {
  return grid.get(cell(p.x) * 4096 + cell(p.z))?.some((box) => box.containsPoint(p)) ?? false
}
function clip(a, b, x, y) {
  if (Math.abs(b - a) < 1e-8) return a >= x && a <= y
  let lo = (x - a) / (b - a),
    hi = (y - a) / (b - a)
  enter = Math.max(enter, Math.min(lo, hi))
  leave = Math.min(leave, Math.max(lo, hi))
  return enter <= leave
}
let enter, leave
// Nearest obstruction along a camera boom. The grid already includes lens clearance.
export function boomLimit(a, b) {
  let hit = 1
  const x1 = cell(Math.max(a.x, b.x)),
    z1 = cell(Math.max(a.z, b.z))
  for (let x = cell(Math.min(a.x, b.x)); x <= x1; x++)
    for (let z = cell(Math.min(a.z, b.z)); z <= z1; z++) {
      const list = grid.get(x * 4096 + z)
      if (!list) continue
      for (const { min, max } of list) {
        enter = 0
        leave = hit
        if (clip(a.x, b.x, min.x, max.x) && clip(a.z, b.z, min.z, max.z) && clip(a.y, b.y, min.y, max.y))
          hit = enter
      }
    }
  return hit
}
function intersects(a, b, boxes) {
  if (Math.min(a.y, b.y) > ceiling) return false
  for (const { min, max } of boxes) {
    enter = 0
    leave = 1
    if (clip(a.x, b.x, min.x, max.x) && clip(a.z, b.z, min.z, max.z) && clip(a.y, b.y, min.y, max.y))
      return true
  }
  return false
}
// Round corners with quadratic arcs. Playback and validation use the very same line segments.
function rounded(points, round = 0.28) {
  const out = [points[0]]
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i],
      a = p.clone().lerp(points[i - 1], round),
      b = p.clone().lerp(points[i + 1], round)
    out.push(...new T.QuadraticBezierCurve3(a, p, b).getPoints(18))
  }
  out.push(points.at(-1))
  return out
}
function nearPath(path) {
  const box = new T.Box3().setFromPoints(path)
  return solids.filter((s) => box.intersectsBox(s))
}
export function clearPath(path) {
  const obstacles = nearPath(path)
  for (let i = 1; i < path.length; i++) if (intersects(path[i - 1], path[i], obstacles)) return false
  return true
}
function route(path, kind) {
  const lengths = [0]
  for (let i = 1; i < path.length; i++) lengths.push(lengths[i - 1] + path[i].distanceTo(path[i - 1]))
  const total = lengths.at(-1)
  return {
    kind,
    path,
    getPoint(u) {
      const t = u * total
      let j = 1
      while (j < path.length - 1 && lengths[j] < t) j++
      return path[j - 1]
        .clone()
        .lerp(path[j], (t - lengths[j - 1]) / Math.max(1e-7, lengths[j] - lengths[j - 1]))
    },
  }
}
export function plan(high, low) {
  const a = V(high.x, high.y, high.z),
    b = V(low.x, low.y, low.z)
  if (inPort(b.x, b.z) || inPort(a.x, a.z)) {
    const top = Math.max(a.y + 4, ceiling + 6)
    for (const k of [0.1, 0.032, 0.004]) {
      const path = rounded([a, V(a.x, top, a.z), V(b.x, top, b.z), b], k)
      if (clearPath(path)) return route(path, 'harbor')
    }
    if (b.x > 1038) {
      const { u, v } = nearest(b.x, b.z, trail)
      for (const [x, z] of [
        [u, v],
        [2 * u - b.x, 2 * v - b.z],
        [u + 1.5, v],
        [u - 1.5, v],
      ]) {
        const path = rounded([a, V(a.x, top, a.z), V(x, top, z), V(x, b.y + 0.15, z), b], 0.018)
        if (clearPath(path)) return route(path, 'terrace')
      }
      return null
    }
  }
  const classic = new T.CubicBezierCurve3(
    a,
    V(a.x * 0.56, Math.max(27, a.y * 0.84), a.z * 0.2 + b.z * 0.8),
    V(b.x, Math.min(13, a.y * 0.7), b.z + 0.1),
    b,
  ).getPoints(126)
  if (clearPath(classic)) return route(classic, 'arc')
  const top = Math.max(a.y + 2, ceiling + 4)
  if (mapped && b.x > 0 && b.z > -145 && b.z < 46) {
    for (const offset of [0, 3, -3, 6, -6, 9, -9]) {
      const x = b.x + offset
      // A landing under a hotel balcony needs a lateral approach from the street.
      for (const dz of [0, 2.4, -2.4, 4.6, -4.6]) {
        const z = b.z + dz
        const path = rounded([a, V(a.x, top, a.z), V(x, top, z), V(x, b.y + 0.3, z), b], 0.072)
        if (clearPath(path)) return route(path, 'district')
      }
    }
    return null
  }
  for (let dz of [0, 1.35, -1.35, 2.7, -2.7, 4.2, -4.2]) {
    const z = b.z + dz,
      x = rail(z) - 1.75,
      h = level(z) + 2.29
    const sea = V(x, top, z),
      approach = V(x, h, z)
    for (const bend of [0.27, 0.085, 0]) {
      const mid = V(axis(z), h, z)
      let points = [a, V(a.x, top, a.z), sea, approach, mid, b]
      if (!bend) points = points.filter((p, i) => !i || p.distanceTo(points[i - 1]) > 0.001)
      const path = bend ? rounded(points, bend) : points
      if (clearPath(path)) return route(path, 'coastal')
    }
  }
  return null
}
// Grid of round trips across the full promenade. Exposed only when ?debug is present.
export function audit(high) {
  const failures = [],
    used = { arc: 0, coastal: 0 }
  for (let z = -108; z <= 108; z += 3)
    for (let dx of [-2.3, 0, 1.8]) {
      const x = Math.min(garden(z) - 0.44, axis(z) + dx)
      if ((z >= 13 && z <= 23 && x > site.cycle[0] - 0.75) || Math.hypot(x, z) < 3) continue
      let trip = plan(high, { x, z, y: level(z) + site.eye })
      if (!trip || !clearPath([...trip.path].reverse())) failures.push([x, z])
      else used[trip.kind] = (used[trip.kind] ?? 0) + 1
    }
  return { used, failures, volumes: solids.length }
}
