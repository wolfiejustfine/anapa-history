import { stamp, skies } from './climate.js'
const paths = {
  clear:
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z M17 3v6m-3-3h6',
  cloud: 'M6 18a4.5 4.5 0 1 1 .35-9A6.2 6.2 0 0 1 18 10a4 4 0 1 1 0 8Z',
  rain: 'M5 14a4 4 0 1 1 1-8 6.2 6.2 0 0 1 12 1 3.5 3.5 0 1 1 0 7 M9 13l-2 5m7-5-3 8m7-4-1 3',
  haze: 'M3 9h12m3 0h3M3 13h3m3 0h12M4 17h13M8 5h11',
  auto: 'M21 5v5h-5m-13 9v-5h5M4 9a8.6 8.6 0 0 1 16-1l1 2M3 14l1 2a8.6 8.6 0 0 0 16-1',
  close: 'M6 6l12 12M6 18 18 6',
}
const icon = (k) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const hours = [
  ['Рассвет', 330],
  ['День', 765],
  ['Вечер', 1080],
  ['Закат', 1180],
  ['Ночь', 1380],
]
const modes = [
  ['Вручную', 'manual'],
  ['Сутки за 2 мин', 'cycle'],
  ['Часы Анапы', 'local'],
]
const groups = (list, key) =>
  list.map(([text, value]) => `<button data-${key}="${value}">${text}</button>`).join('')
export function skyPanel(hud, sky, clear) {
  const s = sky.state
  const tools = hud.querySelector('.tools')
  tools.insertAdjacentHTML(
    'afterbegin',
    `<button id="sky" aria-controls="conditions" aria-expanded="false" title="Время и погода" aria-label="Время и погода"></button>`,
  )
  hud.insertAdjacentHTML(
    'beforeend',
    `<section id="conditions" aria-label="Время и погода" hidden>
 <div class="summary"><div><small>ВРЕМЯ И ПОГОДА</small><output for="hours"></output></div><button id="hideSky" aria-label="Закрыть панель">${icon('close')}</button></div>
 <input id="hours" aria-label="Время суток" min="0" max="1439" step="1" type="range">
 <div class="hourMarks">${groups(hours, 'at')}</div>
 <div class="rates">${groups(modes, 'clock')}</div>
 <div class="skies">${Object.entries(skies)
   .map(
     ([v, [text]]) =>
       `<button data-sky="${v}" title="${text}">${icon(v)}${v === 'auto' ? 'Авто' : text}</button>`,
   )
   .join('')}</div>
 <div class="caption"></div></section>`,
  )
  const btn = tools.querySelector('#sky'),
    panel = hud.querySelector('#conditions'),
    slider = panel.querySelector('input')
  const buttons = panel.querySelectorAll('button[data-at],button[data-clock],button[data-sky]')
  function show(open) {
    clear()
    panel.hidden = !open
    hud.classList.toggle('editing', open)
    btn.setAttribute('aria-expanded', String(open))
    if (open) slider.focus({ preventScroll: true })
  }
  btn.onclick = () => show(panel.hidden)
  panel.querySelector('#hideSky').onclick = () => {
    show(false)
    btn.focus()
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) {
        show(false)
        if (e.target.tagName === 'CANVAS') e.stopPropagation()
      }
    },
    true,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (panel.hidden) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        show(false)
        btn.focus()
      }
    },
    true,
  )
  panel.onfocusout = (e) => {
    if (e.relatedTarget && !panel.contains(e.relatedTarget) && e.relatedTarget !== btn) show(false)
  }
  function setTime(minute) {
    s.mode = 'manual'
    s.hour = minute / 60
    refresh()
  }
  slider.oninput = () => setTime(+slider.value)
  for (const button of buttons)
    button.onclick = () => {
      const { clock, sky: weather, at } = button.dataset
      if (at) setTime(Number(at))
      if (clock) s.mode = clock
      if (weather && s.weather !== weather) {
        s.weather = weather
        s.phase = 0
      }
      refresh()
    }
  let previous = ''
  function refresh() {
    const when = stamp(s.hour),
      key = when + s.weather + s.mode
    if (previous === key) return
    previous = key
    const face = s.weather === 'clear' && (s.hour < 5.4 || s.hour >= 20.2) ? 'moon' : s.weather
    btn.innerHTML = icon(face) + '<span>' + when + '</span>'
    btn.title = 'Время и погода · ' + when + ' · ' + skies[s.weather][0]
    panel.querySelector('output').textContent = when
    slider.value = Math.floor(s.hour * 60 + 1e-6)
    slider.setAttribute('aria-valuetext', when)
    for (const b of buttons) {
      const d = b.dataset
      b.setAttribute(
        'aria-pressed',
        String(d.clock === s.mode || d.sky === s.weather || (d.at === slider.value && s.mode === 'manual')),
      )
    }
    panel.querySelector('.caption').textContent =
      s.weather === 'auto'
        ? 'Погода плавно меняется каждые 20 секунд.'
        : s.mode === 'local'
          ? 'Местное время Анапы, летнее освещение.'
          : s.mode === 'cycle'
            ? 'Чтобы остановить время, нажмите «Вручную».'
            : 'Передвиньте ползунок или выберите время суток.'
  }
  refresh()
  return { refresh, hide: () => show(false), open: () => !panel.hidden }
}
