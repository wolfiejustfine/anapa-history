import { clamp } from './site.js'
export function nearest(x, z, path) {
  let best = { dist: Infinity },
    length = 0
  for (let i = 1; i < path.length; i++) {
    const [x0, z0] = path[i - 1],
      [x1, z1] = path[i],
      dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz),
      t = clamp(((x - x0) * dx + (z - z0) * dz) / (len * len), 0, 1),
      u = x0 + t * dx,
      v = z0 + t * dz,
      dist = Math.hypot(x - u, z - v)
    if (dist < best.dist) best = { u, v, dist, i, at: length + len * t }
    length += len
  }
  return { ...best, length, remaining: length - best.at }
}
