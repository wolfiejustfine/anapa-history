// Pure clock/weather checks on temporary lights. Shares the uniform values until the next display frame.
import { T } from '../src/kit.js'
import { climate, air, stamp } from '../src/climate.js'
export function checkSky() {
  const scene = { fog: new T.FogExp2() },
    sun = new T.DirectionalLight(),
    fill = new T.HemisphereLight()
  const build = (q) => climate(new URLSearchParams(q), scene, sun, fill)
  const failures = []
  let samples = 0
  const verify = (ok, msg) => {
    if (!ok) failures.push(msg)
  }
  for (const weather of ['clear', 'cloud', 'rain', 'haze', 'auto']) {
    const sim = build('clock=cycle&time=00:00&weather=' + weather)
    let min = 1,
      max = 0
    for (let i = 0; i < 1440; i++) {
      const h = sim.state.hour
      const values = [
        h,
        scene.fog.density,
        sun.intensity,
        fill.intensity,
        ...sun.position.toArray(),
        ...Object.values(air).flatMap(({ value: v }) => (v.toArray ? v.toArray() : [v])),
      ]
      verify(values.every(Number.isFinite), [weather, i, 'finite'])
      verify(Math.abs(h - i / 60) < 1e-6, [weather, i, 'time'])
      if (h >= 6 && h <= 19) verify(air.lamps.value === 0, [weather, i, 'day'])
      if (h <= 4 || h >= 21) verify(air.lamps.value === 1, [weather, i, 'night'])
      min = Math.min(min, air.rain.value)
      max = Math.max(max, air.rain.value)
      sim.frame(1 / 12)
      samples++
    }
    verify(Math.min(sim.state.hour, 24 - sim.state.hour) < 1e-6, weather + ' wrap')
    if (weather === 'auto') verify(min < 0.01 && max > 0.99, 'rain transition')
    else verify(min === max && max === (weather === 'rain' ? 1 : 0), weather + ' rain')
  }
  const sim = build('time=19:40&weather=auto&phase=38')
  const url = new URL('https://example.invalid/')
  sim.write(url)
  const copy = build(url.search)
  verify(
    stamp(copy.state.hour) === '19:40' && copy.state.weather === 'auto' && copy.state.phase === 38,
    'restore',
  )
  const bad = build('time=23.9:59&weather=broken&clock=no')
  verify(bad.state.hour === 18 && bad.state.mode === 'manual' && bad.state.weather === 'clear', 'fallback')
  return { samples, pass: !failures.length, failures: failures.slice(0, 5) }
}
