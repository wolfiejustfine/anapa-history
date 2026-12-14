import { viewpoints } from './free-flight.js'
import { story } from './stories.js'
import { mapped } from './geography.js'
import { skyPanel } from './sky-panel.js'
const paths = {
  fly: 'M3 10L21 3l-7 18-3-8-8-3zM11 13L21 3',
  up: 'M5 11l7-7 7 7M12 5v15',
  down: 'M5 13l7 7 7-7M12 19V4',
  height: 'M7 4h10M7 20h10M9 10l3-3 3 3M9 14l3 3 3-3',
  bike: 'M9 16a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0 M22.6 16a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0 M5.2 16l4-8 3.3 8H5.2L9 9h7l-3.5 7 M19 16L15 5h-3 M7 6h4',
  bell: 'M4 16h16l-2-3V9a6 6 0 0 0-12 0v4z M10 19q2 3 4 0M12 3V2',
  walk: 'M14 4a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 1 1 14 4 M5 13l1-4 5-2 4 5 4 1 M12 8l-2 7-5 6 M10 14l5 2 2 6',
  pin: 'M19 10Q19 15 12 22Q5 15 5 10a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2z',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  back: 'M20 12H4l7-7M4 12l7 7',
  menu: 'M4 6h16M4 12h16M4 18h16',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M16 15l6-6',
  close: 'M5 5l14 14M19 5L5 19',
}
const icon = (k) =>
  '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>'
