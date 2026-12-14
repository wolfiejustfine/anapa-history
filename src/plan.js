import { dig, ramparts, enclosure, nearby, avenue } from './antique-data.js'
import { points, courtyard, historicZone } from './antique-path.js'
import { mapped, roads, blocks, campus, cafeCanopy, names, lines } from './geography.js'
import { axis, cliff, shore, rail, garden } from './site.js'
import { trail, centralBlocks, river, bridge, pier } from './central-data.js'
import { sea, rim, houses, roads as portRoads, route as harbor } from './harbor-data.js'
const tilt = mapped ? -35 : 0
const pts = (p) => p.map((a) => a.join(',')).join(' ')
function ribbon(fn, lo = mapped ? -200 : -232, hi = mapped ? 412 : 232) {
  const p = []
  for (let z = lo; z <= hi; z++) p.push([+fn(z).toFixed(2), z])
  return p
}
const polygon = (p, color, edge = 'none', w = 0.38) =>
  `<polygon points="${pts(p)}" fill="${color}" stroke="${edge}" stroke-width="${w}"/>`
const path = (p, color, w) =>
  `<polyline points="${pts(p)}" fill="none" stroke="${color}" stroke-width="${w}"/>`
const label = (x, z, title, angle = 0, size = 3.95, color = '#354750') =>
  `<text transform="translate(${x},${z}) rotate(${angle})" y=".34em" font-size="${size}" fill="${color}">${title}</text>`
const land = (f, fill) =>
  polygon([...ribbon(f), [340, mapped ? 412 : 232], [340, mapped ? -200 : -232]], fill)
