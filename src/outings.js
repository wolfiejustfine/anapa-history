import { mapped } from './geography.js'
import { axis, site } from './site.js'
import { northWalk, sidewalk } from './district.js'
import { pavement, decks, beachAccess } from './explore.js'
import { trail } from './central-data.js'
import { route, portLabel } from './port-path.js'

// Join existing pedestrian surfaces at their common endpoints.
const block = {
  key: 'quarter',
  name: 'Вокруг квартала маяка',
  district: true,
  points: [
    ...northWalk.slice(0, 3),
    ...pavement,
    sidewalk[0],
    ...[34, 24, 14, 4, 0].map((z) => [axis(z), z]),
  ],
  finish: 'У маяка ✓',
  label: ({ i }) =>
    i < 3
      ? 'По Крепостной'
      : i === 3
        ? 'К Лечебной'
        : i <= 5
          ? 'По Лечебной'
          : i === 6
            ? 'По Протапова'
            : 'К маяку',
}
const pier = {
  key: 'pier',
  name: 'Через пляж на пирс',
  district: true,
  points: [trail[37], ...beachAccess.slice().reverse(), ...decks[0][0].slice(0, -1).reverse()],
  finish: 'На краю пирса ✓',
  label: ({ i }) => (i === 1 ? 'К настилу' : i === 2 ? 'Через пляж' : 'По пирсу'),
}
function byBike(key, name, end, finish) {
  const last = route.indexOf(end)
  return {
    key,
    name,
    district: true,
    cycle: true,
    finish,
    points: [[axis(site.cycle[1]), site.cycle[1]], ...route.slice(0, last + 1)],
    label: ({ u, v, remaining }) => (remaining < 45 ? 'К финишу' : v > -60 ? 'Мимо маяка' : portLabel(u, v)),
  }
}
export const outings = mapped
  ? [
      block,
      pier,
      byBike(
        'bay-ride',
        'К Малой бухте',
        route.find(([x]) => x > 410),
        'Малая бухта ✓',
      ),
      byBike(
        'port-ride',
        'До спуска к порту',
        route.find(([x]) => x > 850),
        'У спуска · Дальше пешком ✓',
      ),
    ]
  : []

// Short look-ahead on sidewalks so a right turn never targets the roadway.
export function aheadOnWalk(path, q) {
  let x = q.u,
    z = q.v,
    left = Math.max(0.78, 1.66 - q.dist)
  for (let i = q.i; i < path.length; i++) {
    const [u, v] = path[i],
      d = Math.hypot(u - x, v - z)
    if (d > left) return { x: x + ((u - x) * left) / d, z: z + ((v - z) * left) / d }
    x = u
    z = v
    left -= d
  }
  return { x, z }
}
