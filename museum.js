/* Interpret the local catalogue without assigning numerical confidence to reconstructions. */
anapaWeb.museum=(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 function add(parent,tag,text='',cls=''){
  const el=document.createElement(tag);el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);return el
 }
 const http=u=>typeof u==='string'&&/^https?:\/\//i.test(u);
 const links=e=>(e?.urls||[]).filter(http);
 const flag=e=>!!e?.review;
 const span=e=>e&&(+e.through>e.year||/[≈~/?–]/.test(String(e.date)));
 const date=e=>String(e.date||e.year).replace(/^(\d{4})\/(\d{4})$/,'$1–$2').replace(/^(\d{4})-(\d{2})-(\d{2})$/,'$3.$2.$1');
 function markEvent(node,e){
  const review=flag(e),range=span(e);
  const text=[date(e),review?'Требует сверки':range?'Приблизительная датировка':links(e).length?'Есть источник':'Без ссылки'];
  add(node,'div',text.join('  ·  '),'entryStamp '+(review||range?'uncertain':links(e).length?'cited':'unknown'))
 }
 const catalogue=new Map([...anapaWeb.history.items,...anapaWeb.history.early].map(a=>[a.id,a]));
 function evidence({panel,item,year,events=[],photo=false,base=false,area=false}){
  const title=panel.querySelector('h2');
  if(!title||panel.querySelector('.evidence'))return;
  const rec=catalogue.get(item.site)||catalogue.get(item.id);
  const linked=[...new Set(events.filter(e=>e&&e.year<=year))].sort((a,b)=>b.year-a.year);
  const entry=linked[0],specific=linked.filter(e=>e.year===entry?.year);
  const pending=specific.some(flag),range=specific.some(span);
  const ref=specific.some(e=>links(e).length);
  const modern=item.basis==='Современный контур'&&item.osmWay;
  const rough=area||item.areaOnly||item.anchor||item.more?.[0]?.approximateAddress||rec?.location_class==='area';
  const address=!rough&&rec?.location_class==='address';
  const position=modern?'Контур':address?'Адрес':rough?'Район':'Ориентир';
  const label=pending?'Сверить':range?'Период':ref?'Источник':entry?'Без ссылки':'Нет записи';
  const box=add(panel,'details','','evidence');
  title.after(box);
  const summary=add(box,'summary');
  summary.setAttribute('aria-label','Основания реконструкции. Хроника — '+label+'. Место — '+position+'. Вид — условный.');
  function tag(name,value,cls){
   const el=add(summary,'span','','evidenceTag '+cls);add(el,'small',name);add(el,'b',value)
  }
  tag('Хроника',label,pending||range?'uncertain':ref?'cited':'unknown');
  tag('Место',position,modern||address?'located':'uncertain');
  tag('Облик','Условно','modelled');
  const body=add(box,'div','','evidenceBody');
  add(body,'h3','Основания реконструкции');
  if(entry){
   add(body,'p',entry.year===year?'События выбранного года':'Последние записи к '+year+' году');
   for(const e of specific){
    const row=add(body,'div','','evidenceRow');
    add(row,'b',date(e)+' · '+e.title);
    if(flag(e))add(row,'span',typeof e.review==='string'?e.review:'Запись требует сверки.','uncertain');
    else if(span(e))add(row,'span','Датировка приблизительная или охватывает несколько лет.','uncertain');
    const url=links(e)[0];
    if(url){
     const a=add(row,'a','Открыть источник ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
    }else add(row,'span','У этой записи нет ссылки на источник.')
   }
  }else{
   add(body,'p','До выбранного года включительно нет связанной записи в хронике. Год на карте обозначает время показа сцены.')
  }
  add(body,'p',modern?'Использован современный контур здания. Исторический контур мог отличаться.':address?
   'Место привязано по адресу или современным координатам. Границы исторического здания могут отличаться.':rough?
   'Известен примерный район. Точка на карте не указывает точное положение объекта.':
   'Для размещения выбран ориентир. Точность исторических координат не установлена.');
  add(body,'p',photo?'В карточке есть архивный материал. Снимок может относиться к другому времени. Цвета, размеры и детали 3D-модели условны.':
   'Внешний вид в 3D воссоздан приблизительно. Наличие ссылки в хронике не подтверждает каждую деталь модели.');
  if(base&&item.undated)add(body,'p','Годы существования объекта не установлены.');
  box.addEventListener('toggle',()=>{
   if(box.open&&box.isConnected&&summary.getBoundingClientRect().bottom>$('panelA').getBoundingClientRect().bottom-55)
    $('panelA').scrollTop+=summary.getBoundingClientRect().top-$('panelA').getBoundingClientRect().top-50
  })
 }
 function timeline({events,choose,stop}){
  const start=1892,end=1991;
  const slider=$('sliderA'),yearBtn=$('yearA'),tip=$('yearTip'),track=$('chronicleBars');
  const picker=$('yearPicker'),grid=$('calendarYears');
  const years=Array.from({length:end-start+1},(_,i)=>start+i);
  const rows=years.map(()=>[]);
  for(const entry of events)if(rows[entry.year-start])rows[entry.year-start].push(entry);
  const max=Math.max(1,...rows.map(r=>r.length));
  let active=0,display=0,timer;
  const word=n=>n%100>=11&&n%100<=14?'записей':n%10===1?'запись':n%10>=2&&n%10<=4?'записи':'записей';
  const summary=y=>{
   const n=rows[y-start].length;
   return y+'  ·  '+(n?n+' '+word(n):'нет записей')
  };
  function preview(node,y){
   const es=rows[y-start],e=es[0];
   node.replaceChildren();
   add(node,'b',summary(y));add(node,'span',e?((flag(e)?'Требует сверки · ':span(e)?'Период · ':'')+e.title):'Этот год можно открыть на карте')
  }
  const buttons=years.map((y,i)=>{
   const count=rows[i].length;
   const h=Math.round(Math.sqrt(count/max)*100);
   const bar=add(track,'i');bar.style.height=h+'%';
   const b=add(grid,'button',String(y));b.type='button';
   b.setAttribute('aria-label',summary(y));
   b.style.setProperty('--volume',h+'%');
   b.tabIndex=-1;
   b.onpointerenter=()=>preview($('yearHint'),y);
   b.onfocus=()=>{
    const old=grid.querySelector('[tabindex="0"]');
    if(old)old.tabIndex=-1;
    b.tabIndex=0;preview($('yearHint'),y)
   };
   b.onclick=()=>{picker.close();choose(y)};
   return b
  });
  function hide(){clearTimeout(timer);tip.hidden=true}
  function hint(y){
   if(!rows[y-start])return;
   clearTimeout(timer);
   if(tip.hidden||display!==y)preview(tip,y);
   display=y;
   tip.hidden=false;
   const s=slider.getBoundingClientRect(),dock=$('timeA').getBoundingClientRect();
   const x=s.left-dock.left+9+(s.width-18)*(y-start)/(end-start),edge=tip.offsetWidth/2+5;
   tip.style.left=Math.max(edge,Math.min(x,dock.width-edge))+'px'
  }
  function update(y){
   if(!rows[y-start])return;
   if(active){
    track.children[active-start].classList.remove('now');
    buttons[active-start].removeAttribute('aria-current')
   }
   active=y;track.children[y-start].classList.add('now');
   buttons[y-start].setAttribute('aria-current','date');
   yearBtn.textContent=y;yearBtn.setAttribute('aria-label','Выбрать год. Сейчас '+y);
   slider.value=y;slider.setAttribute('aria-valuetext',summary(y));
   $('scaleA').style.setProperty('--progress',((y-start)/(end-start)*100)+'%');
   $('eventsA').textContent='События · '+rows[y-start].length;
   $('backA').disabled=y===start;$('nextA').disabled=y===end;
   if(!tip.hidden&&document.activeElement===slider)hint(y)
  }
  slider.addEventListener('pointermove',e=>{
   if(e.buttons||e.pointerType==='touch')return;
   const r=slider.getBoundingClientRect();
   hint(Math.max(start,Math.min(end,start+Math.round((e.clientX-r.left-9)/(r.width-18)*(end-start)))))
  });
  slider.addEventListener('input',()=>{hint(slider.valueAsNumber);timer=setTimeout(hide,1600)});
  for(const ev of ['pointerleave','pointercancel','blur'])slider.addEventListener(ev,hide);
  yearBtn.onclick=()=>{
   hide();stop();
   const b=buttons[active-start];
   const last=grid.querySelector('[tabindex="0"]');
   if(last)last.tabIndex=-1;
   b.tabIndex=0;
   picker.showModal();b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'});preview($('yearHint'),active)
  };
  $('closeYears').onclick=()=>picker.close();
  grid.onpointerleave=()=>preview($('yearHint'),grid.contains(document.activeElement)?Number(document.activeElement.textContent):active);
  picker.addEventListener('keydown',e=>{
   e.stopPropagation();
   const i=buttons.indexOf(e.target);if(i<0)return;
   const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
   const n={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols,Home:0,End:buttons.length-1}[e.key];
   if(n!==undefined){e.preventDefault();buttons[Math.max(0,Math.min(n,buttons.length-1))].focus()}
  });
  picker.addEventListener('click',e=>{
   if(e.target!==picker)return;
   const b=picker.getBoundingClientRect();
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)picker.close()
  });
  return {update}
 }
 return {timeline,evidence,markEvent}
})();
