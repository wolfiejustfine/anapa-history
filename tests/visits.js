// Open ?debug over HTTP. Exercise local furniture constraints without changing the player.
import { roomPose, local, walkRoom } from '../src/cafe.js'
import { stops } from '../src/stories.js'
import { mapped, blocks } from '../src/geography.js'
export function checkVisits() {
  if (!mapped) return { pass: true, skipped: 'art' }
  if (!window.inspectWorld) throw Error('Use ?debug')
  const errors = []
  let samples = 0
  for (const room of ['hall', 'terrace']) {
    const p = roomPose(room)
    for (let i = 0; i < 8000; i++) {
      const angle = Math.floor(i / 29) * 2.399963
      const moved = walkRoom(room, p, 0.36 * Math.cos(angle), 0.36 * Math.sin(angle))
      const [x, z] = local(p.x, p.z)
      samples++
      if (!(Math.abs(x) < 6.65 && Math.abs(z) < 4.68 && moved <= 0.361)) {
        errors.push({ room, i, x, z, moved })
        break
      }
      const cols = room === 'hall' ? [-4.74, 4.74] : [-5.68, 0.72, 4.54]
      if (
        cols.some(
          (col) =>
            Math.abs(x - col) < 0.879 &&
            [-1, 0, 1].some((j) => Math.abs(z - j * (room === 'hall' ? 3.14 : 3.23)) < 1.529),
        )
      ) {
        errors.push({ room, i, x, z, table: true })
        break
      }
    }
    const test = roomPose(room)
    for (let i = 0; i < 100; i++) walkRoom(room, test, 0, -0.16)
    const [, end] = local(test.x, test.z)
    if (room === 'hall' ? end < -2.01 || end > -1.79 : end > -4.45) errors.push({ room, end })
  }
  for (const stop of stops) if (stop.id && !blocks.some((b) => b.id === stop.id)) errors.push(stop.title)
  return { pass: errors.length === 0, samples, errors }
}
