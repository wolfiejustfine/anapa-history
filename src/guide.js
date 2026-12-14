import { makeTrail, trail } from './trail.js'
import { stops, pins } from './stories.js'
import { V } from './kit.js'
import { spireHeight, axis } from './site.js'
import { mapped } from './geography.js'
import { planSVG, locate } from './plan.js'
import { historyRoute, historicZone, isFort } from './antique-path.js'
import { centralRoute } from './central-path.js'
import { portRoute } from './port-path.js'
import { outings } from './outings.js'
import { highRoute, museumRoute, northRoute, arrived, nearest, districtHint, inTown } from './district.js'
const routes = [
  { name: 'От велосипеда к Крепостной', points: [24, 0, -31], end: 'Крепостная' },
  { name: 'От Крепостной к Протапова', points: [-31, 0, 51], end: 'Протапова' },
]
if (mapped) routes.push({ name: 'Три истории берега', points: [51, 0, -101], end: 'Санаторий' })
if (mapped) routes.push(trail, museumRoute, northRoute, highRoute, portRoute, centralRoute, historyRoute)
if (!mapped) {
  routes[0].name = 'От велосипеда вдоль моря'
  routes[1].name = 'По набережной к цветникам'
  for (const r of routes) r.end = 'Конец прогулки'
}
function distance(a, b) {
  let sum = 0
  while (a !== b) {
    const k = a + Math.sign(b - a) * Math.min(Math.abs(b - a), 1)
    sum += Math.hypot(axis(a) - axis(k), a - k)
    a = k
  }
  return Math.round(sum)
}
const icons = {
  map: 'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17M15 5v17',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  close: 'M5 5l14 14M19 5L5 19',
  grid: 'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
}
function button(id, title, key) {
  return `<button id="${id}" class="round" title="${title}" aria-label="${title}"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg></button>`
}
export function guide(params, nav, ui, camera, canvas, overhead) {
  const el = (id) => document.getElementById(id),
    hud = el('hud')
  hud.insertAdjacentHTML(
    'beforeend',
    `
 <div id="actions">${button('chart', 'План и маршруты', 'map')}${button('photo', 'Фоторежим', 'camera')}</div>
 <dialog id="guide" aria-labelledby="planTitle">
 ${button('fold', 'Закрыть план', 'close')}
 <section id="chartArea"></section>
 <section id="routePanel">
 <small>ВЫСОКИЙ БЕРЕГ</small><h2 id="planTitle">${mapped ? 'План квартала' : 'По концепту'}</h2>
 ${
   mapped
     ? `<div class="legend"><i></i>Маяк<i></i>Здания<i></i>Навесы*</div>
 <p>* Штриховка показывает примерные границы навесов у 1А и 2А. Контуры зданий взяты из <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>.</p>
 <div class="layers"><button id="enlarge">Двор маяка</button><button id="portPlan">Порт</button><button id="southPlan">Юг</button><button id="roofs">Вид сверху</button></div><div class="layers"><button id="historyPlan">Музей</button><button id="sailPlan">Паруса</button><button id="sandPlan">Пляж</button><button id="riverPlan">Река</button></div><div class="sources"><a target="_blank" rel="noopener" href="https://yandex.ru/maps/1107/anapa/?ll=37.299450%2C44.888150&z=19">Яндекс Карты ↗</a><a target="_blank" rel="noopener" href="https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.299450%2C44.888150&z=19">Спутник ↗</a><a target="_blank" rel="noopener" href="https://2gis.ru/anapa">2ГИС 3D ↗</a></div>`
     : '<p>Художественная схема прогулки. Для сравнения зданий с картой выберите в меню «По карте».</p>'
 }
 ${mapped ? '<div class="layers"><button id="past">Тогда и сейчас</button><button id="cafe">В кафе</button></div>' : ''}
 <div id="starts">${mapped ? '<div class="layers"><button id="atDig">Горгиппия</button><button id="atFort">Русские ворота</button></div><div class="layers"><button id="atDoor">У музея</button><button id="atRuins">У раскопа</button><button id="atArch">У ворот</button></div><div class="layers"><button id="atCenter">Центральная</button><button id="atScarlet">Алые паруса</button></div><div class="layers"><button id="atSand">Пляж сверху</button><button id="atBeach">У пляжа</button><button id="atRiver">Анапка</button></div><div class="layers"><button id="atPier">На пирсе</button><button id="atShore">У воды</button><button id="atBridge">На мосту</button></div><button id="atKrepost">Крепостная, 1А</button><div class="layers"><button id="atHotels">Отели у порта</button><button id="atStreet">Лечебная</button></div><div class="layers"><button id="atHarbor">Порт сверху</button><button id="atPort">У входа в порт</button></div><div class="layers"><button id="atCove">Малая бухта</button><button id="atBay">У перил бухты</button></div><div class="layers"><button id="atMuseum">Краеведческий музей</button><button id="atResort">У башенок</button></div><div class="layers"><button id="atGate">Проходная санатория</button></div><div class="layers"><button id="atCliffs">Обрыв сверху</button><button id="atHigh">У парусов</button></div>' : ''}<h3>Пешие маршруты</h3>${routes.map(({ name, points }, i) => `<button data-trip="${i}">${name}<span>${Array.isArray(points[0]) ? Math.round(nearest(...points[0], points).length) : distance(points[0], points.at(-1))} м</span></button>`).join('')}</div>
 <div id="walking"><p>Синяя стрелка показывает ваше положение и направление взгляда.</p><button id="pinMap">Показать мини-карту</button><button id="quest">Фотозадание</button><button id="endTrip">Завершить маршрут</button></div>
 ${mapped ? '<div id="stories">' + stops.map((stop, i) => '<button data-place="' + i + '">' + (i + 1) + ' · ' + stop.title + '</button>').join('') + '</div>' : ''}
 <button id="history">История маяка →</button>
 </section></dialog>
 <button hidden id="compass" aria-label="Развернуть план"></button>
 <button hidden id="follow">Автопрогулка</button><button hidden id="progress" title="Открыть маршрут"></button>
 <button hidden id="task" title="Открыть фоторежим">Найдите маяк и снимите башню целиком</button>
 <div id="thirds" hidden></div>
 <div id="shoot" hidden>
 <a id="lastShot" hidden target="_blank" rel="noopener">Открыть последний снимок ↗</a>
 ${button('leave', 'Выйти из фоторежима', 'close')}
 <label><output id="zoomRead">1.0×</output><input id="zoom" type="range" min="1" max="3" step=".1" value="1" aria-label="Приближение"></label>
 ${button('grid', 'Сетка третей', 'grid')}<button id="snapshot" class="main">Снять PNG</button></div>`,
  )
  if (mapped) {
    const buttons = (cycling) => outings
      .filter((r) => !!r.cycle === cycling)
      .map((r) => {
        const length = nearest(...r.points[0], r.points).length
        return `<button data-outing="${r.key}">${r.name}<span>${Math.round(length)} м</span></button>`
      })
      .join('')
    el('starts').insertAdjacentHTML(
      'afterbegin',
      `
      <section id="outings"><h3>На велосипеде</h3>${buttons(true)}
      <h3>Пешком</h3>${buttons(false)}</section>
      <h3>Места на карте</h3>`,
    )
  }
  const quiz = makeTrail(ui, nav, distance)
  const task = el('task'),
    quest = el('quest')
  let challenge = false,
    done = false
  function challengeMode(enabled) {
    challenge = enabled
    done = false
    task.hidden = !enabled
    quest.textContent = enabled ? 'Отменить фотозадание' : 'Фотозадание'
    task.textContent = 'Снимите маяк целиком · Открыть камеру'
  }
  quest.onclick = () => {
    challengeMode(!challenge)
    dialog.close()
  }
  task.onclick = () => {
    if (done) challengeMode(false)
    else photo(true)
  }
  let trip,
    stage = 1,
    shooting = false,
    pending = false,
    lastPose = '',
    lastHint = ''
  const dialog = el('guide'),
    mini = el('compass'),
    hint = el('progress'),
    follow = el('follow')
  follow.onclick = () => {
    if (stage === 2 && trip === portRoute) {
      trip = centralRoute
      stage = 1
      toggleMini(true)
    }
    nav.follow(!nav.following, trip?.points)
  }
  function toggleMini(on) {
    mini.hidden = !on
    if (on) {
      mini.innerHTML = planSVG(false, trip?.points)
      lastPose = ''
    }
    el('pinMap').textContent = on ? 'Скрыть мини-карту' : 'Показать мини-карту'
  }
  canvas.addEventListener('explore', () => {
    trip = null
    quiz.reset(false)
    toggleMini(true)
  })
  window.addEventListener('keydown', (e) => {
    if (
      e.code === 'KeyM' &&
      !e.repeat &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !ui.busy() &&
      !shooting &&
      nav.pose.mode === 'walk' &&
      !nav.pose.room
    )
      toggleMini(mini.hidden)
  })
  function open() {
    nav.clear()
    const pose = nav.pose,
      walk = pose.mode === 'walk'
    el('chartArea').innerHTML = planSVG(true, trip?.points)
    locate(el('chartArea').firstChild, pose, false)
    el('starts').hidden = walk
    el('walking').hidden = !walk
    el('endTrip').hidden = !trip
    if (mapped) {
      const svg = el('chartArea').firstChild
      svg.querySelector('.locator').parentElement.insertAdjacentHTML('beforeend', pins())
      for (const pin of dialog.querySelectorAll('[data-place]')) {
        pin.onclick = () => {
          dialog.close()
          ui.story(+pin.dataset.place, open)
        }
        if (pin.classList.contains('mapPin'))
          pin.onkeydown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              pin.onclick()
            }
          }
      }
      const zoom = el('enlarge')
      const roofs = el('roofs')
      zoom.textContent = 'Двор маяка'
      function compare(show) {
        svg.querySelector('image')?.remove()
        if (show) overhead(svg)
        svg.querySelector('.drawing').style.display = show ? 'none' : ''
        roofs.textContent = show ? 'Вернуть план' : 'Вид сверху'
        roofs.setAttribute('aria-pressed', String(show))
      }
      compare(false)
      roofs.onclick = () => compare(!svg.querySelector('image'))
      const southPlan = el('southPlan')
      let focus = pose
      const syncSources = () => {
        dialog.querySelector('#routePanel small').textContent = port
          ? 'МОРСКОЙ ПОРТ'
          : !north
            ? 'ВЫСОКИЙ БЕРЕГ'
            : historicZone(focus.x, focus.z)
              ? isFort(focus.x, focus.z)
                ? 'РУССКИЕ ВОРОТА'
                : 'ГОРГИППИЯ'
              : focus.x > 2300
                ? 'АНАПКА'
                : focus.x > 1800
                  ? 'ЦЕНТРАЛЬНЫЙ ПЛЯЖ'
                  : focus.x > 1055
                    ? 'НАБЕРЕЖНАЯ'
                    : 'МАЛАЯ БУХТА'
        for (const link of dialog.querySelectorAll('.sources a')) {
          const u = new URL(link.href)
          u.searchParams.set(
            'll',
            port
              ? '37.305000,44.898050'
              : north
                ? [
                    (37.299115 + (focus.x * 0.819152 + focus.z * 0.573576) / 79000).toFixed(6),
                    (44.888006 + (focus.x * 0.573576 - focus.z * 0.819152) / 111130).toFixed(6),
                  ].join(',')
                : south
                  ? '37.300441,44.886798'
                  : '37.299450,44.888150',
          )
          const z = port || north ? '17' : south ? '18' : '19'
          if (u.hostname === '2gis.ru') {
            const ll = u.searchParams.get('ll')
            u.search = ''
            u.searchParams.set('m', ll + '/' + z + '/p/45')
          } else u.searchParams.set('z', z)
          link.href = u.href
        }
      }
      let south = svg.viewBox.baseVal.y === -19,
        port = pose.x > 840 && pose.x < 1055 && pose.z < -148,
        north = !port && (pose.z < -148 || historicZone(pose.x, pose.z))
      const portPlan = el('portPlan')
      portPlan.textContent = port ? 'К маяку' : 'Порт'
      syncSources()
      const refreshPlan = () => {
        syncSources()
        southPlan.textContent = south ? 'К маяку' : 'На юг'
        portPlan.textContent = port ? 'К маяку' : 'Порт'
        svg.setAttribute(
          'viewBox',
          port ? '305 -1242 340 260' : south ? '-115 -19 340 260' : '-115 -182 340 260',
        )
        svg
          .querySelector('.scale')
          .setAttribute(
            'transform',
            port ? 'translate(420,-1060)' : south ? 'translate(0,163)' : 'translate(0,0)',
          )
        svg.querySelector('.scale').style.display = ''
        zoom.textContent = 'Двор маяка'
        if (svg.querySelector('image')) compare(true)
        dialog.scrollTop = 0
      }
      southPlan.textContent = south ? 'К маяку' : 'На юг'
      for (const [id, x, z] of [
        ['historyPlan', 1260, -188],
        ['sailPlan', 1293, -264],
        ['sandPlan', 2134, -470],
        ['riverPlan', 2400, -644],
      ]) {
        el(id).onclick = () => {
          south = port = false
          north = true
          focus = { x, z }
          const overlay = !!svg.querySelector('image')
          if (overlay) compare(false)
          refreshPlan()
          locate(svg, { x, z, mode: 'mini', yaw: 0 }, false)
          if (pose.mode === 'walk') {
            const icon = svg.querySelector('.locator')
            icon.style.display = ''
            icon.setAttribute(
              'transform',
              `translate(${pose.x},${pose.z}) rotate(${(-pose.yaw * 180) / Math.PI})`,
            )
          }
          if (overlay) compare(true)
        }
      }
      portPlan.onclick = () => {
        port = !port
        north = south = false
        refreshPlan()
      }
      southPlan.onclick = () => {
        port = north = false
        south = !south
        refreshPlan()
      }
      zoom.onclick = () => {
        const zooming = svg.getAttribute('viewBox') !== '-53 -57 140 107'
        if (!zooming) return refreshPlan()
        port = north = south = false
        syncSources()
        southPlan.textContent = 'На юг'
        portPlan.textContent = 'Порт'
        svg.setAttribute('viewBox', '-53 -57 140 107')
        svg.querySelector('.scale').style.display = 'none'
        zoom.textContent = 'Весь квартал'
        if (svg.querySelector('image')) compare(true)
        dialog.scrollTop = 0
      }
    }
    dialog.showModal()
    dialog.scrollTop = 0
    el('routePanel').scrollTop = 0
  }
  el('actions').append(el('person'), el('toBike'), el('fly'))
  el('chart').onclick = mini.onclick = open
  hint.onclick = () => {
    if (!trip?.quiz || !quiz.open()) open()
  }
  el('fold').onclick = () => dialog.close()
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  if (mapped) {
    for (const [id, key] of [
      ['atMuseum', 'museum'],
      ['atResort', 'sanatorium'],
      ['atGate', 'gate'],
      ['atCliffs', 'cliffs'],
      ['atHigh', 'high'],
      ['atDig', 'gorgippia'],
      ['atFort', 'fort'],
      ['atDoor', 'entrance'],
      ['atRuins', 'ruins'],
      ['atArch', 'gates'],
      ['atCenter', 'central'],
      ['atHotels', 'hotels'],
      ['atScarlet', 'scarlet'],
      ['atSand', 'sand'],
      ['atBeach', 'beach'],
      ['atStreet', 'street'],
      ['atKrepost', 'krepost'],
      ['atPier', 'pier'],
      ['atShore', 'shore'],
      ['atBridge', 'bridge'],
      ['atRiver', 'river'],
      ['atHarbor', 'harbor'],
      ['atPort', 'port'],
      ['atCove', 'cove'],
      ['atBay', 'bay'],
    ])
      el(id).onclick = () => {
        if (nav.landmark(key)) dialog.close()
      }
    el('past').onclick = ui.showArchive
    el('cafe').onclick = () => {
      dialog.close()
      nav.enter('terrace')
    }
  }
  el('history').onclick = () => {
    dialog.close()
    ui.info()
  }
  el('pinMap').onclick = () => {
    toggleMini(mini.hidden)
    dialog.close()
  }
  el('endTrip').onclick = () => {
    trip = null
    quiz.reset(false)
    toggleMini(false)
    dialog.close()
  }
  for (const b of dialog.querySelectorAll('[data-trip], [data-outing]'))
    b.onclick = () => {
      const r = b.dataset.outing ? outings.find((o) => o.key === b.dataset.outing) : routes[b.dataset.trip],
        start = r.points[0],
        end = r.points.at(-1)
      if (!(r.key ? nav.outing(r) : nav.begin(start, r.district ? 1 : Math.sign(end - start)))) {
        b.textContent = 'Выберите другую точку'
        return
      }
      trip = r
      quiz.reset(!!trip.quiz)
      stage = 1
      toggleMini(true)
      dialog.close()
    }
  function photo(on) {
    nav.clear()
    nav.stopPick()
    shooting = on
    hud.classList.toggle('shooting', on)
    el('shoot').hidden = !on
    el('thirds').hidden = true
    el('grid').setAttribute('aria-pressed', 'false')
    el('zoom').value = 1
    el('zoom').oninput()
  }
  el('photo').onclick = () => photo(true)
  el('leave').onclick = () => photo(false)
  el('zoom').oninput = () => {
    camera.zoom = Number(el('zoom').value)
    camera.updateProjectionMatrix()
    el('zoomRead').textContent = camera.zoom.toFixed(1) + '×'
  }
  el('grid').onclick = () => {
    el('thirds').hidden = !el('thirds').hidden
    el('grid').setAttribute('aria-pressed', String(!el('thirds').hidden))
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        shooting &&
        (e.code === 'Escape' ||
          e.code === 'KeyG' ||
          e.code === 'KeyF' ||
          (e.code === 'KeyE' && nav.pose.mode !== 'free'))
      ) {
        e.stopImmediatePropagation()
        if (e.code === 'Escape') photo(false)
      }
    },
    true,
  )
  const snap = el('snapshot')
  snap.onclick = () => {
    pending = true
    snap.disabled = true
  }
  function save() {
    pending = false
    const copy = document.createElement('canvas'),
      g = copy.getContext('2d')
    if (challenge && !done && !nav.room) {
      const base = V(0, 0.35, 0).project(camera),
        tip = V(0, spireHeight, 0).project(camera)
      const fits = [base, tip].every((p) => Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) < 1)
      done = !nav.room && fits && tip.y - base.y > 0.46
    }
    const w = (copy.width = canvas.width),
      h = (copy.height = canvas.height)
    g.drawImage(canvas, 0, 0)
    if (mapped) {
      const f = Math.max(11, Math.floor(w / 125))
      g.font = f + 'px Segoe UI, sans-serif'
      g.textAlign = 'right'
      const text = '© OpenStreetMap contributors · openstreetmap.org/copyright'
      const size = g.measureText(text).width + f
      g.fillStyle = '#102536a8'
      g.fillRect(w - size, h - f * 1.9, size, f * 1.9)
      g.fillStyle = 'white'
      g.fillText(text, w - f * 0.5, h - f * 0.6, w - f)
    }
    copy.toBlob((blob) => {
      snap.disabled = false
      if (!blob) {
        snap.textContent = 'Повторить'
        return
      }
      const link = document.createElement('a')
      const last = el('lastShot')
      if (last.hasAttribute('href')) {
        const old = last.href
        setTimeout(() => URL.revokeObjectURL(old), 30000)
      }
      last.href = link.href = URL.createObjectURL(blob)
      last.hidden = false
      link.download = 'ANAPA-WORLD-' + Date.now() + '.png'
      link.click()
      if (challenge && !nav.room) {
        if (done) {
          photo(false)
          task.textContent = 'Маяк в кадре ✓ · Закрыть'
          quest.textContent = 'Завершить фотозадание'
        } else {
          task.textContent = 'Нужны основание и шпиль · Повторить'
          photo(false)
        }
      }
    }, 'image/png')
  }
  toggleMini(false)
  if (mapped && !hud.hidden && nav.pose.mode === 'mini') {
    const r = outings.find((o) => o.key === params.get('tour'))
    if (r) dialog.querySelector(`[data-outing="${r.key}"]`).click()
  }
  if (
    nav.pose.mode !== 'free' &&
    params.get('map') === '1' &&
    !hud.hidden &&
    !nav.room &&
    !params.has('tour')
  )
    open()
  if (mapped && params.get('archive') === '1' && !hud.hidden && !nav.room && !params.has('tour')) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!ui.busy()) ui.showArchive()
      }),
    )
  }
  if (mapped && params.get('tour') === 'history' && !hud.hidden && nav.pose.mode === 'mini')
    dialog.querySelector('[data-trip="9"]').click()
  if (mapped && params.get('tour') === 'central' && !hud.hidden && nav.pose.mode === 'mini')
    dialog.querySelector('[data-trip="8"]').click()
  if (mapped && params.get('tour') === 'port' && !hud.hidden && nav.pose.mode === 'mini')
    dialog.querySelector('[data-trip="7"]').click()
  if (mapped && params.get('tour') === 'high' && !hud.hidden && nav.pose.mode === 'mini')
    dialog.querySelector('[data-trip="6"]').click()
  if (mapped && params.get('tour') === 'gate' && !hud.hidden && nav.pose.mode === 'mini')
    dialog.querySelector('[data-trip="5"]').click()
  if (mapped && params.get('tour') === 'museum' && !hud.hidden && nav.pose.mode === 'mini')
    dialog.querySelector('[data-trip="4"]').click()
  if (mapped && params.get('tour') === 'four' && !hud.hidden && nav.pose.mode === 'mini') {
    el('guide').querySelector('[data-trip="3"]').click()
  }
  return () => {
    if (pending) save()
    const pose = nav.pose
    if (mapped && pose.mode === 'mini') {
      const zone = historicZone(pose.x, pose.z)
        ? isFort(pose.x, pose.z)
          ? 'РУССКИЕ ВОРОТА'
          : 'ГОРГИППИЯ'
        : pose.x > 2300
          ? 'АНАПКА'
          : pose.x > 1800
            ? 'ЦЕНТРАЛЬНЫЙ ПЛЯЖ'
            : pose.x > 1120
              ? 'НАБЕРЕЖНАЯ'
              : pose.x > 1055
                ? 'ОТЕЛИ У ПОРТА'
                : pose.x > 875
                  ? 'МОРСКОЙ ПОРТ'
                  : pose.z < -220
                    ? 'МАЛАЯ БУХТА'
                    : 'ВЫСОКИЙ БЕРЕГ'
      const brand = document.querySelector('#brand small')
      if (brand && brand.textContent !== zone) brand.textContent = zone
    }
    const offer =
      (trip === historyRoute ||
        trip === centralRoute ||
        trip === portRoute ||
        (!!trip?.key && !trip.cycle)) &&
      pose.mode === 'walk' &&
      !pose.room &&
      !pose.riding &&
      (stage === 1 || (trip === portRoute && stage === 2 && pose.x > 1016))
    if (follow.hidden === offer) follow.hidden = !offer
    if (offer) {
      const label = stage === 2 ? 'До Анапки →' : nav.following ? 'Пауза' : 'Автопрогулка'
      if (follow.textContent !== label) follow.textContent = label
    }
    if (pose.mode === 'flight' || pose.mode === 'free' || pose.room) return
    if (pose.mode === 'mini' && challenge) challengeMode(false)
    if (pose.mode === 'mini' && (!mini.hidden || trip)) {
      trip = null
      toggleMini(false)
    }
    if (hint.hidden !== !trip) hint.hidden = !trip
    if (trip?.district) {
      if (stage === 1 && (!trip.cycle || pose.riding) && arrived(nearest(pose.x, pose.z, trip.points))) {
        stage = 2
        if (!trip.cycle) nav.follow(false)
      }
      const msg =
        stage === 2
          ? trip.finish
          : trip.cycle && !pose.riding
            ? 'Сядьте на велосипед'
            : districtHint(pose, trip)
      if (msg !== lastHint) hint.textContent = lastHint = msg
    } else if (trip && inTown(pose.x, pose.z)) {
      hint.textContent = lastHint = 'Вернитесь к набережной'
    } else if (trip?.quiz) {
      const msg = quiz.label(pose.z)
      if (msg !== lastHint) hint.textContent = lastHint = msg
    } else if (trip) {
      const dir = Math.sign(trip.points[2]),
        at = dir * pose.z
      if (stage === 1 && at >= -2) stage = 2
      if (stage === 2 && at >= Math.abs(trip.points[2]) - 1) stage = 3
      const msg =
        stage === 3
          ? 'Маршрут пройден ✓'
          : (stage === 1 ? 'Маяк' : trip.end) + ' · ' + distance(pose.z, trip.points[stage]) + ' м'
      if (lastHint !== msg) {
        hint.textContent = lastHint = msg
      }
    }
    if (!mini.hidden && !shooting) {
      const key = [pose.x, pose.z, pose.yaw].join('/')
      if (key !== lastPose) {
        locate(mini.firstChild, pose, true)
        lastPose = key
      }
    }
  }
}