import { beachAccess, sand, pavement, forecourt } from './explore.js'
import { northWalk } from './district.js'
import { hotelId, veranda, sideBlock } from './krepost.js'
const roadLabels = [
  [116, -139.5, 'ул. Кирова'],
  [79.12, -80, 'Лечебная ул.', 89],
  [39, -31, 'Крепостная ул.'],
  [43, 49.8, 'ул. Протапова', -1.6],
  [80.45, 7, 'Лечебная ул.', 89],
  [116.6, 79, 'Музейный пер.', 90],
]
export function planSVG(full, route) {
  const id = full ? 'big' : 'small'
  let layers = land(shore, '#edd7b8') + land(cliff, '#dfeacc')
  if (mapped) {
    layers =
      polygon([...sea, [3420, 100], [1100, 100], [520, -90], [520, -200]], '#edd7b8') +
      polygon([...rim, [935, -635], [935, -200]], '#dfeacc') +
      layers
    layers +=
      polygon(sand, '#ffe7ac') +
      path(beachAccess, '#ce9965', 2.7) +
      polygon(river, '#71bdcc') +
      path(bridge, '#b48254', 4) +
      path(pier, '#a89980', 3)
    layers +=
      polygon(enclosure, '#dfeacc', '#929c74') +
      polygon(dig, '#c6a37a', '#8e654a') +
      path(avenue, '#fff4ce', 3) +
      path(points, '#ffecbc', 4) +
      path(courtyard, '#f8f2d9', 2.2) +
      polygon(ramparts, '#b6553c', '#713d33')
    if (full) layers += label(1219, -216, 'Горгиппия', 37, 5) + label(1293, -113, 'Русские ворота', 37, 4.7)
    for (const [id, , p] of [...centralBlocks, ...nearby]) layers += polygon(p, '#dec1a3', '#a07259')
    layers += path(trail.slice(3), '#cb9771', 7.4) + path(trail.slice(3), '#ffd5ad', 6.5)
    if (full)
      layers +=
        label(1195, -327, 'Набережная улица', 37, 5) +
        label(1288, -242, 'Алые паруса', 35, 4.6) +
        label(1741, -184, 'Золотой пляж', -23, 6) +
        label(2215, -557, 'Центральный пляж', -28, 6) +
        label(2010, -665, 'Пирс', 43, 6, '#145977') +
        label(2414, -673, 'Анапка', 42, 5)
    for (const p of portRoads) layers += path(p, '#fff8e9', 5.5)
    for (const [id, , p] of houses)
      layers += polygon(p, id === '142489068' ? '#e79d61' : '#d7b79a', '#936950')
    layers += path(harbor.slice(4), '#cb9771', 6.9) + path(harbor.slice(4), '#ffd5ad', 6.1)
    if (full)
      layers +=
        label(1005, -589, 'Морской вокзал', 21, 3.54) +
        label(1048, -687, 'Морской порт', 35, 6.6, '#145977') +
        label(257, -585, 'Малая бухта', 35, 7, '#145977') +
        label(262, -436, 'Верхняя набережная', -5, 4.7) +
        label(1026, -531, 'ул. Ленина', -67, 4.1)
    layers +=
      polygon(lines[115643485], '#bfd9b5') +
      polygon(lines[394024912], '#e9ebd9') +
      polygon(campus, '#c3dcb6', '#588367', 0.5)
    layers += polygon(
      [
        [157, 12.4],
        [175.8, 12.8],
        [175.45, 44.5],
        [156.8, 44.1],
      ],
      '#f6edd6',
    )
    for (const { p, width } of roads) layers += path(p, width > 4 ? '#faf9f2' : '#f6edd6', width)
    for (const { id, p } of blocks) layers += polygon(p, names[id] ? '#e6a16c' : '#d7b79a', '#936950')
    layers += polygon(cafeCanopy, 'url(#hatch' + id + ')', '#b15728')
    layers += polygon(sideBlock, '#edc392', '#936950')
    layers += polygon(veranda, 'url(#hatch' + id + ')', '#b15728')
    layers +=
      path(northWalk, '#fdf1dd', 1.8) +
      path(forecourt, '#fffae7', 1.65) +
      path(pavement, '#fffae7', 1.45) +
      polygon(
        [
          [70.6, -137.4],
          [74.39, -137.4],
          [74.39, -133.2],
          [70.6, -133.2],
        ],
        '#c37952',
        '#af5031',
      )
    if (full)
      layers +=
        label(58, -131, 'Проходная', 0, 3.98) +
        label(37, 161, 'Старое кладбище', 90, 5) +
        label(-15, 207, 'Высокий берег', 90, 5.25, '#30565a')
    if (full) {
      layers += roadLabels.map((args) => label(...args)).join('')
      for (const { id, x, z } of blocks)
        if (names[id])
          layers += label(
            id === hotelId ? 56 : x,
            id === hotelId ? -42 : z,
            names[id],
            id === '177895180' ? 90 : 35,
            id === '177895180' ? 2.93 : 4.2,
            '#472d25',
          )
    }
  }
  layers += polygon(
    [...ribbon(rail, mapped ? -185 : -232), ...ribbon(garden, mapped ? -185 : -232).reverse()],
    '#ffd5ad',
    '#cb9771',
  )
  if (Array.isArray(route?.[0])) {
    const [x, z] = route.at(-1)
    layers +=
      path(route, '#008779', 1.8) +
      '<circle cx="' +
      x +
      '" cy="' +
      z +
      '" r="2.8" fill="#008779" stroke="white" stroke-width=".8"/>'
  } else if (route)
    layers +=
      path(ribbon(axis, Math.min(...route), Math.max(...route)), '#008779', 1.8) +
      `<circle cx="${axis(route.at(-1))}" cy="${route.at(-1)}" r="2.8" fill="#008779" stroke="white" stroke-width=".8"/>`
  if (full) {
    layers +=
      label(axis(-72), -72, 'Набережная', 89) + label(mapped ? -64 : -32, 8, 'Чёрное море', 90, 5, '#25758a')
    layers += label(1.7, 7, 'Маяк', -tilt, 4.35, '#9b331f')
  }
  const frame = full
    ? mapped
      ? route?.at(-1)?.[1] > 145
        ? '-115 -19 340 260'
        : '-115 -182 340 260'
      : '-70 -116 148 232'
    : '-58 -58 116 116'
  return `<svg class="plan" role="img" aria-label="${mapped ? 'План Высокого берега, север вверху' : 'Схема прогулки по концепту'}" viewBox="${frame}" xmlns="http://www.w3.org/2000/svg" text-anchor="middle" font-family="Segoe UI, Arial" font-weight="600" stroke-linejoin="round" stroke-linecap="round">
 <defs><pattern id="hatch${id}" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.2" height="2.2" fill="#fff1d2"/><rect width=".9" height="2.2" fill="#cf7c47"/></pattern></defs>
 <g class="drawing" transform="rotate(${tilt})">${layers}</g><g transform="rotate(${tilt})">
 <circle r="2.7" fill="#c94530" stroke="white" stroke-width=".85"/>
 <g class="locator" fill="#154da0" stroke="white" stroke-width=".8"><path d="M0 -9L3 -3L0 -4L-3 -3Z"/><circle r="2.75"/></g>
 </g>
 ${
   mapped
     ? full
       ? `<g class="scale" stroke="white" stroke-width=".76" paint-order="stroke"><g transform="translate(-74,-108)"><circle r="8" fill="#fffcf4"/><path d="M0 -6L3 1L0 0L-3 1Z" fill="#12535a"/>${label(0, 4, 'С', 0, 4)}</g>
 <path d="M-78 62v2h20v-2" stroke="#1b4858" stroke-width=".8" fill="none"/>${label(-68, 58, '20 м', 0, 4)}
 <text font-size="3.5" text-anchor="start" x="-79" y="74" fill="#1b4858">© OpenStreetMap contributors</text></g>`
       : '<text class="north" y="-44" font-size="10" fill="#174751" stroke="white" stroke-width="2" paint-order="stroke">С</text>'
     : ''
 }
 </svg>`
}
export function locate(svg, pose, mini) {
  const { x, z, yaw, mode } = pose
  if (mini || mode === 'walk' || (mapped && (z > 85 || z < -148 || historicZone(x, z)))) {
    const t = (tilt * Math.PI) / 180,
      u = x * Math.cos(t) - z * Math.sin(t),
      v = x * Math.sin(t) + z * Math.cos(t)
    if (mini) {
      svg.setAttribute('viewBox', `${u - 58} ${v - 58} 116 116`)
      svg.querySelector('.north')?.setAttribute('transform', `translate(${u},${v})`)
    } else if (mapped && (z < -148 || historicZone(x, z))) {
      svg.setAttribute('viewBox', `${u - 170} ${v - 130} 340 260`)
      svg.querySelector('.scale').setAttribute('transform', `translate(${u - 55},${v + 52})`)
    } else if (mapped) {
      const delta = svg.viewBox.baseVal.y === -19 || v > 62 ? 163 : 0
      svg.setAttribute('viewBox', `-115 ${-182 + delta} 340 260`)
      svg.querySelector('.scale').setAttribute('transform', `translate(0,${delta})`)
    }
  }
  const pin = svg.querySelector('.locator')
  pin.setAttribute('transform', `translate(${x},${z}) rotate(${(-yaw * 180) / Math.PI})`)
  pin.style.display = mode === 'walk' || mini ? '' : 'none'
}
