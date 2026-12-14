import {
  paths as historyPaths,
  points as oldTown,
  portal,
  ruins,
  arch,
  gateFront,
  digOrbit,
  fortOrbit,
  isFort,
  historicZone,
  nextStep,
  ground,
} from './antique-path.js'
import { centralStrip } from './central.js'
import {
  trail,
  along,
  centerOrbit,
  beachOrbit,
  beachView,
  riverView,
  sailsView,
  hotelView,
  hotelOrbit,
  isCentral,
} from './central-path.js'
import { boardwalk } from './port-land.js'
import { nearest } from './district.js'
import {
  portOrbit,
  bayOrbit,
  gate as harborGate,
  bay,
  route as harborRoute,
  heading,
  grade,
  inPort,
  atDistance,
} from './port-path.js'
import { roomPose, walkRoom, local, roomClear } from './cafe.js'
import { pointOfInterest, stops } from './stories.js'
import { T, V, strip, pi } from './kit.js'
import { southLimit, site, level, axis, garden, rail, mix, clamp } from './site.js'
import { mapped } from './geography.js'
import { places, sand, pavement, forecourt, decks, beachSide } from './explore.js'
import { floor } from './district.js'
import { quayY } from './port-path.js'
import { plan, audit, lift, blocked, boomLimit } from './flight.js'
import {
  highView,
  highOrbit,
  highRoute,
  northWalk,
  northLimit,
  resortView,
  gateView,
  museumView,
  sidewalk,
  alley,
  front,
  world,
} from './district.js'
import { Ride, approach } from './ride.js'
import { aheadOnWalk } from './outings.js'
import { cycleModel } from './cycle-model.js'
import { FreeFlight, viewpoint } from './free-flight.js'
import { followCamera } from './follow-camera.js'
import { Walker, resolve, walkable } from './walk.js'
export function navigation(camera, scene, canvas, ui, audio, traffic) {
  const mobileFactor = () => clamp((1.38 - camera.aspect) / 0.92, 0, 1)
  let following = false,
    autoPath = harborRoute
  const bike = (traffic.bike = new Ride()),
    drawBike = cycleModel(scene)
  drawBike(bike)
  const free = new FreeFlight()
  let returnMode
  const rig = followCamera(scene, traffic)
  let third = new URLSearchParams(location.search).get('person') === '3'
  function changeView() {
    if (mode !== 'walk' || room || seating || ui.busy()) return
    third = !third
    ui.person(third)
  }
  ui.person(third)
  const pilot = new Walker()
  const m = site.miniature,
    player = new Walker(),
    start = () => ({
      ...site.promenade,
      y: site.eye,
      z: site.promenade.z + 2 * mobileFactor(),
      yaw: site.promenade.yaw - (mapped ? 0.082 : 0.169) * mobileFactor(),
    })
  const view = new URLSearchParams(location.search).get('view')
  const gatePose = {
    ...harborGate,
    yaw: harborGate.yaw - 0.284 * mobileFactor(),
    fov: 66 + 4 * mobileFactor(),
  }
  const locations = new Map([
    ...Object.entries(places),
    ['museum', museumView],
    ['sanatorium', resortView],
    ['gate', gateView],
    ['high', highView],
    ['port', gatePose],
    ['scarlet', { ...sailsView, fov: 64 + mobileFactor() * 10 }],
    ['beach', beachView],
    ['river', riverView],
    ['entrance', portal],
    ['ruins', ruins],
    ['gates', arch],
    ['front', gateFront],
    ['bay', bay],
  ])
  const selected = view === 'bike' || view === 'ride' ? approach() : mapped && locations.get(view)
  let p = selected ? { ...selected } : start(),
    mode = selected || view === 'promenade' ? 'walk' : 'mini',
    flight,
    selecting = false,
    orbit
  let room = '',
    outside
  function enter(next) {
    if (!mapped || flight || mode === 'free') return
    if (!bike.docked) {
      bike.home()
      drawBike(bike)
    }
    clear()
    select(false)
    if (!room && next) {
      outside = { p: { ...p }, mode }
      if (seating) {
        outside.p = { ...seating.from }
        seating = null
      }
    }
    if (next) {
      p = roomPose(next)
      mode = 'walk'
    } else if (outside) {
      p = outside.p
      mode = outside.mode
      outside = null
    }
    rig.reset()
    room = next
    ui.show(mode)
    ui.room(room)
    audio.room(room === 'hall')
    canvas.animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 380 })
  }
  let seating,
    ringUntil = 0
  const chair = { x: site.bench[0] - 0.12, z: site.bench[1] + 0.45 }
  const distance = ([x, z]) => Math.hypot(p.x - x, p.z - z)
  let alertUntil = 0
  function mount() {
    clear()
    const ok = bike.riding ? bike.leave(p, traffic) : bike.board(p, traffic)
    if (!ok) {
      alertUntil = performance.now() + 1450
      return
    }
    alertUntil = 0
    rig.reset()
    drawBike(bike, third)
    canvas.animate([{ opacity: 0.18 }, { opacity: 1 }], { duration: 280 })
  }
  function bell() {
    if (
      mode !== 'walk' ||
      ui.busy() ||
      (!bike.riding && action() !== 'Сесть на велосипед') ||
      performance.now() < ringUntil
    )
      return
    ringUntil = performance.now() + 550
    audio.bell(V(bike.x, bike.y + 1.08, bike.z))
  }
  function action() {
    if (room) return room === 'hall' ? 'На террасу' : 'В зал'
    if (seating) return 'Встать'
    if (bike.riding) return 'Сойти'
    const d = distance([bike.x, bike.z])
    if (d < (bike.docked ? 3.2 : 1.55) && (!bike.docked || d < distance(site.bench)))
      return 'Сесть на велосипед'
    if (distance(site.bench) < 2.9 && p.x < site.bench[0] - 0.65) return 'Присесть'
    const index = pointOfInterest(p.z, p.x)
    return index >= 0 ? stops[index].label : near() ? 'О маяке' : ''
  }
  function interact() {
    if (mode !== 'walk' || ui.busy()) return
    clear()
    if (room) {
      enter(room === 'hall' ? 'terrace' : 'hall')
      return
    }
    const label = action()
    if (seating) {
      if (seating.to === 1) seating.to = 0
    } else if (label === 'Присесть') {
      const yaw = p.yaw + Math.atan2(Math.sin(pi / 2 - p.yaw), Math.cos(pi / 2 - p.yaw))
      seating = { from: { ...p }, u: 0, to: 1, yaw, pitch: -0.08 }
    } else if (bike.riding || label === 'Сесть на велосипед') mount()
    else if (label === 'О маяке') ui.info()
    else if (pointOfInterest(p.z, p.x) >= 0) ui.story(pointOfInterest(p.z, p.x))
  }
  function sit(dt) {
    const a = seating
    a.u = clamp(a.u + (a.to ? 1 : -1) * dt * 1.35, 0, 1)
    const k = a.u * a.u * (3 - 2 * a.u)
    // Approach from the aisle before crossing the bench edge, clear of the reader.
    p.z = mix(a.from.z, chair.z, Math.min(1, k * 1.8))
    p.x = mix(a.from.x, chair.x, k * k)
    p.y = mix(a.from.y, 1.235, k * k)
    p.yaw = mix(a.from.yaw, a.yaw, k)
    p.pitch = mix(a.from.pitch, a.pitch, k)
    if (!a.to && a.u === 0) {
      seating = null
      clear()
    }
  }
  function home() {
    orbit = { ...m, target: V(...m.target) }
  }
  function coastOverview() {
    orbit = { ...m, ...highOrbit, target: V(...highOrbit.target) }
    select(false)
  }
  home()
  const path = strip(
    scene,
    (z) => [
      rail(z) + 0.58,
      Math.min(
        garden(z) - 0.43,
        Math.abs(z) < 3 ? -Math.sqrt(9 - z * z) : 1e3,
        z > 13.6 && z < 22.6 ? site.cycle[0] - 0.75 : 1e3,
      ),
      level(z) + 0.035,
    ],
    new T.MeshBasicMaterial({ color: 0x48fff0, transparent: true, opacity: 0.46, depthWrite: false }),
    northLimit,
    southLimit,
    0.125,
  )
  const quarter = new T.Group()
  if (mapped) {
    scene.add(quarter)
    boardwalk(quarter, path.material, true)
    centralStrip(quarter, path.material, true)
    const tile = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
    const beach = new T.Mesh(
      new T.ShapeGeometry(new T.Shape(sand.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-pi / 2),
      path.material,
    )
    beach.position.y = quayY + 0.106
    quarter.add(beach)
    for (const [route, w, h = 0] of [...historyPaths, ...decks]) {
      for (let i = 1; i < route.length; i++) {
        const [x, z] = route[i - 1],
          [u, v] = route[i],
          strip = new T.Mesh(tile, path.material)
        strip.position.set((x + u) / 2, (h ? quayY : ground) + h + 0.093, (z + v) / 2)
        strip.scale.set(Math.hypot(u - x, v - z) + 0.22, 1, w * 1.91)
        strip.rotation.y = Math.atan2(z - v, u - x)
        quarter.add(strip)
      }
    }
    for (const trail of [
      northWalk,
      forecourt,
      pavement,
      sidewalk,
      alley,
      [world(-15, 11.9), world(13.45, 11.9)],
      [world(0, 11.9), world(0, 5)],
    ]) {
      for (let i = 1; i < trail.length; i++) {
        const [x, z] = trail[i - 1],
          [u, v] = trail[i]
        const strip = new T.Mesh(tile, path.material)
        strip.position.set((x + u) / 2, 0.035, (z + v) / 2)
        strip.scale.set(
          Math.hypot(u - x, v - z),
          1,
          trail === pavement ? 1.12 : trail === forecourt ? 1.54 : 2.1,
        )
        strip.rotation.y = Math.atan2(z - v, u - x)
        quarter.add(strip)
      }
    }
  }
  function select(v) {
    quarter.visible = v
    selecting = v
    path.visible = v
    ui.pick(v)
    canvas.style.cursor = v ? 'crosshair' : 'grab'
  }
  select(false)
  function harborOverview(m) {
    orbit = { ...m, target: V(...m.target) }
    select(false)
  }
  if (mapped && ['harbor', 'port'].includes(view)) harborOverview(portOrbit)
  if (mapped && ['cove', 'bay'].includes(view)) harborOverview(bayOrbit)
  if (mapped && ['gorgippia', 'entrance', 'ruins'].includes(view)) harborOverview(digOrbit)
  if (mapped && ['fort', 'gates', 'front'].includes(view)) harborOverview(fortOrbit)
  if (mapped && view === 'hotels') harborOverview(hotelOrbit)
  if (mapped && ['central', 'scarlet'].includes(view)) harborOverview(centerOrbit)
  if (mapped && (view === 'street' || view === 'krepost'))
    harborOverview({ ...m, target: [76, 0, 9], distance: 108 })
  if (mapped && ['sand', 'beach', 'shore', 'pier'].includes(view)) harborOverview(beachOrbit)
  if (mapped && (view === 'river' || view === 'bridge'))
    harborOverview({ ...beachOrbit, target: [2405, -19, -646], distance: 125 })
  if (mapped && view === 'cliffs') coastOverview()
  function overview() {
    const angle = orbit.angle + (mapped ? 0.032 : 0.299) * mobileFactor()
    let pos = V()
      .setFromSphericalCoords(orbit.distance, pi / 2 - orbit.elevation, angle)
      .add(orbit.target)
    if (mapped) pos.x += 8.95 * mobileFactor()
    pos.y = Math.max(pos.y, orbit.target.x > 1150 ? -6 : 9 + 11 * clamp((pos.x + 4) / 21, 0, 1))
    pos.y = lift(pos)
    return {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      yaw: angle,
      pitch: -Math.atan2(pos.y - orbit.target.y, orbit.distance * Math.cos(orbit.elevation)),
      fov: mapped ? orbit.fov / (1 + 0.43 * mobileFactor()) : m.fov,
    }
  }
  let sightPitch = 0
  function apply(a) {
    camera.position.set(a.x, a.y, a.z)
    const narrow = clamp((1.38 - camera.aspect) / 0.92, 0, 1)
    const fov =
      a.fov * (1 + narrow * mix(mix(0.48, 0.35, clamp((a.fov - 21) / 34, 0, 1)), 0.13, a.shoulder ?? 0))
    // Shift the lens up for street views, keeping the centre ray on the same point.
    // Ease back to the symmetric projection for steep inclinations and portrait framing.
    sightPitch = a.pitch
    const shift =
      0.115 *
      T.MathUtils.smoothstep(a.pitch, 0, 0.23) *
      (1 - T.MathUtils.smoothstep(a.pitch, 0.23, 0.75)) *
      (1 - narrow)
    camera.rotation.set(a.pitch - shift, a.yaw, 0, 'YXZ')
    const half = (fov * pi) / 360
    camera.fov = (Math.atan(Math.tan(half + shift) - Math.tan(shift)) * 360) / pi
    camera.updateProjectionMatrix()
    if (shift) {
      camera.projectionMatrix.elements[9] = Math.tan(shift) * camera.projectionMatrix.elements[5]
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    }
    camera.updateMatrixWorld()
  }
  function animate(down, next) {
    following = false
    if (flight) return
    select(false)
    player.reset()
    points.clear()
    if (down) p = next || start()
    const high = overview(),
      low = { ...p }
    high.yaw = low.yaw + Math.atan2(Math.sin(high.yaw - low.yaw), Math.cos(high.yaw - low.yaw))
    let curve = plan(high, low)
    if (!curve && down && (low.x > 0 || inPort(low.x, low.z)) && mapped) {
      // A selected point may be under a tree. Stay on this footway.
      for (const dx of [-1, 1, -2.5, 2.5, -4, 4]) {
        const [x, z] = walkable(low.x + dx, low.z)
        const safe = { ...low, x, z, y: level(z) + floor(x, z) + site.eye }
        curve = plan(high, safe)
        if (curve) {
          Object.assign(low, safe)
          p = { ...safe }
          break
        }
      }
      if (!curve) {
        select(true)
        return
      }
    }
    if (!curve && down) {
      // A low branch or a globe can cover a picked point. Keep the same z when possible.
      for (let dz of [0, 0.45, -0.45, 1.2, -1.2]) {
        let [x, z] = resolve(axis(low.z + dz), low.z + dz)
        const safe = { ...low, x, z, y: level(z) + site.eye }
        const alt = plan(high, safe)
        if (alt) {
          curve = alt
          Object.assign(low, safe)
          if (down) p = { ...safe }
          break
        }
      }
    }
    if (!curve) {
      if (down) {
        select(true)
        return
      }
      // Last resort for an enclosed position after a walk. Never fly through the obstacle.
      mode = 'mini'
      rig.reset()
      apply(high)
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480 })
      ui.show(mode)
      audio.update(0, 0)
      return
    }
    flight = { high, low, curve, down, pull: !down && rig.state.blend > 0, t: performance.now() }
    mode = 'flight'
    ui.show(mode)
  }
  function switchFlight(spot) {
    if (flight || room || seating || ui.busy()) return
    clear()
    select(false)
    if (mode === 'free' && !spot) {
      mode = returnMode
      ui.show(mode)
      canvas.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 280 })
      return
    }
    const entering = mode !== 'free'
    if (entering) {
      returnMode = mode
      mode = 'free'
      ui.show(mode, bike.riding ? 'К велосипеду' : returnMode === 'walk' ? 'К прогулке' : 'К миниатюре')
      if (bike.riding) drawBike(bike, true)
    }
    const street = returnMode === 'walk'
    const a = spot
      ? viewpoint(spot)
      : street
        ? {
            x: camera.position.x,
            y: camera.position.y,
            z: camera.position.z,
            yaw: camera.rotation.y,
            pitch: sightPitch,
            fov: 57,
          }
        : overview()
    free.start(a, !spot && street)
    apply(free.pose)
    if (spot && !entering) canvas.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 320 })
  }
  function toggleLanding() {
    if (mode !== 'free' || ui.busy()) return
    clear()
    select(!selecting)
  }
  function land(hit) {
    if (!hit || ui.busy()) return ui.miss()
    const { x: a, z: b } = hit.point
    const [x, z] = walkable(a, b)
    const y = site.eye + level(z) + floor(x, z)
    // Reject hidden targets and moving traffic. Keep the original pose until
    // the destination is accepted so cancel still returns to the bicycle.
    if (
      Math.hypot(x - a, z - b) > 1.24 ||
      (mapped && Math.abs(z - 40) < 2.2 && Math.abs(x - 81.31) < 4.2) ||
      blocked({ x, y, z }) ||
      boomLimit(camera.position, { x, y, z }) < 1
    )
      return ui.miss()
    for (const pool of [traffic.people, traffic.riders, traffic.port || []]) {
      if (
        pool.some((w) =>
          w.travel !== undefined
            ? Math.hypot(w.position.x - x, (w.z - z) * 0.53) < 0.76
            : Math.hypot(w.x - x, w.z - z) < 0.7,
        )
      )
        return ui.miss()
    }
    const yaw = free.pose.yaw
    clear()
    select(false)
    bike.home()
    drawBike(bike)
    rig.reset()
    p = { ...start(), x, y, z, yaw, pitch: 0.012 }
    mode = 'walk'
    apply(p)
    ui.show(mode)
    canvas.animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 350 })
    canvas.dispatchEvent(new Event('explore'))
  }
  function exit() {
    if (mode === 'free') {
      switchFlight()
      return
    }
    if (room) {
      enter('')
      return
    }
    if (seating) {
      seating.to = 0
      seating.exit = true
    } else if (mode === 'walk') {
      if (!bike.docked) {
        if (bike.riding) {
          p.pitch = 0.09
          p.yaw = bike.yaw - pi
          rig.reset()
        }
        bike.home()
        drawBike(bike)
        clear()
      }
      if (isFort(p.x, p.z)) harborOverview(fortOrbit)
      else if (historicZone(p.x, p.z) && nearest(p.x, p.z, historyPaths[1][0]).dist < 2)
        harborOverview(digOrbit)
      else if (inPort(p.x, p.z) && Math.hypot(p.x - orbit.target.x, p.z - orbit.target.z) > 270) {
        harborOverview(
          isCentral(p.x, p.z)
            ? { ...centerOrbit, target: [p.x, grade(p.x) + 1.4, p.z], distance: 96 }
            : p.x > 897
              ? portOrbit
              : { ...bayOrbit, target: [p.x, grade(p.x), p.z] },
        )
      } else if (!inPort(p.x, p.z) && orbit.target.z < -200) home()
      animate(false)
    } else if (selecting) select(false)
  }
  const points = new Map()
  const el = ui.stick
  let stickID
  function stick(e) {
    const r = el.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dz = e.clientY - r.top - r.height / 2,
      sz = Math.max(36, Math.hypot(dx, dz))
    player.stickRun = Math.hypot(dx, dz) > 51
    player.ax = dx / sz
    player.az = dz / sz
    el.firstElementChild.style.transform = 'translate(' + player.ax * 36 + 'px,' + player.az * 36 + 'px)'
  }
  el.onpointerdown = (e) => {
    following = false
    el.setPointerCapture((stickID = e.pointerId))
    stick(e)
  }
  el.onpointermove = (e) => {
    if (e.pointerId === stickID) stick(e)
  }
  function release() {
    stickID = null
    player.stickRun = false
    player.ax = player.az = 0
    el.firstElementChild.style.transform = ''
  }
  el.onlostpointercapture = release
  function clear() {
    free.stop()
    bike.halt()
    following = false
    player.reset()
    points.clear()
    release()
  }
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)
  window.addEventListener('keyup', (e) => player.keys.delete(e.code))
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!e.repeat) switchFlight()
      return
    }
    if (mode === 'free' && !ui.busy() && e.code !== 'Escape') {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.code === 'KeyG') {
          if (!e.repeat) toggleLanding()
          return
        }
        if (e.code.startsWith('Arrow') && e.target.tagName !== 'SELECT') e.preventDefault()
        player.keys.add(e.code)
      }
      return
    }
    if (e.code === 'KeyV' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!e.repeat) changeView()
      return
    }
    following = false
    if (ui.busy()) return
    if (e.code === 'Escape') {
      if (seating) seating.to = 0
      else exit()
      return
    }
    if (mode === 'walk') {
      if (e.code === 'KeyB' && !e.repeat) bell()
      else if (bike.riding && e.code === 'Space') {
        e.preventDefault()
        player.keys.add(e.code)
      } else if (e.code === 'KeyE' && !e.repeat) interact()
      else if (seating && ['KeyA', 'KeyS', 'KeyW', 'KeyD'].includes(e.code)) seating.to = 0
      else player.keys.add(e.code)
    }
  })
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onwheel = (e) => {
    if (mode === 'free') {
      e.preventDefault()
      free.zoom(e.deltaY)
      return
    }
    if (mode === 'walk' && third && !room && !seating) {
      e.preventDefault()
      rig.zoom(e.deltaY)
    }
    if (mode === 'mini') {
      e.preventDefault()
      orbit.distance = clamp(orbit.distance * Math.exp(e.deltaY * 0.001), 25, mapped ? 350 : 145)
    }
  }
  canvas.onpointerdown = (e) => {
    following = false
    if (mode === 'flight') return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, { x: e.clientX, y: e.clientY, r: e.button === 2, d: 0 })
    if (points.size > 1) points.forEach((v) => (v.d = 20))
  }
  canvas.onpointermove = (e) => {
    let v = points.get(e.pointerId)
    if (!v) return
    let dx = e.clientX - v.x,
      dy = e.clientY - v.y
    v.d += Math.hypot(dx, dy)
    if (mode === 'free') {
      const other = [...points.values()].find((a) => a !== v)
      if (other) {
        const before = Math.hypot(v.x - other.x, v.y - other.y)
        const after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
        if (before > 2 && after > 2) free.zoom(1000 * Math.log(before / after))
      } else free.rotate(dx, dy)
    } else if (mode === 'walk') {
      if (seating) {
        seating.yaw -= dx * 0.004
        seating.pitch = clamp(seating.pitch - dy * 0.004, -1.23, 1.33)
        return
      }
      if (bike.riding) {
        bike.look = clamp(bike.look - dx * 0.004, -pi, pi)
        p.pitch = clamp(p.pitch - dy * 0.004, -0.82, 1.08)
      } else {
        p.yaw -= dx * 0.004
        p.pitch = clamp(p.pitch - dy * 0.004, -1.34, 1.42)
      }
    } else if (points.size === 2 || v.r) {
      const b = [...points.values()].find((a) => a !== v)
      if (b) {
        orbit.distance = clamp(
          (orbit.distance * Math.hypot(v.x - b.x, v.y - b.y)) /
            Math.max(1, Math.hypot(e.clientX - b.x, e.clientY - b.y)),
          25,
          mapped ? 350 : 145,
        )
        dx *= 0.5
        dy *= 0.5
      }
      const f = (orbit.distance / innerHeight) * 0.45,
        ca = Math.cos(overview().yaw),
        sa = Math.sin(overview().yaw)
      orbit.target.x = clamp(orbit.target.x - (ca * dx + sa * dy) * f, -18, mapped ? 2540 : 42)
      orbit.target.z = clamp(
        orbit.target.z - (-sa * dx + ca * dy) * f,
        mapped ? -955 : -88,
        mapped ? southLimit : 88,
      )
    } else if (!selecting || v.d > 6) {
      orbit.angle -= dx * 0.005
      orbit.elevation = clamp(orbit.elevation + dy * 0.004, 0.23, 1.37)
    }
    v.x = e.clientX
    v.y = e.clientY
  }
  canvas.onpointercancel = (e) => points.delete(e.pointerId)
  canvas.onpointerup = (e) => {
    const v = points.get(e.pointerId)
    points.delete(e.pointerId)
    if (selecting && v && v.d < 7 && !v.r) {
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: (v.x / innerWidth) * 2 - 1, y: 1 - (v.y / innerHeight) * 2 }, camera)
      const hit = ray.intersectObjects([path, quarter], true)[0]
      if (mode === 'free') return land(hit)
      if (hit && hit.object !== path) {
        // Keep landings off the traffic lanes at the crossing.
        const drop = hit.point.x
        const safeX = hit.point.z > 30 && Math.abs(drop - 81.31) < 4.4 ? (drop < 81.31 ? 76.9 : 85.72) : drop
        const [x, z] = walkable(safeX, hit.point.z)
        if (beachSide(x, z) && (nearest(x, z, trail).dist > 3 || x > 2403)) {
          const y = site.eye + floor(x, z)
          if (!blocked({ x, y, z }))
            animate(true, {
              ...start(),
              x,
              y,
              z,
              yaw: x > 2380 ? -0.72 : Math.atan2(x - 1920.9, z + 741.35),
              pitch: -0.02,
            })
          return
        }
        const yaw =
          x > 74 && x < 79 && z >= -34 && z < 39
            ? 0.026
            : z < -60
              ? z < -128
                ? Math.atan2(x - 74.39, z + 135.3)
                : 0.01
              : z < -27 && x > 73
                ? 0.01
                : x < 153
                  ? -Math.PI / 2
                  : Math.atan2(x - front[0], z - front[1])
        if (inPort(x, z)) {
          if (
            historicZone(x, z) &&
            Math.min(...historyPaths.map(([path]) => nearest(x, z, path).dist)) < nearest(x, z, trail).dist
          ) {
            const aim = isFort(x, z) ? arch : z < -233 ? portal : ruins
            animate(true, { ...aim, x, z })
            return
          }
          if (isCentral(x, z)) {
            const q = nearest(x, z, trail),
              front = along(q.at + 6)
            animate(true, {
              ...start(),
              x,
              z,
              y: grade(x) + site.eye,
              yaw: q.remaining < 3 ? -0.74 : Math.atan2(x - front.x, z - front.z),
              pitch: 0.01,
            })
            return
          }
          const q = nearest(x, z, harborRoute)
          animate(true, { ...start(), x, z, y: site.eye + grade(x), yaw: heading(x, z, q), pitch: 0.01 })
        } else if (!blocked({ x, y: site.eye, z })) animate(true, { ...start(), x, z, yaw, pitch: 0.055 })
        return
      }
      if (hit) {
        let [x, z] = resolve(hit.point.x, hit.point.z)
        animate(true, {
          ...start(),
          x,
          z,
          y: site.eye + level(z),
          yaw: mapped && z < -76 ? Math.atan2(x + 9, z + 111) : Math.atan2(x, z),
          pitch: Math.min(0.5, 4 / Math.hypot(x, z)),
        })
      }
    }
  }
  const near = () => Math.hypot(p.x, p.z) < (mapped ? 14 : 7)
  ui.actions({
    fly: switchFlight,
    land: toggleLanding,
    altitude: (value) => {
      free.lift(value)
    },
    rate: (value) => {
      free.rate = value
    },
    bell,
    toBike: () => {
      if (mode === 'mini') {
        home()
        animate(true, approach())
      }
    },
    changeView,
    enter,
    act: interact,
    go: () =>
      animate(
        true,
        mapped && historicZone(orbit.target.x, orbit.target.z)
          ? { ...(isFort(orbit.target.x, orbit.target.z) ? arch : ruins) }
          : mapped && orbit.target.z < -200
            ? {
                ...(orbit.target.x > 2290
                  ? riverView
                  : orbit.target.x > 1750
                    ? beachView
                    : orbit.target.x > 1140
                      ? locations.get('scarlet')
                      : orbit.target.x > 1055
                        ? {
                            ...hotelView,
                            yaw: hotelView.yaw - 0.406 * mobileFactor(),
                            fov: hotelView.fov + 5 * mobileFactor(),
                          }
                        : orbit.target.x > 785
                          ? gatePose
                          : bay),
              }
            : mapped && orbit.target.z > 110
              ? { ...highView }
              : undefined,
      ),
    exit,
    pick: () => select(!selecting),
    home,
    clear,
  })
  ui.show(mode)
  if (view === 'fly') switchFlight(new URLSearchParams(location.search).get('spot') || 'light')
  if (view === 'ride') mount()
  const target = new URLSearchParams(location.search).get('visit')
  if (['terrace', 'hall'].includes(target)) enter(target)
  if (new URLSearchParams(location.search).has('debug')) window.auditRoutes = () => audit(overview())
  return {
    clear,
    enter,
    follow(on, path) {
      autoPath = path ?? harborRoute
      clear()
      pilot.reset()
      pilot.keys.add('KeyW')
      pilot.keys.add('ShiftLeft')
      following = on && mode === 'walk' && !room && !seating && !bike.riding
    },
    get following() {
      return following
    },
    get room() {
      return room
    },
    stopPick: () => select(false),
    get observer() {
      return mode === 'walk' ? (bike.riding ? { ...p, cycling: true } : p) : camera.position
    },
    get pose() {
      const point = mode === 'free' ? free.pose : mode === 'mini' ? orbit.target : p
      return { mode, room, riding: bike.riding, x: point.x, z: point.z, yaw: camera.rotation.y }
    },
    landmark(name) {
      if (mode !== 'mini' || !mapped) return false
      if (['fort', 'gorgippia'].includes(name)) {
        harborOverview(name === 'fort' ? fortOrbit : digOrbit)
        return true
      }
      if (name === 'hotels') {
        harborOverview(hotelOrbit)
        return true
      }
      if (name === 'central' || name === 'sand') {
        harborOverview(name === 'central' ? centerOrbit : beachOrbit)
        return true
      }
      if (name === 'harbor' || name === 'cove') {
        harborOverview(name === 'harbor' ? portOrbit : bayOrbit)
        return true
      }
      if (name === 'cliffs') {
        coastOverview()
        return true
      }
      if (name === 'street' || name === 'krepost') harborOverview({ ...m, target: [76, 0, 9], distance: 108 })
      if (name === 'pier' || name === 'shore') harborOverview(beachOrbit)
      if (name === 'bridge') harborOverview({ ...beachOrbit, target: [2418, -19, -663], distance: 125 })
      animate(true, { ...locations.get(name) })
      return !!flight
    },
    outing(r) {
      if (mode !== 'mini' || !mapped) return false
      if (r.cycle) {
        home()
        animate(true, approach())
        if (flight) flight.mountBike = true
      } else {
        const [[x, z], [u, v]] = r.points
        if (r.key === 'pier') harborOverview(beachOrbit)
        else home()
        animate(true, {
          ...start(),
          x,
          z,
          y: site.eye + floor(x, z),
          yaw: Math.atan2(x - u, z - v),
          pitch: 0.01,
          fov: 66,
        })
      }
      return !!flight
    },
    begin(z, dir) {
      if (Array.isArray(z)) {
        if (mode !== 'mini' || !mapped) return false
        if (z === oldTown[0]) {
          harborOverview(digOrbit)
          animate(true, { ...portal, x: z[0], z: z[1] })
          return !!flight
        }
        animate(true, {
          ...start(),
          x: z[0],
          y: site.eye + (z === trail[0] ? grade(z[0]) : 0),
          z: z[1],
          yaw:
            z === trail[0]
              ? 1.97
              : z === harborRoute[0]
                ? 0.18
                : z === highRoute.points[0]
                  ? -pi + 0.035
                  : -pi / 2 + (z[1] < 0 ? 0.004 : 0.038),
          pitch: 0.012,
        })
        return !!flight
      }
      if (mode !== 'mini') return false
      const [x, at] = resolve(axis(z), z)
      animate(true, {
        ...start(),
        x,
        z: at,
        y: site.eye + level(at),
        pitch: mapped && dir < 0 ? 0.225 : 0.12,
        yaw: mapped
          ? dir > 0
            ? Math.atan2(x - axis(20), z - 20)
            : -0.018
          : Math.atan2(x - axis(z + dir * 6), -dir * 6),
      })
      return !!flight
    },
    get state() {
      return {
        mode,
        room,
        person: third && !room && !seating ? 3 : 1,
        bike: { ...bike },
        avatar: rig.state,
        player: [p.x, p.y, p.z, p.yaw, p.pitch],
        free: mode === 'free' ? free.state : null,
        route: flight?.curve.kind,
        clipped: room ? !roomClear(room, ...local(p.x, p.z)) : blocked(camera.position),
        position: camera.position.toArray(),
        near: near(),
        seated: !!seating,
        action: action(),
        selecting,
      }
    },
    frame(t, dt) {
      if (mode === 'free') {
        if (!ui.busy()) free.step(dt, player)
        apply(free.pose)
        ui.telemetry(free.state)
        audio.update(clamp(1 - free.state.altitude / 115, 0.03, 1), 0)
      } else if (flight) {
        const { high, low, curve, down, pull } = flight
        const elapsed = t - flight.t
        if (pull && elapsed < 310) {
          apply(rig.update(p, dt, 0, 0, false))
          audio.update(1, 0)
          return
        }
        rig.reset()
        const delay = pull ? 310 : 0,
          u = clamp((elapsed - delay) / (3000 - delay), 0, 1),
          v = down ? u : 1 - u,
          k = v * v * (3 - 2 * v),
          pos = curve.getPoint(k)
        let yaw = mix(high.yaw, low.yaw, k),
          pitch = mix(high.pitch, low.pitch, k) - 0.22 * Math.sin(pi * k)
        apply({ ...pos, yaw, pitch, fov: mix(high.fov, low.fov, k) })
        if (u >= 1) {
          mode = down ? 'walk' : 'mini'
          const mountBike = flight.mountBike
          flight = null
          ui.show(mode)
          if (mountBike) mount()
        }
        audio.update(k, 0)
      } else if (mode === 'walk') {
        if (bike.riding) {
          if (!ui.busy()) bike.step(p, dt, player, traffic, points.size > 0)
          const cam = rig.update(p, dt, 0, 0, third, true)
          const k = cam.shoulder ?? 0
          drawBike(bike, k > 0.75)
          // Eye slightly behind the bars so the brake cables and grips stay in view.
          const eye = {
            x: cam.x - 0.159 * (1 - k) * Math.sin(bike.yaw),
            y: cam.y,
            z: cam.z - 0.159 * (1 - k) * Math.cos(bike.yaw),
          }
          apply({
            ...cam,
            ...(blocked(eye) ? {} : eye),
            pitch: mix(p.pitch - 0.415, cam.pitch - 0.035, k),
            fov: mix(87, cam.fov, k),
          })
          ui.near(action(), false, bike, ringUntil, alertUntil)
          audio.update(1, 0, bike.speed)
          return
        }
        const back = seating?.exit
        if (following && !ui.busy()) {
          const q = nearest(p.x, p.z, autoPath)
          if (q.dist > 5 || q.remaining < 2.1 || seating) following = false
          else {
            const custom = autoPath !== oldTown && autoPath !== trail && autoPath !== harborRoute
            const to = custom
              ? aheadOnWalk(autoPath, q)
              : (autoPath === oldTown ? nextStep : autoPath === trail ? along : atDistance)(
                  q.at + Math.max(1.45, 3.55 - q.dist),
                )
            const diff =
              (autoPath === oldTown && q.remaining < 3.65
                ? gateFront.yaw
                : Math.atan2(p.x - to.x, p.z - to.z)) - p.yaw
            const angle = Math.atan2(Math.sin(diff), Math.cos(diff))
            p.yaw += angle * (1 - Math.exp(-dt * 7))
            p.pitch +=
              ((autoPath === oldTown ? (q.remaining < 18 ? 0.302 : 0.061) : -0.068) +
                Math.min(0, (grade(to.x) - grade(p.x)) * 0.26) -
                p.pitch) *
              (1 - Math.exp(-dt * 3))
            if (autoPath === oldTown && q.remaining < 12) p.fov += (76 - p.fov) * (1 - Math.exp(-dt * 3))
            if (Math.abs(angle) > 1.04) pilot.keys.delete('KeyW')
            else pilot.keys.add('KeyW')
          }
        }
        const lastX = p.x,
          lastZ = p.z
        let dist =
          ui.busy() || seating
            ? 0
            : (following ? pilot : player).advance(
                p,
                dt,
                traffic,
                room ? (dx, dz) => walkRoom(room, p, dx, dz) : null,
              )
        if (seating) sit(dt)
        if (!seating && back) {
          animate(false)
          return
        }
        apply(rig.update(p, dt, p.x - lastX, p.z - lastZ, third && !room && !seating))
        ui.near(action(), !!seating, bike, ringUntil, alertUntil)
        audio.update(room === 'hall' ? 0.1 : 1, dist)
      } else {
        apply(overview())
        audio.update(0, 0)
      }
    },
  }
}
