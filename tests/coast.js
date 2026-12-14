import { T } from '../src/kit.js'
import { shore } from '../src/site.js'
import { tidalZone, outcrop } from '../src/breakers.js'
import { foliageDetail } from '../src/garden.js'
import { sprig } from '../src/botany.js'

// Small, isolated fixtures. Do not advance time or edit the live scene.
export function checkCoast() {
  const failures = []
  const verify = (ok, name) => {
    if (!ok) failures.push(name)
  }
  const { texture, record } = tidalZone()
  const { width, data } = texture.image
  for (const z of [-75, 0, 45]) {
    const h = Math.floor((z + 150) * 8)
    const sample = (offset) => data[h * width + Math.floor((5 + offset) * 8)]
    record(shore(z) - 3, z, 1)
    verify(sample(3) < 25 && Math.abs(sample(4) - 85) < 24 && sample(7) === 255, 'foam distance at ' + z)
    const previous = sample(3)
    record(shore(z) - 4, z, 0.55)
    verify(sample(3) === previous, 'overlapping rocks')
  }
  texture.dispose()
  const g = outcrop(3)
  for (const name of ['position', 'normal', 'color'])
    verify(g.attributes[name].array.every(Number.isFinite), name)
  g.dispose()
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.1, 500)
  const mesh = new T.InstancedMesh(sprig, new T.MeshLambertMaterial(), 2)
  for (let i = 0; i < 2; i++) {
    mesh.setMatrixAt(i, new T.Matrix4().makeTranslation(i * 300, 0, 0))
    mesh.setColorAt(i, new T.Color(i ? 0xff0000 : 0x00ff00))
  }
  scene.add(mesh)
  const update = foliageDetail(scene)
  for (const x of [0, 150, 300, 0]) {
    camera.position.x = x
    update(camera, 1)
    verify(mesh.count === (x === 150 ? 0 : 1), 'visible branches at ' + x)
    if (mesh.count)
      verify(
        mesh.instanceMatrix.array[12] === x && mesh.instanceColor.array[0] === x / 300,
        'retained transform and colour',
      )
  }
  mesh.dispose()
  mesh.material.dispose()
  return { pass: failures.length === 0, failures }
}
