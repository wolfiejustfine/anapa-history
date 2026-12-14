import { air } from './climate.js'
import { shore, site, clamp } from './site.js'
import { V } from './kit.js'

export function sound() {
  let ctx,
    master,
    ambient,
    effects,
    rain,
    buf,
    inside = false,
    step = 0,
    ownSpeed = 0,
    next = 6,
    enabled = true,
    boat,
    street,
    bicycle,
    sea,
    bird
  const right = V(1, 0, 0),
    eye = V(),
    delta = V()
  const db = (x) => 10 ** (x / 20)
  const bus = (target, level) => {
    const node = ctx.createGain()
    node.gain.value = db(level)
    node.connect(target)
    return node
  }
  const set = (param, v, t = 0.065) => param.setTargetAtTime(v, ctx.currentTime, t)
  // Camera-relative stereo with softened centre for a source directly underneath.
  const pan = (p) => {
    delta.subVectors(p, eye)
    return clamp(delta.dot(right) / Math.max(1, delta.length()), -1, 1)
  }
  function noise(freq, target, loop = true) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = ctx.createGain(),
      stereo = ctx.createStereoPanner()
    src.buffer = buf
    src.loop = loop
    filter.type = 'lowpass'
    filter.frequency.value = freq
    amp.gain.value = 0
    src.connect(filter).connect(amp).connect(stereo).connect(target)
    src.start(0, Math.random() * 4)
    if (!loop) {
      amp.gain.value = 0.28 + Math.random() * 0.06
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.135)
      src.stop(ctx.currentTime + 0.15)
    }
    return { gain: amp.gain, pan: stereo.pan }
  }
  function init() {
    if (
      !window.AudioContext ||
      (!navigator.userActivation?.isActive && navigator.userActivation !== undefined)
    )
      return
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume()
      return
    }
    ctx = new AudioContext()
    master = bus(ctx.destination, 0)
    ambient = bus(master, inside ? -11 : -2)
    effects = bus(master, -1)
    if (!enabled) master.gain.value = 0
    buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
    let samples = buf.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    sea = [noise(1160, ambient), noise(1670, ambient)]
    rain = noise(7100, ambient)
    street = noise(310, ambient)
    boat = noise(470, ambient)
    bicycle = noise(2800, ambient)
    noise(225, ambient).gain.value = 0.071
    ctx.resume()
  }
  for (let name of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(name, init)
  document.addEventListener('visibilitychange', () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume()
  })
  function tone(point, hz, vol, off, duration, call = false) {
    const t = ctx.currentTime + off,
      a = ctx.createGain(),
      o = ctx.createOscillator(),
      sp = ctx.createStereoPanner()
    sp.pan.value = pan(point)
    o.frequency.setValueAtTime(hz, t)
    if (call) {
      o.frequency.exponentialRampToValueAtTime(hz * 1.67, t + 0.08)
      o.frequency.exponentialRampToValueAtTime(hz * 0.89, t + duration)
    }
    a.gain.value = 0
    a.gain.setValueAtTime(0, t)
    a.gain.linearRampToValueAtTime(vol, t + (call ? 0.08 : 0.004))
    a.gain.exponentialRampToValueAtTime(0.00001, t + duration)
    o.connect(a).connect(sp).connect(effects)
    o.start(t)
    o.stop(t + duration + 0.01)
  }
  let mix = 0
  const point = V()
  function track(node, p, volume, ref) {
    if (!p) {
      set(node.gain, 0)
      return
    }
    set(node.pan, pan(p))
    set(node.gain, volume / (1 + (eye.distanceTo(p) / ref) ** 2))
  }
  const closest = (list) =>
    list.reduce((a, b) => (!a || eye.distanceToSquared(b) < eye.distanceToSquared(a) ? b : a), null)
  let cars = [],
    gulls = [],
    riders = [],
    motor
  return {
    room(on) {
      inside = on
      if (ctx) set(ambient.gain, db(inside ? -11 : -2), 0.12)
    },
    status: () => [ctx?.state, enabled, master?.gain.value],
    sources(c, g, r, m) {
      cars = c
      gulls = g
      riders = r
      motor = m
    },
    channels: () => (ctx ? [...sea, street, boat, bicycle].map((n) => [n.pan.value, n.gain.value]) : []),
    toggle() {
      init()
      enabled = !enabled
      if (ctx) set(master.gain, enabled ? 1 : 0, 0.04)
      return enabled
    },
    bell(pos) {
      if (!ctx || !enabled) return
      const v = 0.074 / (1 + 0.08 * pos.distanceTo(eye))
      for (const [hz, vol] of [
        [1158, 1],
        [2240, 0.42],
        [3123, 0.22],
      ]) {
        tone(pos, hz, v * vol, 0, 0.91)
        tone(pos, hz * 1.026, v * vol * 0.78, 0.16, 1.08)
      }
    },
    spatial(camera) {
      if (!ctx || !enabled) return
      eye.copy(camera.position)
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      const t = ctx.currentTime
      sea.forEach((n, i) => {
        const z = eye.z + (i ? 11 : -11)
        point.set(shore(z), site.sea, z)
        track(
          n,
          point,
          (0.077 + 0.135 * mix) *
            (0.71 + 0.24 * Math.sin(t * 1.17 + i * 1.6) + 0.13 * Math.sin(t * 2.15 + i)),
          31,
        )
      })
      track(street, closest(cars), 0.18, 19)
      track(boat, motor, 0.22, 29)
      const r = closest(riders.map((r) => r.position))
      if (ownSpeed > 0.1) track(bicycle, eye, (0.045 * ownSpeed) / 5, 3.8)
      else track(bicycle, r, (0.065 * (riders.find((a) => a.position === r)?.speed || 0)) / 2.55, 3.8)
      bird = closest(gulls)
      if (bird && t > next && air.night.value < 0.38 && air.rain.value < 0.36) {
        next = t + 13 + Math.random() * 17
        const vol = 0.019 / (1 + eye.distanceTo(bird) * 0.065)
        for (const off of [0, 0.38]) tone(bird, 810 + Math.random() * 75, vol, off, 0.33, true)
      }
    },
    update(k, dist, speed = 0) {
      ownSpeed = speed
      mix = k
      if (!ctx) return
      set(rain.gain, air.rain.value * (0.067 + 0.04 * k), 0.18)
      step += dist
      if (step > 0.71) {
        step %= 0.71
        noise(590 + Math.random() * 190, effects, false)
      }
    },
  }
}
