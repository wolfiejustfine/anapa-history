const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{pathToFileURL}=require('url');
const base=path.resolve(process.argv[2]||'anapa-history'),dir=path.resolve(process.argv[3]||'qa/run'),mode=process.argv[4]||'story';
const main=pathToFileURL(path.join(base,'index.html')).href+'?gorgippia=heracles',lite=pathToFileURL(path.join(base,'gorgippia/lite.html')).href;
fs.mkdirSync(dir,{recursive:true});
const result={mode,errors:[],warnings:[],external:[],checks:[],requests:0};
const note=(...a)=>{console.log(...a);result.checks.push(a)};
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER||'chrome',args:mode==='fail'?['--disable-webgl']:[]});
 result.browser=b.version();
 const ctx=await b.newContext({offline:true,viewport:{width:1366,height:768},hasTouch:true,reducedMotion:['story','short','cold'].includes(mode)?'no-preference':'reduce'});
 const p=await ctx.newPage();p.setDefaultTimeout(8500);
 p.on('request',r=>{result.requests++;if(/^https?:/.test(r.url()))result.external.push(r.url())});
 p.on('pageerror',e=>result.errors.push(e.message));p.on('console',m=>{if(m.type()==='error')result.errors.push(m.text());if(m.type()==='warning')result.warnings.push(m.text().slice(0,200))});
 p.on('dialog',async d=>{result.errors.push('dialog');await d.dismiss()});
 await p.addInitScript(()=>{
   // Read only measurements at the public episode/atlas boundary.
   window.logG={times:{},years:[],writes:0};
   let controller;
   Object.defineProperty(window,'GStart',{configurable:true,set(fn){
     controller=adapter=>{
       if(!adapter)return fn(null);
       logG.resources=adapter.resources;
       const real=adapter.drawCity;
       adapter.drawCity=(t,y)=>{if(logG.years.at(-1)!==y)logG.years.push(y);return real(t,y)};
       const c=fn(adapter);
       const original=c.frame;
       c.frame=t=>{
         const k=document.querySelector('#gorgippia').dataset.stage;
         if(logG.measure===k)(logG.times[k]??=[]).push(t);
         original(t)
       };return c
     }
   },get(){return controller}});
   addEventListener('DOMContentLoaded',()=>{
     const el=document.querySelector('#scene3');
     if(el)new MutationObserver(a=>logG.writes+=a.length).observe(el,{attributes:true,attributeFilter:['width','height']})
   });
 });
 const wait=ms=>p.waitForTimeout(ms), $=s=>p.locator(s), a=k=>$('[data-act="'+k+'"]');
 const shot=async n=>{await wait(140);await p.screenshot({path:dir+'/'+n+'.jpg',quality:92,timeout:25000})};
 const go=async url=>{
   await p.goto(url,{waitUntil:'commit',timeout:45000});
   await $('#gorgippia[data-ready]').waitFor({timeout:50000});
   await wait(180);
   const times=await p.evaluate(()=>({fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,ready:performance.getEntriesByName('gorgippia-ready')[0]?.startTime,mode:document.querySelector('.gLite')?'lite':'3D'}));
   note('start',p.url().split('/').pop(),times);
 };
 const stage=async id=>{await $('#gorgippia[data-stage="'+id+'"]:not([aria-busy])').waitFor({timeout:15000});await wait(85)};
 const click=async k=>{await a(k).click();await wait(360)};
 const next=async id=>{await click('next');await stage(id)};
 const jump=async k=>{await $('#gMenu').click();await click('to-'+k);await stage(k)};
 const range=$('#gRange'),val=()=>range.inputValue();
 const years=async()=>{
   await click('timeline');
   for(let y of [1961,1974,1975,1977,1983]){
     await click('y'+y);assert.equal(await $('#gorgippia').getAttribute('data-year'),String(y));assert.equal(await a('y'+y).getAttribute('aria-pressed'),'true');
   }
   await shot('years');await p.keyboard.press('Escape');await wait(300);assert.equal(await $('#gorgippia').getAttribute('data-year'),'1975');
   note('A05',await p.evaluate(()=>logG.years));
   await click('refs');assert.equal(await $('#gDialog a').count(),7);await shot('sources');await $('#gClose').click();
   assert(await a('refs').evaluate(n=>document.activeElement===n));
 };
 const slide=async (start,end,vertical=false)=>{
   const {x,y,width:w,height:h}=await range.boundingBox();
   const pos=v=>vertical?[x+w/2,y+23+(h-46)*v]:[x+23+(w-46)*v,y+h/2];
   await p.mouse.move(...pos(start));await p.mouse.down();await p.mouse.move(...pos(end),{steps:10});await p.mouse.up();await wait(130)
 };
 const perf=async k=>p.evaluate(k=>{logG.measure=k;logG.writes=0},k);
 const stats=async k=>{
   const [frames,writes]=await p.evaluate(k=>{logG.measure='';return [logG.times[k],logG.writes]},k);
   const d=frames.slice(1).map((v,i)=>v-frames[i]).sort((a,b)=>a-b);
   note('frames',k,{n:d.length,median:d[Math.floor(d.length/2)],p95:d[Math.floor(d.length*.95)],writes});
 };
 const fit=async (name,save=true)=>{
   const r=await p.evaluate(()=>{
     let c=document.querySelector('#gCard'),r=c.getBoundingClientRect();
     const dims=[...document.querySelectorAll('#gorgippia button,#gRange')].map(e=>[e,e.getBoundingClientRect()]).filter(([e,b])=>b.width);
     return {screen:[innerWidth,innerHeight],overflow:document.documentElement.scrollWidth>innerWidth||c.scrollWidth>c.clientWidth,scroll:c.scrollHeight-c.clientHeight,
       tiny:dims.filter(([e,b])=>b.height<43.95||b.width<43.95).map(([e])=>e.innerText),
       clipped:dims.filter(([e,b])=>b.right>innerWidth+.5||b.left<-.5||b.bottom>innerHeight+.5||c.contains(e)&&b.bottom>r.bottom+.5).map(([e])=>e.innerText)}
   });
   if(r.overflow||r.tiny.length||r.clipped.length||r.scroll>1)note('fit',name,r);
   if(save)await shot(name)
 };
 const fast=async wrong=>{
   await next('street');await click(wrong?'museum':'street');await next('cut');await click('open');await next('wall');await click(wrong?'paint':'stone');await click('edge');
   assert(await $('#gLeaders').isVisible());await next('hall');await click('hint');await click(wrong?'bull':'cerberus');await next('return');await click('reveal');await stage('return')
 };
 try{
 if(mode==='starts'){
   for(let i=0;i<3;i++){
     await go(main);await stage('bay');await shot('start-'+i);
     assert(await a('next').isVisible());
     if(i!==2)await p.goto('about:blank');
   }
 }else if(mode==='cold'){
   await p.goto(main,{waitUntil:'commit'});await $('#gSpare').waitFor({timeout:15000});
   const start=await p.evaluate(()=>[performance.now(),performance.getEntriesByName('first-contentful-paint')[0]?.startTime,document.elementFromPoint(innerWidth-95,40)?.id]);
   const t=Date.now();await p.mouse.click(1366-95,40);await $('.gLite').waitFor({timeout:15000});await stage('bay');assert(p.url().includes('lite.html'));
   note('bypass',start,Date.now()-t);
 }else if(mode==='story'){
   await go(main);await stage('bay');assert(!await $('.gLite').count());assert(!p.url().includes('#'));
   await shot('bay');await perf('street');await next('street');await wait(3300);await stats('street');await shot('street');
   await click('street');await shot('street-answer');await next('cut');await wait(900);await shot('cut0');
   let v=0;
   for(const n of [.25,.55,.85,0,1]){await slide(v,n,true);assert.equal(+await val(),n);await shot('cut'+Math.round(n*100));v=n}
   await click('surface');await stage('cut');assert.equal(+await val(),0);await click('open');await stage('cut');
   await next('wall');await shot('wall');await click('stone');await slide(0,.5);assert.equal(+await val(),.5);await shot('partial');
   await slide(.5,1.15);assert.equal(await range.getAttribute('max'),'85');
   await slide(0,.76);assert.equal(+await val(),65);await shot('edge');await click('front');await stage('wall');assert.equal(+await val(),0);await shot('front');
   await perf('wall');await click('edge');await stage('wall');await stats('wall');await next('hall');await shot('hall');
   await click('hint');await click('cerberus');await shot('hall-answer');await next('return');await wait(850);await shot('return');
   await click('reveal');await shot('answer');await years();
   const t=Date.now();await a('next').click();await stage('bay');note('restart ms',Date.now()-t);
   await a('next').dblclick();await stage('street');await $('#gSources').click();await wait(430);await shot('pause');await p.keyboard.press('Escape');
   const other=await ctx.newPage();await other.bringToFront();await wait(300);await p.bringToFront();await other.close();await stage('street');assert(await a('museum').isVisible());
   await click('museum');await next('cut');await wait(920);await slide(0,1.35,true);assert.equal(+await val(),1);
   await next('wall');await click('paint');await click('edge');await stage('wall');await next('hall');await click('bull');await next('return');
   note('A02/A03/A04/A06','ok')
 }else if(mode==='fail'){
   await go(main+'&step=wall');assert(await $('.gLite').count());assert(!await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl2')));
   await click('stone');await click('edge');await next('hall');await click('bull');await next('return');note('no WebGL ok')
 }else if(mode==='short'){
   await go(main+'&step=wall&compare=mayak&street=1965&supsekh=survey#tour=30');await stage('wall');
   assert.equal(await $('dialog[open]').count(),0);assert(await a('stone').isVisible());
   const t=Date.now();await click('stone');await click('edge');await stage('wall');await next('hall');note('short ms',Date.now()-t);await click('cerberus');await next('return');await years();
   await jump('wall');await click('paint');await click('edge');await stage('wall');
   await p.evaluate(()=>{const gl=document.querySelector('#scene3').getContext('webgl2');gl.getExtension('WEBGL_lose_context').loseContext()});
   await $('.gLite').waitFor({timeout:15000});await stage('wall');assert(await $('#gLeaders').isVisible());await shot('loss');await next('hall');await wait(1400);await click('bull');await next('return');note('loss ok')
 }else if(mode==='lite'){
   await go(main+'&lite=1&step=invalid');assert(await $('.gLite').count());await stage('bay');assert.equal(await $('#scene3').count(),0);
   await fast(true);await years();await go(lite);await fast(false);await shot('lite');await next('bay');await jump('wall');await click('stone');await click('edge');await shot('lite-edge');note('lite ok')
 }else if(mode.startsWith('fit')){
   await go(mode==='fit-lite'?lite:main);
   const sizes=mode==='fit-lite'?[[360,740],[390,844],[844,390],[740,360]]:[[1440,900],[1366,768],[1024,768],[768,1024],[390,844],[360,740],[844,390],[740,360]];
   for(const [width,height] of sizes){
     const key=width+'-';
     await p.setViewportSize({width,height});await wait(180);
     await fit(key+'bay');
     await next('street');await fit(key+'street');
     await click('museum');await fit(key+'chosen');
     await next('cut');await click('open');await fit(key+'cut');
     await next('wall');await fit(key+'wall');
     await click('paint');await click('edge');await fit(key+'edge');
     await next('hall');await fit(key+'hall');await click('hint');await fit(key+'hint');await click('bull');await fit(key+'bull');
     await next('return');await fit(key+'return');await click('reveal');await fit(key+'answer');
     await a('next').tap();await stage('bay')
   }
   note('A08',sizes)
 }else if(mode==='loops'){
   await go(main);
   const mem=[];
   for(let i=0;i<10;i++){
     await fast(i%2);const start=Date.now();await a('next').tap();await stage('bay');
     assert.equal(await $('#gDialog').evaluate(e=>e.open),false);
     const m=await p.evaluate(()=>logG.resources());mem.push(m);note('cycle',i+1,Date.now()-start,m);
   }
   assert.deepEqual(mem[1],mem[9]);
   await $('#gMenu').click();await a('atlas').click({timeout:30000});await $('#cfExplore').waitFor({timeout:30000});
   await $('#cfExplore').click();await wait(700);
   assert(!await $('#gorgippia').count());await p.keyboard.press('ArrowDown');await wait(800);await shot('atlas');assert(await $('#globeA').isVisible());note('A10',p.url().split('/').pop())
 }else if(mode==='keys'){
   await go(main+'&step=unknown');
   const key=k=>p.keyboard.press(k);
   const activate=async action=>{
     for(let i=0;i<28;i++){
       if(await p.evaluate(()=>document.activeElement.dataset.act)===action){
         await key('Enter');await wait(140);return
       }
       await key('Tab')
     }
     throw Error('cannot focus '+action)
   };
   await key('ArrowRight');await stage('street');await activate('street');await key('ArrowRight');await stage('cut');
   await key('Shift+Tab');assert(await range.evaluate(n=>n===document.activeElement));
   await key('ArrowDown');assert.equal(await val(),'0.05');await key('End');await shot('focus');
   await activate('next');await activate('stone');await key('Shift+Tab');
   await key('End');assert.equal(await range.getAttribute('max'),'85');
   for(let i=0;i<9;i++)await key('ArrowRight');await stage('wall');assert.equal(await val(),'45');
   await activate('next');await activate('hint');await activate('cerberus');await activate('next');await stage('return');await activate('reveal');await activate('next');await stage('bay');note('A07 ok');
   await jump('cut');await click('open');await next('wall');await click('stone');
   const box=await $('#gDrag').boundingBox();
   const cdp=await ctx.newCDPSession(p);
   for(const [type,frac] of [['touchStart',.1],['touchMove',.83],['touchEnd',0],['touchStart',.1],['touchMove',.57],['touchEnd',0]]){
     await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:frac?[{x:box.x+box.width*frac,y:box.y+box.height/2}]:[]});await wait(90)
   }
   assert(await $('#gLeaders').isVisible());await shot('touch');note('touch ok');
   await $('#gMenu').tap();await a('lite').tap();await $('.gLite').waitFor();await stage('wall');assert(await $('#gLeaders').isVisible());note('manual lite ok')
 }else if(mode==='rotate'){
   await go(main+'&step=wall');await click('paint');await click('edge');
   for(const [width,height] of [[360,740],[740,360],[390,844],[844,390],[1366,768]]){
     await p.setViewportSize({width,height});await wait(300);await fit(width+'-edge');
     assert(await a('next').isVisible());
     assert.equal(+await val(),65);assert(await $('#gLeaders').isVisible());
   }
   await p.setViewportSize({width:740,height:360});await next('hall');await fit('740-hall');await click('hint');await fit('740-hint');
   await click('cerberus');await next('return');await fit('740-return');
   await p.setViewportSize({width:360,height:740});await fit('360-return');await click('reveal');await fit('360-answer');await a('next').tap();await stage('bay');
   await $('#gMenu').tap();await a('motion').tap();await p.keyboard.press('Escape');
   await jump('cut');await click('open');await stage('cut');await next('wall');await click('stone');await click('edge');await stage('wall');await click('front');await stage('wall');await click('reset');await stage('wall');
   assert.equal(+await val(),0);assert(!await a('next').count());await click('back');await stage('cut');assert.equal(+await val(),1);await click('back');await stage('street');
   note('rotate and back ok')
 }else if(mode==='pace'){
   await go(pathToFileURL(path.join(base,'01-Start.html')).href);
   const start=Date.now(),at=async sec=>wait(Math.max(1,start+sec*1000-Date.now()));
   await at(8);await next('street');await at(15);await click('street');await at(23);await next('cut');
   await at(30);await slide(0,.55,true);await at(35);await slide(.55,1,true);await at(40);await next('wall');
   await at(46);await click('stone');await at(50);await slide(0,1.08);await at(54);await slide(0,.76);await shot('pace-edge');
   await at(62);await next('hall');await at(68);await click('hint');await at(72);await click('cerberus');await at(77);await next('return');
   await at(85);await click('reveal');await at(90);await stage('return');note('pace ms',Date.now()-start);
   await go(pathToFileURL(path.join(base,'02-Wall.html')).href);await stage('wall');
   const wall=Date.now();
   await wait(4500);await click('stone');await wait(4000);await click('edge');await stage('wall');await wait(4500);await next('hall');note('wall to hall',Date.now()-wall);
   await go(pathToFileURL(path.join(base,'03-Lite.html')).href);await stage('bay');assert(await $('.gLite').count());
 }
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.external,[]);result.ok=true;
 }catch(e){result.failure=String(e.stack);console.error(e);await shot('failed').catch(()=>{});process.exitCode=1}
 finally{
 fs.writeFileSync(dir+'/'+mode+'.json',JSON.stringify(result,null,2));await b.close()
 }
})();