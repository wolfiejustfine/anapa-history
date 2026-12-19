(() => {
  'use strict';
  if(window.gLiteURL)return;
  const routes={
    street:Object.assign(anapaWeb.street,{key:'street',title:'Жизнь города',prefix:'life'}),
    stanitsa:Object.assign(anapaWeb.stanitsa,{key:'stanitsa',title:'Станица Анапская',prefix:'st'}),
    dzhemete:Object.assign(anapaWeb.dzhemete,{key:'dzhemete',title:'Джемете',prefix:'dj'}),
    vityazevo:Object.assign(anapaWeb.vityazevo,{key:'vityazevo',title:'Витязево',prefix:'vt'}),
    tsibanobalka:Object.assign(anapaWeb.tsibanobalka,{key:'tsibanobalka',title:'Цибанобалка',prefix:'cy'}),
    supsekh:Object.assign(anapaWeb.supsekh,{key:'supsekh',title:'Супсех',prefix:'su'})
  };
  let route, stops, jump;
  function selectRoute(next){
    if(next===route)return;
    route=next;
    const street=route.key==='street';
    dlg.classList.toggle('streetStory',street);
    $('stExplore').firstChild.nodeValue=street?'Оживить на 3D-карте ':'Открыть место на 3D-карте ';
    $('stPick').setAttribute('aria-label',street?'Выбрать год':'Остановка маршрута');
    $('stProgress').setAttribute('aria-label',street?'Годы':'Остановки прогулки');
    $('stPrev').setAttribute('aria-label',street?'Предыдущий год':'Предыдущая остановка');
    stops=next.stops;
    $('stanitsaTitle').textContent=next.title;
    $('stPick').replaceChildren();
    $('stProgress').replaceChildren();
    $('stProgress').style.setProperty('--count',stops.length);
    jump=stops.map(makeJump);
  }
  const $=id=>document.getElementById(id);
  const dlg=$('stanitsa');
  dlg.innerHTML=`
    <div class="stTop">
      <div class="stHeading"><span>Анапа сквозь время</span><h2 id="stanitsaTitle">Станица Анапская</h2></div>
      <button id="stLink" type="button" aria-label="Скопировать ссылку на остановку" title="Скопировать ссылку">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14l4-4M7.5 10.5l-3 3a4.25 4.25 0 0 0 6 6l3-3M10.5 7.5l3-3a4.25 4.25 0 0 1 6 6l-3 3"/></svg>
        <span>Скопировать ссылку</span>
      </button>
      <button id="stExit" type="button" aria-label="Закрыть прогулку" title="Закрыть"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg></button>
    </div>
    <div class="stBody">
      <div id="stFrame">
        <div id="stPicture"></div>
        <button type="button" id="stChange" hidden></button>
        <div class="stStamp"><span id="stDate"></span>3D-реконструкция</div>
        <div id="stLoading" role="status"></div>
      </div>
      <div class="stStory">
        <label for="stPick" id="stCount"></label>
        <select id="stPick" aria-label="Остановка маршрута"></select>
        <div aria-live="polite" aria-atomic="true">
          <h3 id="stName"></h3>
          <p id="stText"></p>
          <p id="stAccuracy"></p>
        </div>
        <details id="stSources"><summary>Источники</summary><div id="stUrls"></div></details>
        <button id="stExplore" type="button">Открыть место на 3D-карте <span aria-hidden="true">→</span></button>
      </div>
    </div>
    <div class="stNav">
      <button type="button" id="stPrev" aria-label="Предыдущая остановка">←</button>
      <div id="stProgress" role="group" aria-label="Остановки прогулки"></div>
      <button type="button" id="stNext" autofocus>Дальше →</button>
    </div>
    <div id="stCredit">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> · OpenFreeMap · Terrain Tiles</div>
    <div id="stToast" role="status" hidden></div>`;
  let current=0, version=0, toast, origin=null, alternate=false;
  function setUrl(stop){
    const url=new URL(location.href);
    for(const key in routes)url.searchParams.delete(key);
    if(stop)url.searchParams.set(route.key,stop.slug);
    try{history.replaceState(history.state,'',url)}catch{}
  }
  function makeJump(stop,i){
    const title=(stop.period||stop.year)+' · '+stop.title;
    $('stPick').add(new Option(title,String(i)));
    const b=document.createElement('button');
    b.type='button'; b.title=title; b.setAttribute('aria-label',title);
    if(route.key==='street')b.textContent=stop.year;
    b.onclick=()=>go(i);
    $('stProgress').append(b);
    return b;
  }
  async function go(index){
    if(index<0||index>=stops.length)return;
    const token=++version;
    current=index;
    const s=stops[index];
    $('stToast').hidden=true;
    const action=$('stChange');
    action.hidden=true;
    action.onclick=null;
    alternate=false;
    $('stDate').textContent=s.period||s.year;
    $('stDate').classList.toggle('period',!!s.period);
    $('stCount').textContent=(route.key==='street'?'Вид ':'Остановка ')+(index+1)+' из '+stops.length;
    $('stPick').value=String(index);
    $('stName').textContent=s.title;
    $('stText').textContent=s.text;
    $('stAccuracy').textContent=s.accuracy;
    $('stSources').open=false;
    $('stUrls').replaceChildren(...s.urls.map(href=>{
      const a=document.createElement('a');
      a.href=href;a.target='_blank';a.rel='noopener noreferrer';
      a.textContent=(route.sourceNames.get(href)||new URL(href).hostname)+' →';
      return a;
    }));
    $('stPrev').disabled=index===0;
    $('stNext').textContent=index===stops.length-1?'Завершить':'Дальше →';
    jump.forEach((b,i)=>{
      if(i===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
      b.classList.toggle('seen',i<index);
    });
    $('stExplore').hidden=!route.has3D?.();
    setUrl(s);
    dlg.scrollTop=0;
    const img=new Image(), status=$('stLoading');
    status.hidden=false;status.textContent='Загружаем вид…';
    $('stPicture').replaceChildren();
    img.alt=s.title+', '+(s.period||s.year+' год')+'. Иллюстрация из 3D-карты.';
    img.src=route.prefix+'-'+s.slug+'.jpg';
    try{
      await img.decode();
      if(token!==version)return;
      $('stPicture').replaceChildren(img);
      status.hidden=true;
      if(s.compare){
        action.textContent='Сравнить '+({yard:'1949 и 1956',factory:'1971 и 1974',rows:'1920 и 1975',station:'1978 и 1984'})[s.compare]+' ↔';
        action.hidden=false;
        action.onclick=()=>$('epochs').showPlace(s.compare,action);
      }else if(s.daylight||s.autumn){
        const offSeason=!!s.autumn;
        const showAlt=offSeason?'Показать осенью':'Показать днём ☀';
        const showMain=offSeason?'Показать летом':'Показать вечером ☾';
        const day=new Image();
        day.alt=(offSeason?'Осенью. ':'Днём. ')+img.alt;
        day.src=route.prefix+'-'+s.slug+(offSeason?'-autumn.jpg':'-day.jpg');
        day.decode().then(()=>{
          if(version!==token)return;
          action.hidden=false;
          action.textContent=showAlt;
          action.onclick=()=>{
            alternate=!alternate;
            $('stPicture').replaceChildren(alternate?day:img);
            action.textContent=alternate?showMain:showAlt;
          };
        }).catch(()=>{ /* The primary view remains available. */ });
      }
    } catch{
      if(token!==version)return;
      const b=document.createElement('button');b.textContent='Повторить';b.onclick=()=>go(index);
      status.replaceChildren('Кадр не загрузился. ',b);
    }
  }
  for(const entry of Object.values(routes))entry.open=(i=0,button=null)=>{
    if(dlg.open)return;
    selectRoute(entry);
    origin=button||document.activeElement;
    go(i);
    dlg.showModal();
  };
  document.querySelectorAll('.stanitsaOpen').forEach(b=>b.onclick=()=>routes[b.dataset.route||'stanitsa'].open(0,b));
  $('stPick').onchange=e=>go(+e.target.value);
  $('stExit').onclick=()=>dlg.close();
  $('stNext').onclick=()=>current===stops.length-1?dlg.close():go(current+1);
  $('stPrev').onclick=()=>go(current-1);
  $('stExplore').onclick=()=>{
    origin=null;
    dlg.close();
    const stop=stops[current];
    route.showOnMap(alternate?{...stop,hour:stop.autumn||stop.daylight}:stop);
  };
  dlg.addEventListener('close',()=>{
    version++;setUrl(null);
    if(origin){
      const fallback=$(route.prefix+($('pagesTour').hidden?'Cover':'Lite'));
      const dest=origin!==document.body&&origin.getClientRects().length?origin:fallback;
      (dest.getClientRects().length?dest:$('cfMenu').getClientRects().length?$('cfMenu'):$('cfNearby')).focus({preventScroll:true});
    }
  });
  dlg.addEventListener('click',e=>{
    if(e.target!==dlg)return;
    const r=dlg.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
  });
  window.addEventListener('keydown',e=>{
    if(!dlg.open||$('epochs').open)return;
    e.stopImmediatePropagation();
    if(e.target===$('stPick')||e.ctrlKey||e.altKey||e.metaKey)return;
    const n={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:stops.length-1}[e.key];
    if(n!==undefined){e.preventDefault();go(n)}
  },true);
  let touch;
  $('stFrame').addEventListener('touchstart',e=>{
    touch=!e.target.closest('button')&&e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  $('stFrame').addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)go(current+(dx<0?1:-1));
    touch=null;
  },{passive:true});
  $('stLink').onclick=async()=>{
    const url=new URL(location.pathname,location.href);url.searchParams.set(route.key,stops[current].slug);
    const token=version;
    try{
      await navigator.clipboard.writeText(url.href);
      if(version!==token)return;
      const box=$('stToast');box.textContent='Ссылка скопирована';box.hidden=false;
      clearTimeout(toast);toast=setTimeout(()=>{box.hidden=true},2000);
    }catch{if(token===version)window.prompt('Скопируйте ссылку',url.href)}
  };
  const params=new URL(location.href).searchParams;
  if(!$('epochs').open)for(const entry of Object.values(routes)){
    const slug=params.get(entry.key);
    const start=entry.stops.findIndex(s=>s.slug===slug);
    if(start>=0){entry.open(start);break}
  }
})();
