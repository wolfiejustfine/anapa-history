import { nearby, ramparts } from '../src/antique-data.js'
import { centralBlocks, inner } from '../src/central-data.js'
import { houses } from '../src/harbor-data.js'
import { footprints as original, lines } from '../src/map-data.js'
import { mapped, roads } from '../src/geography.js'
const footprints = [...original, ...houses, ...centralBlocks, ...nearby, ['170958814', 0, ramparts]]
const deviation = (a, b) =>
  Math.max(...a.map(([x, z]) => Math.min(...b.map(([u, v]) => Math.hypot(x - u, z - v)))))
export function checkMap() {
  const walls = window.wallPositions()
  if (!mapped) return { pass: !walls.length }
  const errors = []
  let maxError = 0,
    corners = 0
  for (const [id, , p] of footprints) {
    const found = walls.filter((w) => w.id === id)
    if (found.length !== 1 || !found[0].points.length) {
      errors.push(id)
      continue
    }
    const q = found[0].points,
      expected = id === 'r5265929' ? [...p, ...inner] : p,
      d = Math.max(deviation(expected, q), deviation(q, expected))
    corners += expected.length
    maxError = Math.max(maxError, d)
    if (!(d < 0.001)) errors.push(id)
  }
  const end = lines[38627134][0],
    joins = [174295376, 174295377].every((id) => lines[id].some(([x, z]) => x === end[0] && z === end[1]))
  const pass =
    joins &&
    walls.length === 301 &&
    corners === 1847 &&
    walls.length === footprints.length &&
    !errors.length &&
    roads.every((r) => r.p.length > 1)
  return { pass, errors, corners, walls: walls.length, maxError, joins }
}
