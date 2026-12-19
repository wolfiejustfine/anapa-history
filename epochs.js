(() => {
  'use strict';
  if(window.gLiteURL)return;
  const places = [
    { key:'mayak', label:'Маяк', title:'Маяк на Высоком берегу', years:[1909,1955], split:47,
      note:'К первой башне примыкает дом смотрителя. В 1955 году на мысе появился новый маяк с тремя тёмными полосами.' },
    { key:'port', label:'Порт', title:'Морской порт', years:[1913,1979], split:34,
      note:'Проследите, как меняется берег у деревянной пристани. В 1979 году к причалам уже выходит площадь перед морским вокзалом.' },
    { key:'beach', label:'Пляж', title:'Центральный пляж', years:[1913,1986], split:35,
      note:'Линия прибоя помогает совместить два вида пляжа. На песке в 1986 году видны длинные навесы и ряды полосатых зонтов.' },
    { key:'parus', label:'«Парус»', title:'«Парус» на мысе', years:[1913,1991], split:39,
      note:'Среди деревьев видна красная крыша. Переведите разделитель влево, чтобы рассмотреть ступенчатые террасы «Паруса».' },
    { key:'district', label:'Кварталы', title:'Жилые кварталы', years:[1960,1991], split:45,
      note:'Найдите дорожку между деревьями в центре кадра. К 1991 году вдоль неё выстроились многоэтажные дома с цветными балконами.' },
    { key:'factory', label:'Фабрика', title:'Витязевская птицефабрика', years:[1971,1974], split:48,
      images:['cy-build.jpg','cy-factory.jpg'],
      note:'Цибанобалка. В июле 1971 года началась стройка, в 1974-м фабрику ввели в эксплуатацию. План корпусов условный.' },
    { key:'yard', label:'Двор', title:'Витязево · сельский двор', years:[1949,1956], split:49,
      images:['vt-yard.jpg','vt-return.jpg'],
      note:'Справа от дорожки вместо кирпичных стен появился дом. По краям двора подросли деревья. Обе сцены показывают условный двор.' },
    { key:'rows', label:'Лозы', title:'Джемете · виноградники', years:[1920,1975], split:48,
      images:['dj-vines.jpg','dj-rows.jpg'],
      note:'С 1975 года лозу начали поднимать выше, а проходы между рядами стали шире. Переход шёл постепенно. Расстояния в модели условны.' },
    { key:'station', label:'Вокзал', title:'Станция Анапа · Верхнее Джемете', years:[1978,1984], split:50,
      images:['dj-arrival.jpg','dj-station.jpg'],
      note:'Временный вокзал и постоянное здание. Для карты выбран 1984 год по данным Дирекции железнодорожных вокзалов. В краеведческом очерке указан 1979-й.' },
    { key:'bay', label:'Бухта', title:'Анапская бухта', years:[1913,1986], split:50,
      note:'С высоты видно, как уплотнилась сетка улиц. У воды легче всего заметить разницу по очертаниям порта и причалов.' }
  ];
  const byId = id => document.getElementById(id);
  const dialog = byId('epochs'), stage = byId('epochStage'), range = byId('epochRange');
  const before = byId('epochBefore'), after = byId('epochAfter'), status = byId('epochStatus');
  const feedback = byId('epochFeedback');
  let active, request = 0, trigger, timer;

  function setUrl(key) {
    const url = new URL(location.href);
    if (key) url.searchParams.set('compare', key);
    else url.searchParams.delete('compare');
    if (location.href !== url.href) {
      try { history.replaceState(history.state, '', url); } catch {}
    }
  }

  function divide(value) {
    range.value = value;
    stage.style.setProperty('--split', value + '%');
    const [a, b] = active.years;
    range.setAttribute('aria-valuetext', a + ' — ' + value + '%, ' + b + ' — ' + (100-value) + '%');
    for (const [button, year, edge] of [[before,a,100],[after,b,0]]) {
      const full = value === edge;
      button.setAttribute('aria-pressed', String(full));
      button.title = full ? 'Вернуть разделитель' : 'Показать весь кадр за ' + year + ' год';
    }
  }

  async function select(place) {
    const version = ++request;
    active = place;
    feedback.hidden = true;
    setUrl(place.key);
    stage.classList.toggle('epochFarm',!!place.images);
    byId('epochTitle').textContent = place.title;
    byId('epochNote').textContent = place.note;
    before.textContent = place.years[0];
    after.textContent = place.years[1];
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(places[i] === place)));
    divide(place.split);
    stage.setAttribute('aria-busy','true');
    status.textContent = 'Загружаем кадры…';
    status.hidden = false;
    const pair = place.years.map((year,i) => {
      const image = new Image();
      image.alt = place.title + ', ' + year + ' год. 3D-реконструкция.';
      image.src = place.images?.[i] || 'epoch-' + place.key + '-' + year + '.jpg';
      return image;
    });
    try {
      await Promise.all(pair.map(image => image.decode()));
      if (request !== version) return;
      byId('epochPictures').replaceChildren(...pair);
      stage.setAttribute('aria-busy','false');
      status.hidden = true;
    } catch {
      if (request !== version) return;
      const retry = document.createElement('button');
      retry.textContent = 'Повторить';
      retry.onclick = () => select(place);
      status.replaceChildren('Не удалось загрузить кадры. ', retry);
    }
  }

  const buttons = places.map(place => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = place.label;
    button.title = place.title + ' · ' + place.years.join(' и ');
    button.onclick = () => select(place);
    byId('epochChoices').append(button);
    return button;
  });

  function open(place, source) {
    trigger = source;
    select(place);
    dialog.showModal();
  }
  for (const id of ['epochOpen','epochLite']) {
    byId(id).onclick = e => open(active || places[0], e.currentTarget);
  }
  dialog.showPlace=(key,button)=>{
    const place=places.find(p=>p.key===key);
    if(place&&!dialog.open)open(place,button);
  };
  range.oninput = () => divide(range.valueAsNumber);
  before.onclick = () => divide(range.valueAsNumber === 100 ? active.split : 100);
  after.onclick = () => divide(range.valueAsNumber === 0 ? active.split : 0);
  byId('epochExit').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  // Keep the map and film shortcuts out of the modal. Native slider keys and Escape still work.
  window.addEventListener('keydown', e => {
    if (dialog.open) e.stopImmediatePropagation();
  }, true);
  dialog.addEventListener('close', () => {
    ++request;
    setUrl(null);
    const fallback = byId('pagesTour').hidden ? byId('epochOpen') : byId('epochLite');
    const dest=trigger || fallback;
    (dest.getClientRects().length?dest:byId('cfMenu')).focus({preventScroll:true});
  });
  byId('epochCopy').onclick = async () => {
    const url = new URL(location.pathname, location.href);
    url.searchParams.set('compare', active.key);
    const version = request;
    try {
      await navigator.clipboard.writeText(url.href);
      if (version !== request) return;
      feedback.textContent = 'Ссылка скопирована';
      feedback.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { feedback.hidden = true; }, 2200);
    } catch {
      if (version === request) window.prompt('Скопируйте ссылку', url.href);
    }
  };
  const key = new URL(location.href).searchParams.get('compare');
  const selected = places.find(place => place.key === key);
  if (selected) open(selected);
})();
