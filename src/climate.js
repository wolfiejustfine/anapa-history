import { T, col, V, tau } from './kit.js'
import { clamp, mix } from './site.js'
import { mapped } from './geography.js'

export const skies = {
  clear: ['Ясно', 0, 0, 0],
  cloud: ['Облачно', 0.85, 0, 0.08],
  rain: ['Дождь', 1, 1, 0.28],
  haze: ['Туман', 0.53, 0, 1],
  auto: ['Переменная погода'],
}
const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}
const loop = (x, n) => ((x % n) + n) % n
export const stamp = (h) =>
  [Math.floor(h) % 24, Math.floor(h * 60 + 1e-6) % 60].map((n) => String(n).padStart(2, '0')).join(':')
const localClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Moscow',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
function anapa() {
  const [h, m, s] = localClock.format(new Date()).split(':').map(Number)
  return h + m / 60 + s / 3600
}
// A stylised summer day. The 18:00 key keeps the approved warm lighting.
const keys = [
  // time, sun, power, sky fill, ground bounce, fill power, fog, zenith, sky, horizon, cloud, offshore
  [0, 0xaccaff, 0.48, 0x889dff, 0xa37eab, 0.55, 0x273b62, 0x07102e, 0x172b5a, 0x605582, 0x535481, 0x061831],
  [4, 0xadcaff, 0.38, 0x8fa9ff, 0xbb7cad, 0.6, 0x404671, 0x111741, 0x33396d, 0xc67384, 0x785f88, 0x0d2141],
  [5, 0xff884e, 0.48, 0xa2b4ff, 0xffa287, 1.08, 0xeb98a5, 0x292a6f, 0x9567a0, 0xffb584, 0xffb298, 0x413970],
  [
    6.25, 0xffad74, 2.96, 0xaac7ff, 0xffb697, 1.59, 0xffcabd, 0x3e68c1, 0x90acec, 0xffd49d, 0xffe6d3,
    0x285590,
  ],
  [8, 0xffe2b9, 4.2, 0xb6d5ff, 0xffd7bd, 1.94, 0xf8e4d4, 0x287adc, 0x82c4ff, 0xffebce, 0xfff9f0, 0x095590],
  [
    12.5, 0xfff5e1, 3.54, 0xb3d6ff, 0xffe9cf, 1.88, 0xc5e6fc, 0x1464c9, 0x62baff, 0xe4f7ff, 0xffffff,
    0x07549b,
  ],
  [
    16, 0xffedc9, 3.88, 0xb3d3ff, 0xffdabd, 1.98, 0xece9e5, 0x1e71df, 0x72bcff, 0xffe6ce, 0xfffaf5,
    0x084f95,
  ],
  [18, 0xffd593, 4.95, 0xb1cdff, 0xffc1a1, 2.08, 0xffe2d0, 0x206bdb, 0x72b5ff, 0xffdfca, 0xffebe0, 0x094282],
  [
    19.25, 0xffae65, 3.8, 0xacb9ff, 0xffac83, 1.53, 0xffb389, 0x414ba3, 0xc685a4, 0xffb148, 0xffb36e,
    0x334278,
  ],
  [
    19.85, 0xff7959, 1.77, 0x9ea5ff, 0xff897f, 1.27, 0xd5849c, 0x272d74, 0x915088, 0xff8560, 0xfb8776,
    0x372d67,
  ],
  [
    20.4, 0xff9a81, 0.36, 0x8ba9ff, 0xd1809f, 0.92, 0x79608a, 0x101954, 0x41497f, 0xf68880, 0xa36388,
    0x142859,
  ],
  [
    21.3, 0xafcdff, 0.43, 0x889fff, 0xa37eab, 0.61, 0x31416d, 0x081334, 0x1f3264, 0x835e84, 0x5d5284,
    0x081d3b,
  ],
]
keys.push([24, ...keys[0].slice(1)])
const colors = ['direct', 'skyFill', 'ground', 'mist', 'zenith', 'middle', 'horizon', 'cloudTone', 'deep']
const u = Object.fromEntries(colors.map((k) => [k, { value: col(0) }]))
export const air = Object.assign(u, {
  solar: { value: V() },
  lunar: { value: V() },
  night: { value: 0 },
  lamps: { value: 0 },
  rain: { value: 0 },
  overcast: { value: 0 },
  haze: { value: 0 },
  density: { value: 0 },
  sunset: { value: 0 },
  gust: { value: 1 },
})
const weatherLine = ['clear', 'cloud', 'rain', 'cloud', 'haze']
function forecast(weather, sec) {
  if (weather !== 'auto') return skies[weather].slice(1)
  const p = loop(sec, weatherLine.length * 20) / 20,
    i = Math.floor(p)
  const a = skies[weatherLine[i]],
    b = skies[weatherLine[(i + 1) % weatherLine.length]]
  return a.slice(1).map((v, j) => mix(v, b[j + 1], smooth(0.48, 1, p - i)))
}
export function climate(params, scene, sun, fill) {
  const t = params.get('time') || '18:00'
  const [hour, m] = t.split(':').map(Number)
  const state = {
    hour: /^([01]?\d|2[0-3])(:[0-5]\d)?$/.test(t) ? hour + (m || 0) / 60 : 18,
    mode: ['cycle', 'local'].includes(params.get('clock')) ? params.get('clock') : 'manual',
    weather: Object.hasOwn(skies, params.get('weather')) ? params.get('weather') : 'clear',
    phase: clamp(Number(params.get('phase')) || 0, 0, 100),
  }
  const tmp = col(0),
    temp = col(0),
    base = mapped ? 0.00152 : 0.00265
  const current = forecast(state.weather, state.phase)
  const color = (key, tone, amount) => u[key].value.lerp(temp.set(tone), amount)
  function frame(dt) {
    if (state.mode === 'local') state.hour = anapa()
    else if (state.mode === 'cycle') state.hour = loop(state.hour + dt * 0.2, 24)
    const h = state.hour
    if (state.weather === 'auto') state.phase = loop(state.phase + dt, 100)
    const target = forecast(state.weather, state.phase)
    for (let i = 0; i < 3; i++) current[i] = mix(current[i], target[i], 1 - Math.exp(-dt * 2.35))
    const [cloud, rain, mist] = current
    const i = keys.findIndex((k) => h < k[0]),
      a = keys[i - 1],
      b = keys[i],
      f = smooth(a[0], b[0], h)
    for (const [j, key] of colors.entries()) {
      const k = [1, 3, 4, 6, 7, 8, 9, 10, 11][j]
      u[key].value.set(a[k]).lerp(tmp.set(b[k]), f)
    }
    const night = 1 - smooth(4.1, 5.9, h) + smooth(19.45, 21.5, h)
    const dusk = 1 - smooth(4.8, 5.9, h) + smooth(19.05, 20.18, h)
    const sunset =
      smooth(17.99, 19.65, h) * (1 - smooth(19.75, 21, h)) + smooth(4.1, 5.3, h) * (1 - smooth(5.3, 7.8, h))
    u.rain.value = rain
    u.haze.value = mist
    u.overcast.value = cloud
    u.gust.value = 1 + 0.64 * cloud + 1.23 * rain
    u.night.value = night
    u.lamps.value = dusk
    u.sunset.value = sunset
    const tilt = Math.cos(((h - 12.5) * tau) / 30) * 0.821
    const az = (h - 12.5) * 0.255 + 0.4764 + 0.42 * smooth(18, 19.65, h)
    const elev = tilt
    u.solar.value.set(-Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev))
    // Keep the moon visible over the sea around midnight.
    const ma = loop(h + 12, 24) - 12
    u.lunar.value.set(-0.47 - 0.102 * ma, 0.41 - 0.008 * ma * ma, -0.9).normalize()
    const fogTint = tmp.set(0xa6c0d0).lerp(temp.set(0x30486a), night)
    const grey = Math.max(cloud * 0.84, mist)
    u.mist.value.lerp(fogTint, grey)
    color('skyFill', 0xbad1df, grey * (1 - night) * 0.72)
    color('ground', 0xbcb9c9, grey * (1 - night) * 0.69)
    color('direct', 0xd1e4ff, grey)
    color('deep', 0x2d5063, grey * (1 - night) * 0.91)
    sun.position.copy(u.solar.value).lerp(u.lunar.value, smooth(0.05, 0.96, night))
    sun.position.y = Math.max(0.083, sun.position.y)
    sun.position.setLength(Math.hypot(44, 16, 14))
    sun.color.copy(u.direct.value)
    sun.intensity = mix(a[2], b[2], f) * (1 - 0.9 * grey) * (1 - 0.62 * rain)
    fill.color.copy(u.skyFill.value)
    fill.groundColor.copy(u.ground.value)
    fill.intensity = mix(a[5], b[5], f) * (1 + 0.22 * grey - 0.26 * rain)
    scene.fog.color.copy(u.mist.value)
    const lift = smooth(3, 31, state.height || 0)
    scene.fog.density = u.density.value =
      base + (0.0027 * cloud + 0.0041 * rain + mist * 0.022) * mix(1, mapped ? 0.198 : 0.316, lift)
  }
  function write(url) {
    url.searchParams.set('time', stamp(state.hour))
    url.searchParams.set('weather', state.weather)
    url.searchParams.set('clock', state.mode)
    if (state.weather === 'auto') url.searchParams.set('phase', state.phase.toFixed(2))
    else url.searchParams.delete('phase')
  }
  frame(0)
  return { state, write, frame }
}
