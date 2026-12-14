import { garden, axis, site, level } from '../src/site.js'
import { blocked } from '../src/flight.js'
// Supplement the round trips with a denser eye-level sweep. Keep the same exclusions as auditRoutes.
export function checkClearance() {
  if (!window.auditRoutes) throw new Error('Open the scene with ?debug over HTTP')
  const failures = []
  let samples = 0
  for (let z = -108; z <= 108; z += 0.5) {
    for (const dx of [-2.3, 0, 1.8]) {
      const x = Math.min(garden(z) - 0.44, axis(z) + dx)
      if ((z >= 13 && z <= 23 && x > site.cycle[0] - 0.75) || Math.hypot(x, z) < 3) continue
      samples++
      if (blocked({ x, z, y: level(z) + site.eye })) failures.push({ x, z })
    }
  }
  return { pass: failures.length === 0 && samples >= 1270, samples, failures }
}
