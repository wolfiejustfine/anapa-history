import { T } from './kit.js'
import { mapped } from './geography.js'
const photos = [
  {
    file: './photos/light2007.jpg',
    ratio: 1842 / 2518,
    credit: 'Alexxx1979',
    license: '3.0',
    name: 'С набережной',
    date: '17 июля 2007',
    source: 'Anapa_Lighthouse_2007_1842x2815.jpg',
    pose: [-12, 1.65, 14, 10.43, 70],
    caption:
      'Сравните полосы на гранях башни, цоколь и ограду. Здания по соседству и зелень в модели стилизованы.',
  },
  {
    file: './photos/shore2007.jpg',
    ratio: 2472 / 1773,
    credit: 'Alexxx Malev',
    license: '2.0',
    name: 'У подножия обрыва',
    date: '15 июля 2007',
    source: 'Анапа_5_(6963771495).jpg',
    pose: [-52, -20, -60, 18.67, 11.25],
    caption: 'Какую часть башни скрывает обрыв? Положение камеры и профиль склона в модели приблизительны.',
  },
]
// Render a reference angle on demand. No saved screenshot is substituted for the world.
function renderFrame(renderer, scene, photo) {
  const [x, y, z, look, fov] = photo.pose
  const cam = new T.PerspectiveCamera(fov, photo.ratio, 0.085, 1300)
  cam.position.set(x, y, z)
  cam.lookAt(0, look, 0)
  const w = Math.round(1152 * Math.min(1, photo.ratio)),
    h = Math.round(w / photo.ratio)
  const rt = new T.WebGLRenderTarget(w, h, { colorSpace: T.SRGBColorSpace, samples: 2 })
  const pixels = new Uint8Array(w * h * 4),
    prior = renderer.getRenderTarget()
  try {
    renderer.setRenderTarget(rt)
    renderer.render(scene, cam)
    renderer.readRenderTargetPixels(rt, 0, 0, w, h, pixels)
  } finally {
    renderer.setRenderTarget(prior)
    rt.dispose()
  }
  const out = document.createElement('canvas')
  out.width = w
  out.height = h
  const g = out.getContext('2d'),
    im = g.createImageData(w, h)
  for (let row = 0; row < h; row++)
    im.data.set(pixels.subarray(row * w * 4, (row + 1) * w * 4), (h - 1 - row) * w * 4)
  g.putImageData(im, 0, 0)
  return out.toDataURL()
}
export function archive(renderer, scene) {
  if (!mapped) return
  const d = document.createElement('dialog')
  d.id = 'archive'
  d.setAttribute('aria-labelledby', 'archiveTitle')

  let current = 0
  function show(i) {
    current = i
    const p = photos[i]
    d.innerHTML = `<button id="leaveArchive" aria-label="Закрыть сравнение">×</button>
   <div id="pair" style="--ratio:${p.ratio};--cut:50%">
    <img alt="Ракурс из 3D-модели" src="${renderFrame(renderer, scene, p)}"/>
    <img id="old" alt="Маяк, ${p.date}" src="${p.file}"/>
    <span>2007</span><span>3D</span><i></i>
    <input id="divider" type="range" min="0" max="100" value="50" aria-label="Доля фотографии">
   </div>
   <section><small>ФОТОАРХИВ · 0${i + 1} / 02</small><h2 id="archiveTitle">Тогда и сейчас</h2>
   <div class="archiveTabs">${photos.map((f, n) => `<button aria-pressed="${n === i}" data-archive="${n}">${f.name}</button>`).join('')}</div>
   <p>${p.caption}</p><p>Потяните разделитель, чтобы сравнить фотографию с видом из текущей 3D-сцены.</p>
   <footer>Фото · ${p.date}<br><a href="https://commons.wikimedia.org/wiki/File:${p.source}" target="_blank" rel="noopener">${p.credit}</a> · <a target="_blank" rel="noopener" href="https://creativecommons.org/licenses/by-sa/${p.license}/">CC BY-SA ${p.license}</a><br>Модель · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></footer>
   </section>`
    const pair = d.querySelector('#pair'),
      slider = d.querySelector('#divider')
    slider.oninput = () => pair.style.setProperty('--cut', slider.value + '%')
    d.querySelector('#leaveArchive').onclick = () => d.close()
    for (const tab of d.querySelectorAll('[data-archive]'))
      tab.onclick = () => {
        show(+tab.dataset.archive)
        d.scrollTop = 0
      }
  }
  return () => {
    document.querySelector('#hud').append(d)
    show(current)
    d.showModal()
    d.scrollTop = 0
  }
}
