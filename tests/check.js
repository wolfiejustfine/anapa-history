// Use in the browser console with ?debug over HTTP. Advances pedestrians in the active scene.
import { site } from '../src/site.js'
export function check() {
  if (!window.auditRoutes || !window.crowd) throw new Error('Open the scene with ?debug first')
  const trips = window.auditRoutes()
  const previous = new Map(),
    people = window.crowd.people
  let spacing = Infinity,
    slip = 0,
    contacts = 0,
    stretch = 0
  for (let t = 0; t < 5200; t++) {
    window.crowd.update(0.05, { ...site.promenade, y: site.eye })
    for (const [j, w] of people.entries()) {
      for (const leg of w.legs) {
        const now = leg.shoe.getWorldPosition(leg.shoe.position.clone()),
          before = previous.get(leg)
        if (leg.old < 0.5 && before?.anchor === leg.anchor) {
          slip = Math.max(slip, now.distanceTo(before.position))
          contacts++
        }
        previous.set(leg, leg.old < 0.5 ? { anchor: leg.anchor, position: now } : null)
        stretch = Math.max(stretch, leg.calf.scale.y)
      }
      for (let k = 0; k < j; k++) {
        const other = people[k]
        spacing = Math.min(spacing, Math.hypot(w.x - other.x, w.z - other.z))
      }
    }
  }
  const pass =
    !trips.failures.length &&
    Object.values(trips.used).reduce((sum, n) => sum + n, 0) === 216 &&
    contacts > 0 &&
    slip < 1e-6 &&
    spacing > 0.72
  return { pass, trips, spacing, contacts, slip, stretch }
}