export function interfaceUI(params, sound, quality, sky, showArchive) {
  const el = (id) => document.getElementById(id),
    hud = el('hud')
  hud.innerHTML = `<header><div id="brand"><svg viewBox="0 0 42 46" width="43" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 36q5-4 11 0t12 0 11 0M4 42q5-4 11 0t12 0 11 0M14 32l3-17h8l3 17M14 15h14M17 12V8h8v4M15 8l6-5 6 5M21 3V1M5 8l7 2M30 10l7-2M6 17l6-3M30 14l6 3"/><path fill="currentColor" d="M17 19h8l1 4H16zM16 28h10l1 3H15z"/></svg><div>ANAPA WORLD<small>ВЫСОКИЙ БЕРЕГ</small></div></div>
 <button id="back">${icon('back')}К миниатюре</button><div class="tools"><button id="volume" aria-label="Выключить звук">${icon('sound')}</button><button id="menu" aria-label="Меню">${icon('menu')}</button></div></header>
 ${mapped ? '<a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>' : ''}<nav id="nav"><button id="walk" class="main">${icon('walk')}Прогулка</button><button id="pick">${icon('pin')}Выбрать точку</button></nav>
 <button id="fly" class="round" title="Свободный полёт (F)" aria-keyshortcuts="F" aria-label="Свободный полёт">${icon('fly')}</button>
 <div id="flightBar">
 <label id="flyPlaces">${icon('fly')}<select id="flySpot" aria-label="Перейти к ориентиру"><option value="" disabled selected>Ориентиры</option>${viewpoints.map(([key, title]) => '<option value="' + key + '">' + title + '</option>').join('')}</select></label>
 <span id="altimeter" title="Высота над уровнем моря">${icon('height')}<b id="flyHeight"></b></span>
 <button id="flySpeed" title="Изменить скорость полёта" aria-label="Изменить скорость полёта">1×</button><button id="land" aria-pressed="false" title="Выбрать точку для прогулки (G)" aria-keyshortcuts="G">${icon('walk')}<span>Пешком</span></button></div>
 <div id="flightLift"><button id="ascend" aria-label="Подняться" title="Подняться (E)">${icon('up')}<kbd>E</kbd></button><button id="descend" aria-label="Снизиться" title="Снизиться (Q)">${icon('down')}<kbd>Q</kbd></button></div>
 <div id="flyHint"></div>
 <button id="toBike" class="round" title="К велосипеду" aria-label="К велосипеду">${icon('bike')}</button>
 <div id="ridePanel" hidden><div id="meter">${icon('bike')}<b id="speed"></b><span>км/ч</span><span id="trip"></span></div>
 <button id="bell" class="round" title="Позвонить (B)" aria-keyshortcuts="B" aria-label="Позвонить">${icon('bell')}</button></div>
 <div id="rideTip" hidden></div>
 <button id="person" class="round" aria-keyshortcuts="V"></button><div id="stick"><i></i></div><button id="info" class="main">О маяке <kbd>E</kbd></button>
 <dialog id="panel"><button id="close" aria-label="Закрыть">${icon('close')}</button><article></article></dialog>`
  if (params.get('clean') === '1') hud.hidden = true
  let missUntil = 0
  const dlg = el('panel'),
    article = dlg.querySelector('article')
  let act,
    mode,
    helpUntil = 0
  const weather = skyPanel(hud, sky, () => act?.clear())
  function open(markup) {
    weather.hide()
    act.clear()
    article.innerHTML = markup
    dlg.scrollTop = 0
    dlg.showModal()
  }
  const info = () => {
    open(
      `<small>ВЫСОКИЙ БЕРЕГ</small><h2>Анапский маяк</h2><p><b>1898</b> · На мысе, на месте древнего кургана, заложили первый маяк.</p><p><b>20 октября 1909</b> · В каменной башне впервые зажгли огонь. Во время Великой Отечественной войны маяк был разрушен.</p><p><b>1955</b> · На берегу появилась знакомая восьмигранная башня. Её можно узнать по трём тёмным полосам. Центр огня находится в 43 метрах над морем.</p><p><a href="https://opac.liart.ru/record/307/52534c415c4249424c5c30303030323830373436" target="_blank" rel="noopener">Открытка 1920-х годов в каталоге РГБИ ↗</a></p><div class="card-actions"><button id="guideLight">Рассказ гида</button>${mapped ? '<button id="oldLight">Тогда и сейчас</button>' : ''}</div><footer><a href="https://www.culture.ru/institutes/13913/mayak-v-anape" target="_blank" rel="noopener">Культура.РФ ↗</a> · <a href="https://anapa-kraeved.ucoz.ru/fleshknigi/raznoe1/g.a-poladjanc_anapskij_majak.pdf#page=5" target="_blank" rel="noopener">Г. А. Поладянц, «Анапский маяк» ↗</a></footer>`,
    )
    if (mapped) el('oldLight').onclick = showArchive
    el('guideLight').onclick = () => story(1, open, dlg, null, act.enter, showArchive)
  }
  el('close').onclick = () => dlg.close()
  dlg.onclick = (e) => {
    if (e.target === dlg) dlg.close()
  }
  el('volume').onclick = () => {
    let on = sound.toggle()
    el('volume').innerHTML = icon(on ? 'sound' : 'mute')
    el('volume').ariaLabel = on ? 'Выключить звук' : 'Включить звук'
  }
  el('menu').onclick = () => {
    open(
      `<small>ANAPA WORLD</small><h2>О проекте</h2><p>${mapped ? 'Линии берега и улиц взяты из OpenStreetMap. Высоты и внешний вид домов приблизительны.' : 'Художественная реконструкция Высокого берега у Анапского маяка.'} Смена планировки вернёт исходный ракурс.</p><p>${mode === 'free' ? 'WASD или джойстик перемещают камеру по горизонтали. E — вверх, Q — вниз. Shift ускоряет полёт. Мышь, палец или стрелки меняют направление взгляда. Колесо и щипок меняют угол обзора. Высота указана над морем. Кнопка × меняет скорость. Через «Ориентиры» можно сразу перейти к другой точке. Для прогулки нажмите «Пешком» или G и выберите свободное место на подсвеченной поверхности. При переходе велосипед вернётся к маяку. F или Esc возвращают к исходному виду без перехода.' : mode === 'mini' ? 'Вращайте вид одним пальцем или мышью. Для перемещения используйте два пальца или правую кнопку. Для масштаба — щипок или колесо. Кнопка с самолётиком или F включает свободный полёт.' : 'Идите с помощью WASD или джойстика. Для обзора ведите пальцем или тяните мышью. Кнопка с силуэтом или V меняет вид. Колесо меняет расстояние до персонажа. Для бега удерживайте Shift или тяните джойстик за край. E — сесть на велосипед или сойти. На велосипеде W — разгон, A и D — поворот, S или пробел — тормоз, B — звонок. На телефоне потяните джойстик вниз для торможения. M — мини-карта. F — свободный полёт. Esc — назад.'}</p><label class="layout">Планировка<select id="layout"><option value="art">По концепту</option><option value="geo">По карте</option></select></label><label>Графика<select id="quality"><option value="0">Экономичная</option><option value="1">Стандартная</option><option value="2">Высокая</option></select></label>${mode === 'mini' ? '<button id="home">Исходный ракурс</button>' : ''}<footer>Создано Аланом Кодзаевым · Anapa AI Lab</footer>`,
    )
    el('layout').value = mapped ? 'geo' : 'art'
    el('layout').onchange = (e) => {
      const url = new URL(location.href)
      url.searchParams.delete('map')
      url.searchParams.delete('visit')
      url.searchParams.delete('tour')
      url.searchParams.delete('archive')
      url.searchParams.set('layout', e.target.value)
      url.searchParams.set('view', mode === 'free' ? 'fly' : mode === 'mini' ? 'miniature' : 'promenade')
      sky.write(url)
      location.assign(url)
    }
    el('quality').value = quality.get()
    el('quality').onchange = (e) => quality.set(+e.target.value)
    if (el('home'))
      el('home').onclick = () => {
        act.home()
        dlg.close()
      }
  }
  return {
    stick: el('stick'),
    refresh: weather.refresh,
    room(room) {
      hud.dataset.room = room
      el('back').innerHTML = icon('back') + (room ? 'Выйти из кафе' : 'К миниатюре')
    },
    busy: () =>
      dlg.open || weather.open() || el('guide')?.open || el('archive')?.open || el('puzzle')?.open,
    info,
    showArchive,
    story: (index, back) => story(index, open, dlg, back, act.enter, showArchive),
    person(third) {
      const btn = el('person')
      btn.innerHTML = icon(third ? 'eye' : 'person')
      btn.ariaLabel = third ? 'Вид от первого лица' : 'Вид от третьего лица'
      btn.title = btn.ariaLabel + ' (V)'
      btn.classList.toggle('third', third)
    },
    near(label, seated, bike, ringUntil, alertUntil) {
      const now = performance.now(),
        show = bike.riding || label === 'Сесть на велосипед'
      hud.classList.toggle('cycling', bike.riding)
      el('ridePanel').hidden = !show
      el('meter').hidden = !bike.riding
      el('bell').classList.toggle('ringing', now < ringUntil)
      if (bike.riding) {
        const speed = String(Math.round(3.6 * bike.speed)),
          trip = Math.floor(bike.meters) + ' м'
        if (el('speed').textContent !== speed) el('speed').textContent = speed
        if (el('trip').textContent !== trip) el('trip').textContent = trip
      }
      const tip = el('rideTip')
      const msg =
        now < alertUntil
          ? 'Рядом тесно. Попробуйте ещё раз'
          : bike.riding
            ? bike.reason ||
              (bike.meters < 1
                ? matchMedia('(pointer:coarse)').matches
                  ? 'Вперёд — разгон · Назад — тормоз'
                  : 'W — ехать · A/D — руль · S — тормоз'
                : '')
            : ''
      tip.hidden = !msg
      if (tip.textContent !== msg) tip.textContent = msg
      el('fly').hidden = seated
      el('person').hidden = seated
      const btn = el('info')
      btn.hidden = !label
      if (label && label !== btn.dataset.action) {
        btn.dataset.action = label
        btn.innerHTML = label + ' <kbd>E</kbd>'
      }
      el('stick').hidden = seated
    },
    miss() {
      missUntil = performance.now() + 1600
    },
    telemetry(state) {
      const height = Math.round(state.altitude) + ' м'
      if (el('flyHeight').textContent !== height) el('flyHeight').textContent = height
      const msg =
        el('land').getAttribute('aria-pressed') === 'true'
          ? performance.now() < missUntil
            ? 'Здесь пройти нельзя. Выберите другое место'
            : 'Нажмите на свободное место в бирюзовой зоне'
          : state.limit ||
            (performance.now() < helpUntil
              ? matchMedia('(pointer:coarse)').matches
                ? 'Джойстик — полёт · Жест — обзор'
                : 'WASD — полёт · E / Q — высота · Shift — быстрее'
              : '')
      if (el('flyHint').textContent !== msg) el('flyHint').textContent = msg
    },
    actions(a) {
      act = a
      el('fly').onclick = () => a.fly()
      el('land').onclick = a.land
      el('flySpot').onchange = (e) => {
        const id = e.target.value
        e.target.selectedIndex = 0
        e.target.blur()
        a.fly(id)
      }
      const speeds = [1, 3, 0.35]
      let gear = 0
      el('flySpeed').onclick = (e) => {
        gear = (gear + 1) % speeds.length
        a.rate(speeds[gear])
        e.currentTarget.textContent = String(speeds[gear]).replace('.', ',') + '×'
      }
      for (const [id, direction] of [
        ['ascend', 1],
        ['descend', -1],
      ]) {
        const button = el(id)
        button.onpointerdown = (e) => {
          button.setPointerCapture(e.pointerId)
          a.altitude(direction)
        }
        button.onlostpointercapture = () => a.altitude(0)
        button.onclick = (e) => {
          if (!e.detail) {
            a.altitude(direction)
            a.altitude(0)
          }
        }
      }
      el('walk').onclick = a.go
      el('pick').onclick = a.pick
      el('person').onclick = a.changeView
      el('bell').onclick = a.bell
      el('toBike').onclick = a.toBike
      el('back').onclick = a.exit
      el('info').onclick = a.act
    },
    show(v, back) {
      if (weather.open()) weather.hide()
      if (v === 'free') helpUntil = performance.now() + 5700
      el('back').innerHTML = icon('back') + (back || 'К миниатюре')
      el('stick').hidden = false
      el('fly').hidden = false
      mode = v
      hud.classList.remove('cycling')
      hud.dataset.mode = v
      el('ridePanel').hidden = el('rideTip').hidden = true
      el('info').hidden = true
    },
    pick(yes) {
      missUntil = 0
      el('land').setAttribute('aria-pressed', String(yes))
      el('land').querySelector('span').textContent = yes ? 'Отмена' : 'Пешком'
      el('pick').innerHTML = yes ? icon('close') + 'Отменить выбор' : icon('pin') + 'Выбрать точку'
      el('walk').hidden = yes
    },
  }
}
