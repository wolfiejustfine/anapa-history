(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const root=$('museum'), guide=$('menu'),notes=$('notes'),photo=$('photo');
 const work=$('work'),input=$('control'),reveal=$('reveal'),slider=$('handle');
 const stages=['cut','light','stone','case','art','final'];
 const narrow=matchMedia('(orientation:portrait), (orientation:landscape) and (max-height:590px)');
 const clamp=(n,max=1)=>Math.max(0,Math.min(n,max));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const reference='22 мая 2025 года музей рассказал ещё об одном фрагменте из коллекции музея им. Е. Д. Фелицына. На нём изображены похищение коров Гериона и укрощение Цербера. Публикация не подтверждает, что фрагмент выставлен сегодня.';
 $('curator').textContent=reference;
 $('reduced').checked=motion.matches;
 motion.addEventListener('change',()=>{$('reduced').checked=motion.matches});
 const noMotion=()=>$('reduced').checked;
 const now=()=>performance.now();
 const announce=text=>{$('live').textContent=text};
 let s,view,queued=false,anim=null,pointer=null,photoURL,zoom=1,pan=null,opener;
 let artOK=true,previous={time:-500};
 function initial(scene){
   const i=stages.indexOf(scene);
   return {scene,p:i?1:0,e:i>=3?1:0,yaw:i>=3?65:0,x:.125,y:.31,zoom:0,
     hall:i>=3?1:0,opened:false,found:i>1,seen:i>2,f:scene==='final'?1:0,both:scene==='final'}
 }
 function request(){
   if(!queued){queued=true;requestAnimationFrame(frame)}
 }
 function frame(stamp){
   queued=false;
   if(!view)return;
   if(anim&&!document.hidden&&!document.querySelector('dialog[open]')){
     const a=anim;a.t+=a.last==null?0:Math.min(90,Math.max(0,stamp-a.last));a.last=stamp;
     const t=noMotion()?1:clamp(a.t/a.ms);
     a.fn(t*t*(3-2*t));
     if(t===1){anim=null;root.removeAttribute('aria-busy');a.end?.()}
     else request()
   }
   if(s.scene==='cut'){
     root.style.setProperty('--open',s.p);
     root.style.setProperty('--fly',s.zoom);
   }
   const marks=view.draw(s);
   const rect=view.art();
   $('labels').hidden=!(s.scene==='stone'&&s.yaw>=45&&marks);
   if(!$('labels').hidden){
     marks.forEach(([x,y],i)=>{
       const left=rect.left+rect.width*(i?.815:.21);
       const top=Math.max(rect.top+20,rect.top+rect.height*.095);
       const tag=$('tag'+i),line=$('l'+i),dot=$('p'+i);
       tag.style.left=left+'px';tag.style.top=top+'px';
       const k=clamp(left,innerWidth-tag.offsetWidth/2-9);
       tag.style.left=Math.max(k,tag.offsetWidth/2+9)+'px';
       const b=tag.getBoundingClientRect();
       for(const [a,d] of Object.entries({x1:b.left+b.width/2,y1:b.bottom-4,x2:x,y2:y}))line.setAttribute(a,d);
       dot.setAttribute('cx',x);dot.setAttribute('cy',y);
     })
   }
   if(!root.dataset.ready){
     $('intro').hidden=true;
     root.dataset.ready='true';performance.mark('museum-ready')
   }
 }
 function tween(ms,fn,end){
   if(noMotion()){fn(1);end?.();request();return}
   anim={ms,t:0,fn,end};root.setAttribute('aria-busy','true');request()
 }
 function stop(){
   anim=null;root.removeAttribute('aria-busy');s.zoom=0;
   if(s.scene==='case')s.hall=1;
   if(pointer)release(false);
   request()
 }
 function main(text,key='next'){
   $('advance').textContent=text;$('advance').dataset.do=key;
 }
 function secondary(text,key){
   $('second').hidden=!text;$('second').textContent=text;$('second').dataset.do=key;
 }
 function title(a,b=''){
   $('title').textContent=a;
   if(b){const em=document.createElement('em');em.textContent=b;$('title').append(' ',em)}
 }
 function copy(kicker,head,accent,lead){
   $('kicker').textContent=kicker;title(head,accent);$('lead').textContent=lead;$('lead').hidden=!lead
 }
 function ui(focus=false){
   const {scene}=s,isArt=scene==='art'||scene==='final',cut=scene==='cut',stone=scene==='stone';
   root.dataset.scene=scene;
   root.classList.toggle('open',s.opened);
   root.classList.toggle('both',s.both);
   root.classList.toggle('withArt',isArt);
   $('myths').hidden=!isArt;
   $('work').hidden=isArt;
   $('mapCredit').hidden=!cut||s.opened;
   $('back').hidden=cut&&!s.opened;
   $('notice').hidden=isArt;
   $('lesson').hidden=scene!=='final';
   $('beam').hidden=scene!=='light';
   $('notice').textContent=cut?'Учебный разрез · форма и глубина условны':
     scene==='light'?'Учебная модель · поиск светом условен':
     scene==='case'?'Учебный образец · условный орнамент и витрина':'Учебный образец · условный орнамент';
   slider.hidden=!cut&&!stone;
   slider.className=cut?'vertical':'horizontal';
   input.setAttribute('aria-orientation',cut?'vertical':'horizontal');
   input.setAttribute('aria-label',cut?'Разрез улицы':'Извлечь и повернуть камень');
   secondary('','');
   if(cut){
     if(s.opened){
       copy('Улица Горького · 1975','Склеп','Геракла','Строители рыли котлован и наткнулись на свод склепа II–III веков н. э.');
       main('Заглянуть внутрь','inside')
     }else{
       copy('Анапа · 1975 год','Под улицами','Анапы','Что скрывалось под улицей Горького?');
       main('Открыть разрез','open')
     }
   }else if(scene==='light'){
     copy('Склеп Геракла','Свет','в склепе',s.found?'В свете проступила роспись. Проведите лучом по её краю.':'Проведите лучом по кладке. Найдите роспись.');
     if(s.found)main('Как её сохранили?','method');else main('Найти роспись','find')
   }else if(stone){
     if(!s.seen){
       copy('Роспись на стене','Как спасти роспись,','если она часть стены?','Потяните камень вправо. Продолжайте движение, чтобы увидеть его край.');
       main('Показать край','edge');
     }else{
       copy('Спасение росписи','Вместе','с камнем','Специалисты выпилили роспись вместе с частью камня и передали фрагмент реставраторам.');
       main('В витрину','display');
       secondary(s.yaw>=45?'Вид спереди':'Показать край',s.yaw>=45?'front':'edge')
     }
   }else if(scene==='case'){
     copy('От образца к коллекции','Что на','подлиннике?','На одном из фрагментов сохранились два подвига Геракла.');
     main('Увидеть сюжеты','myths')
   }else if(scene==='art'){
     if(s.both){
       copy('По публикации музея · 22 мая 2025 года','Два подвига','', 'Музей рассказал ещё об одном фрагменте из коллекции музея им. Е. Д. Фелицына. На нём — оба подвига.');
       main('Слово экскурсоводу','finish');
       secondary(narrow.matches?'Первый сюжет':'Скрыть второй','first')
     }else{
       copy('По публикации музея · 22 мая 2025 года','Два подвига','',narrow.matches?'Листайте влево, чтобы увидеть второй сюжет.':'Сдвиньте завесу вправо. Что рядом с коровами Гериона?');
       main('Открыть второй сюжет','unveil')
     }
   }else{
     copy('Слово экскурсоводу','Что вы рассмотрели бы на подлиннике в первую очередь?','','');
     main('Начать заново','restart');secondary('Показать своё фото','photo')
   }
   if(isArt){
     $('reveal').hidden=scene==='final';
     $('mythCaption').textContent=artOK?'Современная иллюстрация двух мифов · Не копия фрески':'Два сюжета по описанию музея · иллюстрация недоступна';
   }
   refreshControls();request();
   if(focus)$('title').focus({preventScroll:true})
 }
 function refreshControls(){
   const cut=s.scene==='cut',n=cut?s.p:(s.e+s.yaw/85)/2;
   input.value=Math.round(100*n);
   slider.style.setProperty('--position',n);
   $('cue').textContent=cut?s.opened?'К поверхности':'Потяните вниз':s.e<1?'Извлеките вправо':'Поверните камень';
   input.setAttribute('aria-valuetext',cut?input.value+'%':s.e<1?'Извлечение '+Math.round(s.e*100)+'%':'Поворот '+Math.round(s.yaw)+'°');
   root.style.setProperty('--unveil',s.f);
   reveal.value=Math.round(s.f*100);
   reveal.setAttribute('aria-valuetext',s.f>=.98?'Оба подвига':Math.round(s.f*100)+'%');
   $('beam').style.left=(s.x*100)+'%';$('beam').style.top=(s.y*100)+'%';
 }
 function enter(scene,fromMenu=false){
   stop();
   const old=s;
   s=initial(scene);
   if(!fromMenu){
     if(scene==='stone'&&old.scene==='light'){s.x=old.x;s.y=old.y}
     if(scene==='cut'&&old.scene==='light'){s.p=1;s.opened=true}
     if(scene==='stone'&&old.scene==='case'){s.seen=true;s.e=1;s.yaw=65}
     if(scene==='art'&&old.scene==='final'){s.f=1;s.both=true}
     if(scene==='case'&&old.scene==='stone'){
       s.hall=0;s.yaw=old.yaw;s.e=1;
       tween(940,t=>s.hall=t)
     }
   }
   ui(true);
   if(!noMotion()&&['light','art','final'].includes(scene)){
     const el=scene==='light'?$('stage'):$('myths');
     el.animate([{opacity:.12},{opacity:1}],{duration:480,easing:'ease-out'})
   }
 }
 function adjust(v){
   v=clamp(v);
   if(s.scene==='cut'){
     s.p=v;
     if(s.opened!==(v>=.85)){
       s.opened=v>=.85;ui();if(s.opened)announce('Свод открыт. Загляните внутрь.')
     }
   }else if(s.scene==='stone'){
     s.e=clamp(2*v);s.yaw=clamp(2*v-1)*85;
     if(s.yaw>=45&&!s.seen){s.seen=true;ui();announce('Виден край. Роспись сохранили вместе с камнем.')}
     if(s.seen)secondary(s.yaw>=45?'Вид спереди':'Показать край',s.yaw>=45?'front':'edge')
   }else if(s.scene==='art'){
     s.f=v;
     if(s.both!==(v>=.98)){s.both=v>=.98;ui();if(s.both)announce('Второй сюжет — укрощение Цербера.')}
   }
   refreshControls();request()
 }
 function moveTo(target,ms=670){
   const from=s.scene==='cut'?s.p:s.scene==='art'?s.f:(s.e+s.yaw/85)/2;
   tween(ms,t=>adjust(from+(target-from)*t,false),()=>adjust(target,false))
 }
 function shine(x,y,detect){
   s.x=clamp(x);s.y=clamp(y);refreshControls();request();
   if(detect&&!s.found&&Math.abs(s.x-.5)<.145&&Math.abs(s.y-.5)<.135){
     s.found=true;ui();announce('Вы нашли роспись. Как её сохранили?')
   }
 }
 function forward(action){
   if(anim)return;
   switch(action){
    case 'open':moveTo(1,930);break;
    case 'inside':{
      const p=s.p;tween(1200,t=>{s.p=p+(1-p)*clamp(t*4);s.zoom=clamp((t-.05)/.95);refreshControls()},()=>enter('light'));break
    }
    case 'method':enter('stone');break;
    case 'find':{
      const {x,y}=s;
      tween(590,t=>shine(x+(.5-x)*t,y+(.5-y)*t,false),()=>shine(.5,.5,true));break
    }
    case 'edge':moveTo((1+65/85)/2,990);break;
    case 'front':moveTo(.5);break;
    case 'display':if(s.e<1){const initial=s.e;tween(550,t=>s.e=initial+(1-initial)*t,()=>enter('case'))}else enter('case');break;
    case 'myths':enter('art');break;
    case 'unveil':moveTo(1);break;
    case 'first':moveTo(0);break;
    case 'finish':enter('final');break;
    case 'restart':enter('cut',true);break;
    case 'photo':pick();break;
   }
 }
 function back(){
   if(anim)stop();
   if(s.scene==='cut')moveTo(0);
   else enter(stages[stages.indexOf(s.scene)-1])
 }
 $('back').onclick=back;
 // Touch browsers can suppress the compatibility click immediately after
 // sliding a curtain. Commit a stationary single-finger tap just once.
 for(const button of [$('advance'),$('second')]){
   let tap=null;
   button.addEventListener('touchstart',e=>{
     tap=e.touches.length===1?e.touches[0]:null
   },{passive:true});
   button.addEventListener('touchcancel',()=>tap=null);
   button.addEventListener('touchend',e=>{
     const start=tap,end=e.changedTouches[0];tap=null;
     if(!start||e.touches.length||start.identifier!==end.identifier)return;
     if(Math.hypot(start.clientX-end.clientX,start.clientY-end.clientY)>14)return;
     if(e.cancelable)e.preventDefault();
     if(!button.hidden&&now()-previous.time>230){
       previous={time:now(),x:end.clientX,y:end.clientY};
       forward(button.dataset.do)
     }
   },{passive:false})
 }
 for(const el of [$('advance'),$('second')])el.onclick=e=>{
   if(e.detail&&now()-previous.time<230&&Math.hypot(previous.x-e.clientX,previous.y-e.clientY)<16)return;
   previous={time:now(),x:e.clientX,y:e.clientY};forward(el.dataset.do)
 };
 function release(snap=true){
   if(!pointer)return;
   const {el,id}=pointer;pointer=null;
   if(snap&&s.scene==='light'&&s.found&&(Math.abs(s.x-.5)>.24||Math.abs(s.y-.5)>.2))shine(.5,.5,false);
   if(el.hasPointerCapture(id))el.releasePointerCapture(id);
   if(snap&&s.scene==='art'&&s.f!==0&&s.f!==1)moveTo(s.f>.4?1:0,240);
   if(snap&&s.scene==='cut'&&s.p>.94)adjust(1)
 }
 function gesture(e){
   if(s.scene==='light'){
     const r=$('object').getBoundingClientRect();shine((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true);
     return
   }
   if(!pointer||e.pointerId!==pointer.id)return;
   const {start,x,y,dist,kind}=pointer;
   if(kind==='light'||s.scene!==kind)return;
   const delta=kind==='cut'?e.clientY-y:(e.clientX-x)*(kind==='art'&&narrow.matches?-1:1);
   adjust(start+delta/dist);
 }
 for(const el of [work,$('picture')]){
   el.onpointerdown=e=>{
     if(!e.isPrimary||pointer||e.button!==0||!['cut','stone','light','art'].includes(s.scene))return;
     if(anim){if(s.zoom)return;stop()}
     e.preventDefault();
     const r=el.getBoundingClientRect(),kind=s.scene,c=slider.getBoundingClientRect();
     const onSlider=slider.contains(e.target);
     const start=kind==='cut'?s.p:kind==='art'?s.f:(s.e+s.yaw/85)/2;
     const dist=kind==='cut'?c.height-54:kind==='art'?r.width*(narrow.matches?.65:.5):onSlider?c.width-54:Math.max(118,r.width*.38);
     pointer={id:e.pointerId,x:e.clientX,y:e.clientY,start,dist,el,kind};
     el.setPointerCapture(e.pointerId);
     if(kind==='light')gesture(e)
   };
   el.onpointerleave=()=>{
     if(s.scene==='light'&&s.found&&!pointer&&!anim)shine(.5,.5,false)
   };
   el.onpointermove=e=>{
     if(s.scene==='light'&&!anim&&!pointer&&e.pointerType==='mouse'&&e.isPrimary)gesture(e);
     else if(pointer?.id===e.pointerId)gesture(e)
   };
   el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{if(pointer?.id===e.pointerId)release()};
 }
 for(const el of [input,reveal]){
   el.oninput=()=>{if(!anim&&!pointer)adjust(+el.value/100)};
   el.onkeydown=e=>{
     if(!['Home','End','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key))return;
     e.preventDefault();if(anim)return;
     const d=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
     adjust(e.key==='Home'?0:e.key==='End'?1:(+el.value+5*d)/100)
   }
 }

 // Dialogs are local to the presenter. Use one focus return point per layer.
 function openDialog(dialog){
   if(pointer)release(false);
   if(!document.querySelector('dialog[open]'))opener=document.activeElement;
   dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.close').focus()
 }
 function dismiss(dialog){
   if(dialog===photo)forget();
   dialog.close();
   if(anim)anim.last=null;
   if(!document.querySelector('dialog[open]'))opener?.focus({preventScroll:true});
   request()
 }
 for(const d of [guide,notes,photo]){
   d.querySelector('.close').onclick=()=>dismiss(d);
   d.oncancel=e=>{e.preventDefault();dismiss(d)}
 }
 $('guide').onclick=()=>openDialog(guide);
 $('sourceOpen').onclick=$('evidence').onclick=()=>openDialog(notes);
 for(const id of ['fresco','research','salashin','crypt']){
   const source=GStory.sources.find(n=>n.id===id);
   const link=document.createElement('a');
   link.href=source.url;link.textContent=source.title+' ↗';link.target='_blank';link.rel='noopener noreferrer';
   $('links').append(link)
 }
 guide.querySelectorAll('[data-jump]').forEach(n=>n.onclick=()=>{dismiss(guide);enter(n.dataset.jump,true)});
 function forget(){
   const img=$('local');
   img.onload=img.onerror=null;img.hidden=true;img.removeAttribute('src');
   if(photoURL)URL.revokeObjectURL(photoURL);
   photoURL=null;pan=null;zoom=1;$('file').value='';$('photoError').textContent='';
 }
 function pick(){forget();$('file').click()}
 guide.querySelector('.pick').onclick=pick;
 const scroller=$('scroll');
 function zoomTo(n){
   zoom=clamp(n-1,4)+1;
   const img=$('local');
   if(img.hidden)return;
   const w=scroller.clientWidth,h=scroller.clientHeight;
   const size=Math.min(w/img.naturalWidth,h/img.naturalHeight)*zoom;
   img.width=Math.round(img.naturalWidth*size);img.height=Math.round(img.naturalHeight*size);
   scroller.scrollTo((img.width-w)/2,(img.height-h)/2);
   $('minus').disabled=zoom===1;$('plus').disabled=zoom>=5
 }
 $('plus').onclick=()=>zoomTo(zoom+.75);$('minus').onclick=()=>zoomTo(zoom-.75);$('fit').onclick=()=>zoomTo(1);
 scroller.onpointerdown=e=>{
   if(!e.isPrimary||zoom===1)return;
   pan={x:e.clientX+scroller.scrollLeft,y:e.clientY+scroller.scrollTop,id:e.pointerId};
   scroller.setPointerCapture(e.pointerId)
 };
 scroller.onpointermove=e=>{if(pan?.id===e.pointerId)scroller.scrollTo(pan.x-e.clientX,pan.y-e.clientY)};
 scroller.onpointerup=scroller.onpointercancel=scroller.onlostpointercapture=()=>pan=null;
 $('file').onchange=()=>{
   const f=$('file').files[0];if(!f)return;
   forget();openDialog(photo);
   const error=()=>{forget();$('photoError').textContent='Не удалось открыть фото. Выберите JPEG, PNG или WebP.'};
   if(!['image/jpeg','image/webp','image/png'].includes(f.type))return error();
   const img=$('local');photoURL=URL.createObjectURL(f);
   img.onload=()=>{img.hidden=false;zoomTo(1)};img.onerror=error;img.src=photoURL;
 };
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
   if(photo.open){
     if(['+','='].includes(e.key))zoomTo(zoom+.75);
     if(e.key==='-')zoomTo(zoom-.75);
     if(e.key==='0')zoomTo(1);
     if(e.key.startsWith('Arrow'))scroller.scrollBy(({ArrowLeft:-80,ArrowRight:80})[e.key]||0,({ArrowUp:-80,ArrowDown:80})[e.key]||0);
     return
   }
   if(guide.open||notes.open||e.target.matches('input'))return;
   if(e.repeat&&['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();return}
   if(e.key==='ArrowRight'){e.preventDefault();forward($('advance').dataset.do)}
   if(e.key==='ArrowLeft'){e.preventDefault();back()}
 });
 window.addEventListener('pagehide',()=>{forget();if(photo.open)photo.close()});
 document.addEventListener('visibilitychange',()=>{if(anim)anim.last=null;release(false);request()});
 function resize(){
   release(false);if(photo.open)zoomTo(zoom);
   if(s.scene==='art'||s.scene==='final')ui();request()
 }
 window.addEventListener('resize',resize);
 new ResizeObserver(request).observe($('object'));
 for(const img of document.querySelectorAll('.half img')){
   img.onerror=()=>{artOK=false;root.classList.add('absent');$('mythCaption').textContent='Два сюжета по описанию музея · иллюстрация недоступна'};
   img.src='gorgippia/assets/myths.jpg'
 }
 s=initial('cut');
 // The opening image is an exact frame of the initial mesh. Give the
 // browser a paint opportunity with live gesture handlers before compiling GL.
 ui();
 performance.mark('museum-input');
 function startView(){
   view=window.MuseumView($,request);
   request()
 }
 function paintIntro(){
   requestAnimationFrame(()=>requestAnimationFrame(startView))
 }
 $('intro').decode().then(paintIntro,paintIntro)
})();