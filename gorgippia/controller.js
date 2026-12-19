window.GStart=function(adapter){
 'use strict';
 const story=window.GStory, stages=story.stages, ids=stages.map(s=>s.id);
 const params=new URLSearchParams(location.search);
 const lite=!adapter, root=document.getElementById('gorgippia');
 const fact=id=>story.facts.find(f=>f.id===id), $=id=>document.getElementById('g'+id);
 const city=()=>['bay','street','return'].includes(s.stage);
 const clamp=(n,max=1)=>Math.min(max,Math.max(0,+n||0));
 let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fresh(stage){
   return {stage,answers:{},cutProgress:ids.indexOf(stage)>2?1:0,cutSeen:ids.indexOf(stage)>2,
     extract:stage==='hall'?1:0,yaw:0,edgeSeen:false,hint:false,reveal:false};
 }
 let s=fresh(ids.includes(params.get('step'))?params.get('step'):'bay');
 if(lite&&params.has('resume')){
   stages.forEach(d=>{
     if(d.choices?.some(c=>c.id===params.get(d.id)))s.answers[d.id]=params.get(d.id);
   });
   s.cutProgress=clamp(params.get('p'));s.extract=clamp(params.get('e'));
   s.yaw=s.extract===1?clamp(params.get('y'),85):0;
   s.cutSeen=params.has('cutSeen');s.edgeSeen=params.has('edgeSeen');
   reduced=reduced||params.has('still');
 }
 function backup(){
   const q=new URLSearchParams({step:s.stage,resume:'1',...s.answers,p:s.cutProgress,e:s.extract,y:s.yaw});
   if(s.cutSeen)q.set('cutSeen','1');
   if(s.edgeSeen)q.set('edgeSeen','1');
   if(reduced)q.set('still','1');
   location.replace('gorgippia/lite.html?'+q);
 }
 if(!lite)document.getElementById('scene3').addEventListener('webglcontextlost',backup,{once:true});
 // Only static markup. All supplied labels, facts and choices use textContent.
 root.innerHTML=`
 <div id="gBackdrop"></div><div id="gFade"></div>
 <div id="gTop">
  <div id="gBrand"><svg width="37" height="37" viewBox="0 0 42 42" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M3 31h36M7 27v-6a14 14 0 0 1 28 0v6M13 27v-6a8 8 0 0 1 16 0v6M21 7v6M10 12l5 4m12 0 5-4M7 21h6m16 0h6M3 37h36"/></svg><span id="gHeading"></span></div>
  <div id="gNav"><button id="gSources">Источники</button><button id="gMenu">Показ <span aria-hidden="true">☰</span></button></div>
 </div>
 <div id="gWorkspace">
  <div id="gVisual">
   <div id="gFrame">
    <img id="gStill" alt=""><div id="gSubstitute" hidden><div>✳</div>Учебная схема</div>
    <div id="gLeaders" hidden><svg width="100%" height="100%"><g stroke="#fbf7ec" stroke-width="2" fill="#a74726">
      <line id="gLine0" x1="24%" y1="17%"/><circle id="gPoint0" r="5"/>
      <line id="gLine1" x1="80%" y1="17%"/><circle id="gPoint1" r="5"/>
    </g></svg><b>Каменная основа</b><b>Роспись</b></div>
    <div id="gDrag" hidden></div>
   </div>
   <div id="gTrack" hidden><span id="gTip"></span><input id="gRange" type="range" min="0"></div>
  </div>
  <section id="gCard" aria-labelledby="gTitle"><div id="gKicker"></div>
   <h1 id="gTitle" tabindex="-1"></h1><div id="gCopy"></div>
   <div id="gActions"></div>
  </section>
 </div>
 <div id="gPlace" hidden>Район нынешнего музея</div>
 <div id="gBottom"><div id="gMark"></div><div id="gCredit"></div></div>
 <div id="gLive" class="gSr" role="status" aria-live="polite"></div>
 <dialog id="gDialog" aria-labelledby="gPanelTitle"><div id="gHead"><h2 id="gPanelTitle"></h2><button id="gClose" aria-label="Закрыть">×</button></div><div id="gContent"></div></dialog>`;
 const frameBox=$('Frame'),range=$('Range'),dlg=$('Dialog'),copy=$('Copy'),actions=$('Actions');
 const put=(p,tag,text,cl='')=>{let n=document.createElement(tag);n.textContent=text;n.className=cl;p.append(n);return n};
 let model,overlay='',origin,locked=false,drag=null,anim=null,queued=false,year=1975;
 let serial=0,flight=s.stage==='bay'?0:1,zoom=0,hall=s.stage==='hall'?1:0;
 let lastClick={time:-500},focusOnPaint=false;
 const request=lite?()=>{if(!queued){queued=true;requestAnimationFrame(frame)}}:adapter.refresh;
 const value=()=>s.stage==='cut'?s.cutProgress:s.extract<1?s.extract:s.yaw;
 const announce=t=>{$('Live').textContent=t};
 function button(p,label,fn,cl='',key=''){
   const n=put(p,'button',label,cl);
   if(key)n.dataset.act=key;
   n.onclick=e=>{
     const now=performance.now(),last=lastClick;
     if(e.detail&&now-last.time<340&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<18)return;
     lastClick={x:e.clientX,y:e.clientY,time:now};
     if(!locked||dlg.open)fn();
   };return n
 }
 function cancel(){
   serial++;anim=null;locked=false;zoom=0;flight=s.stage==='bay'?0:1;hall=s.stage==='hall'?1:0;
   root.removeAttribute('aria-busy');root.classList.remove('gMove');
   $('Fade').getAnimations().forEach(x=>x.cancel());
   endDrag();
 }
 function run(ms,fn,done,block=true){
   const id=++serial;
   if(reduced||lite){fn(1);done?.();request();return}
   locked=block;
   if(block)root.setAttribute('aria-busy','true');
   anim={ms,id,fn,done,elapsed:0,stamp:null};request()
 }
 function still(el,url){
   if(el.getAttribute('src')===url)return;
   el.hidden=false;$('Substitute').hidden=true;el.src=url;
 }
 $('Still').onerror=()=>{$('Still').hidden=true;$('Substitute').hidden=false};
 function frame(now){
   queued=false;
   try{
     if(anim&&!overlay&&!document.hidden){
       const a=anim;
       a.elapsed+=a.stamp===null?0:Math.min(110,Math.max(0,now-a.stamp));a.stamp=now;
       const t=clamp(a.elapsed/a.ms);
       a.fn(t*t*(3-2*t));
       if(t>=1&&a.id===serial){
         locked=false;anim=null;root.removeAttribute('aria-busy');a.done?.()
       }
       if(anim)request();
     }
     let anchors;
     if(city()){
       let xy;
       if(lite){
         const file=s.stage==='bay'?'bay':'street';
         $('Backdrop').style.backgroundImage='url("assets/'+file+(innerHeight>innerWidth?'-p':'')+'.jpg")';

         const tall=innerHeight>innerWidth;
         const w=tall?860:1600,h=tall?1560:1000,scale=Math.max(innerWidth/w,innerHeight/h);
         xy=[innerWidth/2+((tall?509.57:661.10)-w/2)*scale,innerHeight/2+((tall?543.55:574.8)-h/2)*scale];
       }else xy=adapter.drawCity(flight,year);
       const show=flight===1&&s.stage!=='bay'&&(s.answers.street||s.stage==='return')&&innerWidth>550&&!(overlay==='timeline'&&year===1975);
       $('Place').hidden=!show;
       if(show){$('Place').style.left=xy[0]+'px';$('Place').style.top=xy[1]+'px'}
     }else{
       $('Place').hidden=true;
       if(lite){
         let name=s.stage==='cut'?'c'+Math.round(20*s.cutProgress):s.stage==='hall'?'hall':s.yaw>=2.5?'a'+Math.round(s.yaw/5):'w'+Math.round(8*s.extract);
         still($('Still'),'assets/'+name+'.webp');anchors=window.GAnchors[name];
       }else{
         model??=window.GExhibit(THREE);
         anchors=model.pose({...s,hall,zoom});
         adapter.drawExhibit(model,frameBox.getBoundingClientRect());
       }
     }
     $('Leaders').hidden=!(s.stage==='wall'&&s.yaw>=45&&anchors);
     if(!$('Leaders').hidden){
       [anchors.stone,anchors.paint].forEach(([x,y],j)=>{
         for(let [axis,v] of [['x',x],['y',y]]){
           $('Point'+j).setAttribute('c'+axis,v*100+'%');$('Line'+j).setAttribute(axis+'2',v*100+'%')
         }
       })
     }
     root.dataset.year=year;if(!root.dataset.ready){root.dataset.ready='true';performance.mark('gorgippia-ready')}
     if(focusOnPaint&&!dlg.open){focusOnPaint=false;$('Title').focus({preventScroll:true})}
   }catch(e){if(lite)throw e;console.warn('3D',e);backup()}
 }
 function next(){
   if(locked||overlay)return;
   const i=ids.indexOf(s.stage);
   if(stages[i].choices&&!s.answers[s.stage]||s.stage==='cut'&&!s.cutSeen||s.stage==='wall'&&!s.edgeSeen)return;
   if(s.stage==='return')return jump('bay');
   if(s.stage==='cut'){
     const p=s.cutProgress;
     run(890,t=>{s.cutProgress=p+(1-p)*Math.min(t*3,1);range.value=s.cutProgress;zoom=clamp((t-.24)/.76)},()=>enter('wall'));
   }else enter(ids[i+1]);
 }
 function prev(){if(!locked&&!overlay&&s.stage!=='bay')enter(ids[ids.indexOf(s.stage)-1],true)}
 function enter(stage,back=false){
   const from=s.stage;cancel();s.stage=stage;year=1975;
   if(stage==='wall'&&!back){s.extract=s.yaw=0;s.edgeSeen=false}
   zoom=0;flight=stage==='bay'?0:1;hall=stage==='hall'?1:0;
   render();
   if(from==='bay'&&stage==='street'&&!back){
     flight=0;run(2600,t=>flight=t,null,false)
   }else if(from==='wall'&&stage==='hall'&&!back){
     hall=0;run(1150,t=>hall=t)
   }else if(!reduced&&!lite&&['cut','return'].includes(stage)){
     $('Fade').className=stage==='cut'?'fromCity':'';
     $('Fade').animate([{opacity:1},{opacity:0}],{duration:860,easing:'ease-in-out'});
   }
 }
 function jump(stage){
   if(dlg.open)closePanel(false);
   cancel();s=fresh(stage);flight=stage==='bay'?0:1;hall=stage==='hall'?1:0;year=1975;render()
 }
 function answer(id){
   const d=stages[ids.indexOf(s.stage)];
   if(s.answers[s.stage])return;
   s.answers[s.stage]=id;
   const c=d.choices.find(c=>c.id===id);
   render();announce(c.feedback)
 }
 function render(){
   const stage=s.stage,i=ids.indexOf(stage),d=stages[i],chosen=s.answers[stage];
   root.dataset.stage=stage;root.classList.toggle('gCity',city());root.classList.toggle('gLite',lite);
   $('Heading').textContent=stage==='bay'?'Анапа сквозь время / История 01':'0'+(i+1)+' / 06   ·   '+(stage==='street'?'Два места':d.label);
   $('Mark').textContent=city()?'Историческая реконструкция · '+year:stage==='cut'?story.visuals.section:story.visuals.panel;
   $('Credit').textContent=city()?'Основа по материалам 1973 года. Облик застройки условный.\n© OpenStreetMap · OpenFreeMap · Terrain Tiles':stage==='hall'?story.visuals.gallery:'Анапа сквозь время / История 01';
   $('Card').scrollTop=0;copy.replaceChildren();
   $('Kicker').textContent=stage==='bay'?d.label:stage==='street'?'Анапа · 1975':stage==='cut'?'Учебный разрез':stage==='wall'?'Сохранение росписи':stage==='hall'?'По публикации музея · 22 мая 2025 года':'Анапа · 1975';
   $('Title').textContent=stage==='bay'?story.title:stage==='street'||stage==='wall'&&!chosen?d.prompt:stage==='wall'?'Вместе с камнем':d.label;
   if(stage==='bay'){
     put(copy,'div',story.subtitle,'gSubtitle');put(copy,'p',d.prompt);
   }else if(stage==='cut'){
     put(copy,'p','Потяни вниз, чтобы открыть разрез.');put(copy,'p','Остановись, когда увидишь каменный свод.','gNote');
   }else if(stage==='return'){
     if(!s.reveal)put(copy,'p','На какой улице нашли склеп? Почему вместе с росписью перенесли часть камня?');
     if(s.reveal)put(copy,'p','Склеп нашли на улице Горького. Камень служит опорой для росписи, поэтому их сохранили вместе.','gAnswer');
     else button(copy,'Показать ответ',()=>{s.reveal=true;render();announce(copy.innerText)},'gMinor','reveal');
     put(copy,'div','Улица Горького · место находки','gSite');
     put(copy,'div','Набережная · музей','gSite');
     put(copy,'p',fact('anniversary').text+' · 1977–2027','gNote');
   }else if(chosen){
     const c=d.choices.find(c=>c.id===chosen);
     put(copy,'div','Выбрано · '+c.label,'gChoice');
     if(stage==='street'){
       put(copy,'p',c.feedback);put(copy,'div','Улица Горького · место находки','gSite');put(copy,'div','Набережная · район нынешнего музея','gSite')
     }else if(stage==='wall'){
       put(copy,'p',chosen==='stone'?'Специалисты выпилили роспись вместе с частью камня. Затем фрагмент передали реставраторам.':'В этом случае роспись выпилили вместе с частью камня. Посмотри на край.','gAnswer');
       put(copy,'p','','gNote').id='gInstruction';
     }else{
       put(copy,'p',chosen==='bull'?'Рядом с коровами Гериона изображён Цербер. Два подвига — похищение коров Гериона и укрощение Цербера.':fact('twoLabours').text);
       put(copy,'p',fact('blocks').text,'gNote')
     }
   }else{
     if(stage==='hall'){
       put(copy,'p',d.prompt);
       const hint=button(copy,'Подсказка',()=>{s.hint=true;hint.replaceWith(put(copy,'p',d.hint,'gNote'));announce(d.hint)},'gMinor','hint');
       if(s.hint)hint.replaceWith(put(copy,'p',d.hint,'gNote'))
     }
     d.choices.forEach((c,j)=>{
       const n=button(copy,c.label,()=>answer(c.id),'gOption',c.id);
       n.prepend(put(document.createDocumentFragment(),'b','АБ'[j]))
     })
   }
   $('Track').hidden=!(stage==='cut'||stage==='wall'&&chosen);
   $('Drag').hidden=stage!=='wall'||!chosen;
   $('Still').hidden=!lite||city();
   controls();focusOnPaint=true;request()
 }
 function controls(){
   const d=stages[ids.indexOf(s.stage)],wall=s.stage==='wall',cut=s.stage==='cut';
   actions.replaceChildren();
   const main=(t,fn,k)=>button(actions,t+'  →',fn,'gPrimary',k);
   if(cut||wall&&s.answers.wall){
     const turn=wall&&s.extract===1;
     range.max=turn?85:1;range.step=turn?5:.05;range.value=value();
     range.setAttribute('aria-orientation',cut?'vertical':'horizontal');
     range.setAttribute('aria-label',cut?'Глубина разреза':turn?'Поворот фрагмента':'Извлечение фрагмента');
     $('Tip').textContent=cut?'↕':turn?'↔ Поверни':'Вытяни →';
     $('Track').className=cut?'vertical':'horizontal';
     if(wall)$('Instruction').textContent=turn?(s.edgeSeen?(s.answers.wall==='paint'?'Камень служит опорой для росписи. Фрагмент передали реставраторам.':'Сбоку видны тонкий слой росписи и каменная основа.'):'Поверни фрагмент вправо и посмотри на край.'):'Потяни вправо, чтобы вынуть фрагмент.';
     const ready=cut?s.cutSeen:s.edgeSeen;
     if(ready)main(d.cta,next,'next');
     if(!ready||cut&&s.cutProgress<.85||wall&&s.yaw<45){
       const key=cut?'open':'edge';
       if(ready)button(actions,d.alternative,()=>auto(key),'gMinor',key);
       else main(d.alternative,()=>auto(key),key);
     }
     if(cut&&s.cutProgress>0)button(actions,'К поверхности',()=>auto('surface'),'gMinor','surface');
     if(turn)button(actions,s.yaw?'Вид спереди':'В стену',()=>auto(s.yaw?'front':'reset'),'gMinor',s.yaw?'front':'reset');
     sync()
   }else if(s.stage==='return'){
     button(actions,'Как создавали заповедник',()=>panel('timeline'),'gMinor','timeline');
     button(actions,'Основания и источники',()=>panel('sources'),'gMinor','refs');
     main(d.cta,next,'next')
   }else if(!d.choices||s.answers[s.stage])main(d.cta,next,'next');
   if(s.stage!=='bay')button(actions,'← Назад',prev,'gBack','back')
 }
 function sync(){
   const cut=s.stage==='cut',turn=!cut&&s.extract===1;
   range.setAttribute('aria-valuetext',turn?s.yaw+'°':Math.round(100*value())+'%');
   if(cut&&s.cutProgress>=.85&&!s.cutSeen){s.cutSeen=true;announce('Разрез открыт. Можно рассмотреть стену.')}
   if(!cut&&s.yaw>=45&&!s.edgeSeen){s.edgeSeen=true;announce('Край виден. Роспись и каменная основа.')}
 }

 function auto(action){
   const e=s.extract,y=s.yaw,p=s.cutProgress;
   run(action==='edge'?1100:760,t=>{
     if(action==='open'||action==='surface')s.cutProgress=p+((action==='open'?1:0)-p)*t;
     if(action==='edge'){
       s.extract=e+(1-e)*clamp(t*2.15);
       s.yaw=y+(65-y)*clamp(e===1?t:(t-.48)/.52)
     }
     if(action==='front')s.yaw=y*(1-t);
     if(action==='reset'){s.extract=1-t;s.edgeSeen=false}
     if(s.stage==='wall'&&s.extract===1){range.max=85;range.step=5}
     if(action==='reset'){range.max=1;range.step=.05}
     range.value=value();sync()
   },()=>{controls();range.focus({preventScroll:true})})
 }
 function adjust(kind,n){
   if(kind==='cut')s.cutProgress=clamp(n);
   if(kind==='out'){s.extract=clamp(n);s.yaw=0}
   if(kind==='turn')s.yaw=clamp(Math.round(n),85);
   sync();request();
   if(!drag)controls()
 }
 function mode(){return s.stage==='cut'?'cut':s.extract===1?'turn':'out'}
 function endDrag(){
   if(!drag)return;
   const d=drag;drag=null;
   if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id);
   if(d.kind==='cut'&&(value()<.09||value()>.91))s.cutProgress=Math.round(value());
   controls();request()
 }
 // One pointer owns a gesture, even outside the thumb or after a resize.
 for(const el of [range,$('Drag')]){
   el.onpointerdown=e=>{
     if(drag||locked||e.button!==0||!e.isPrimary){e.preventDefault();return}
     drag={el,id:e.pointerId,x:e.clientX,kind:mode(),initial:value()};
     el.setPointerCapture(e.pointerId)
   };
   el.onpointermove=e=>{
     if(el===range||!drag||drag.id!==e.pointerId||drag.el!==el)return;
     const dx=(e.clientX-drag.x)/(el.clientWidth*.55);
     adjust(drag.kind,drag.initial+dx*(drag.kind==='turn'?85:1));
   };
   el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{if(drag?.id===e.pointerId)endDrag()};
 }
 range.oninput=()=>{if(!locked)adjust(drag?.kind||mode(),Number(range.value))};
 range.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();if(locked||drag)return;
   const dir=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;
   adjust(mode(),e.key==='Home'?0:e.key==='End'?Number(range.max):Math.round((value()+dir*Number(range.step))*100)/100)
 };
 function closePanel(restore=true){
   dlg.close();overlay='';year=1975;
   if(anim)anim.stamp=null;
   $('Fade').getAnimations().forEach(x=>x.play());
   if(restore)origin?.focus({preventScroll:true});
   $('Mark').textContent=city()?'Историческая реконструкция · 1975':$('Mark').textContent;
   request()
 }
 function panel(kind){
   endDrag();
   if(!dlg.open)origin=document.activeElement;
   overlay=kind;dlg.dataset.kind=kind;
   $('Fade').getAnimations().forEach(x=>x.pause());
   const c=$('Content');c.replaceChildren();
   $('PanelTitle').textContent=({sources:'Основания и источники',timeline:'Как создавали заповедник',presenter:'Показ'})[kind];
   if(kind==='presenter'){
     for(const [stage,label] of Object.entries({street:'К городу',cut:'К разрезу',wall:'К стене',hall:'К витрине',return:'Финал',bay:'Сначала'}))
       button(c,label,()=>jump(stage),'','to-'+stage);
     const still=button(c,'Без движения',()=>{reduced=!reduced;still.setAttribute('aria-pressed',String(reduced));if(reduced&&anim)anim.elapsed=anim.ms},'','motion');
     still.setAttribute('aria-pressed',String(reduced));
     button(c,'Источники',()=>panel('sources'),'','sources');
     if(!lite)button(c,'Упрощённый вид',backup,'','lite');
     else button(c,'Открыть в 3D',()=>location.assign('../index.html?gorgippia=heracles&step='+s.stage));
     button(c,'Минутный показ',()=>location.assign((lite?'../':'')+'00-Museum.html'),'','museum');
     button(c,'Вернуться в атлас',()=>location.assign((lite?'../':'')+'index.html'),'','atlas');
   }else if(kind==='timeline'){
     const row=put(c,'div','','gYears'),body=put(c,'p',''),note=put(c,'p','','gNote');
     function date(f){
       year=f.year;body.textContent=f.text;announce(f.text);
       note.textContent=year===1975?'Улица Горького · место находки. Точный участок не отмечен.':'Район нынешнего музея · Набережная';
       $('Mark').textContent='Историческая реконструкция · '+year;
       for(const n of row.children)n.setAttribute('aria-pressed',String(n.textContent===String(year)));
       request()
     }
     story.chronology.map(fact).forEach(f=>button(row,f.year,()=>date(f),'','y'+f.year));
     date(fact('excavation'));
   }else{
     const primary=s.stage==='hall'||s.stage==='wall'?'fresco':s.stage==='return'?'reserve':'research';
     put(c,'h3','Что известно');
     put(c,'p',fact(stages[ids.indexOf(s.stage)].facts[0]).text);
     put(c,'h3','Что показано условно');
     put(c,'p','Разрез, глубина, объём, контуры, цвета и орнамент — учебная модель. Извлечение поясняет принцип сохранения основы. Месяц находки требует сверки.');
     put(c,'h3','Откуда это известно');
     put(c,'p','Анапский археологический музей · ссылки требуют сети','gNote');
     [...story.sources].sort((a,b)=>Number(b.id===primary)-Number(a.id===primary)).forEach(src=>{
       const a=put(c,'a',src.title+' ↗');a.href=src.url;a.target='_blank';a.rel='noopener noreferrer';
     });
     put(c,'p','Склеп II–III веков н. э. назван по сюжетам росписи. «Золотой склеп» — другой объект. Показ 2025 года описан по публикации. Наличие фрагмента сегодня нужно уточнить.');
     put(c,'p',story.identity+' · '+story.notice+'. Карта © OpenStreetMap · OpenFreeMap · Terrain Tiles. Three.js.','gNote')
   }
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;$('Close').focus();request()
 }
 $('Sources').onclick=()=>panel('sources');$('Menu').onclick=()=>panel('presenter');
 $('Close').onclick=()=>closePanel();dlg.oncancel=e=>{e.preventDefault();closePanel()};
 window.addEventListener('keydown',e=>{
   if(overlay||e.target===range||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.repeat&&['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();return}
   if(e.key==='ArrowRight'){e.preventDefault();next()}
   if(e.key==='ArrowLeft'){e.preventDefault();prev()}
 },true);
 document.addEventListener('visibilitychange',()=>{endDrag();if(anim)anim.stamp=null;request()});
 window.addEventListener('resize',()=>{endDrag();request()});
 new ResizeObserver(request).observe(frameBox);
 render();
 return {frame}
};
