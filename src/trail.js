import { stops } from './stories.js'
import { inTown } from './district.js'
export const trail = { name: 'Квест «Четыре маяка»', points: [35, 0, -31, -101], quiz: true }
const puzzles = [
  [
    3,
    'Кафе',
    'Что находится на крыше кафе у набережной?',
    ['Красный купол', 'Терраса с перголами', 'Часовая башня'],
    1,
    'Подсказка в карточке кафе. Можно также подняться наверх.',
    'Белые перголы видны даже в миниатюре.',
  ],
  [
    1,
    'Башня',
    'Сколько широких тёмных полос на стенах маяка?',
    ['Две', 'Четыре', 'Три'],
    2,
    'Посмотрите на стены между цоколем и белой галереей.',
    'Такой рисунок можно увидеть и на фотографиях 2007 года.',
  ],
  [
    4,
    'Отель',
    'Как назывался отель на Крепостной, 1А?',
    ['Боспор', 'Горгиппия', 'Высокий берег'],
    0,
    'Старое название упоминается в рассказе об отеле.',
    'Вы нашли гостиницу на Крепостной. Впереди ещё один «Маяк».',
  ],
  [
    2,
    'Санаторий',
    'На какой улице расположен санаторий «Маяк»?',
    ['Протапова', 'Кирова', 'Крепостной'],
    1,
    'В карточке санатория адрес указан под названием.',
    'Вы нашли все четыре «Маяка» — кафе, башню, отель и санаторий.',
  ],
]
export function makeTrail(ui, nav, distance) {
  const popup = document.createElement('dialog')
  popup.id = 'puzzle'
  popup.setAttribute('aria-labelledby', 'question')
  document.querySelector('#hud').append(popup)
  let index = 0,
    active = false
  const near = (z) =>
    !inTown(nav.pose.x, z) && index < puzzles.length && Math.abs(z - trail.points[index]) <= 7
  function open() {
    if (!active || !near(nav.pose.z) || nav.room || nav.pose.mode !== 'walk') return false
    nav.clear()
    const [id, place, question, answers, right, tip, reason] = puzzles[index]
    popup.innerHTML = `<article><button id="leavePuzzle" aria-label="Закрыть">×</button><small>ЧЕТЫРЕ МАЯКА · ${index + 1} / 4</small>
    <h2 id="question">${question}</h2><p>${stops[id].where} · ${place}</p>
    <div class="answers">${answers.map((a, i) => '<button data-answer="' + i + '">' + a + '</button>').join('')}</div>
    <p id="reply" role="status">Выберите ответ или откройте рассказ гида.</p>
    <div class="card-actions"><button id="helpStory">Рассказ гида</button><button id="onward">К прогулке</button></div></article>`
    const get = (s) => popup.querySelector(s)
    get('#leavePuzzle').onclick = get('#onward').onclick = () => popup.close()
    get('#helpStory').onclick = () => {
      popup.close()
      ui.story(id)
    }
    for (const b of popup.querySelectorAll('[data-answer]'))
      b.onclick = () => {
        if (+b.dataset.answer !== right) {
          b.disabled = true
          b.classList.add('retry')
          get('#reply').textContent = tip
          return
        }
        for (const btn of popup.querySelectorAll('[data-answer]')) btn.disabled = true
        b.classList.add('correct')
        ++index
        get('#reply').textContent = reason
        get('#onward').textContent = index === 4 ? 'Завершить' : 'Идти дальше'
        get('#helpStory').hidden = true
        if (index === 4) get('#question').textContent = 'Четыре маяка найдены!'
      }
    popup.showModal()
    popup.scrollTop = 0
    return true
  }
  return {
    open,
    reset(enabled) {
      active = enabled
      index = 0
    },
    label(z) {
      if (index >= 4) return 'Квест пройден ✓'
      const goal = trail.points[index],
        reverse = z < goal
      return (
        index +
        1 +
        '/4 · ' +
        puzzles[index][1] +
        ' · ' +
        (near(z) ? 'Ответить' : (reverse ? 'Назад · ' : '') + distance(z, goal) + ' м')
      )
    },
  }
}
