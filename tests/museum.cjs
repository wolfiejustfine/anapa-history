const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const base=path.resolve(process.argv[2]||'anapa-history'),dir=path.resolve(process.argv[3]||'qa-v2/test'),mode=process.argv[4]||'touch';
const url=pathToFileURL(path.join(base,'00-Museum.html')).href;
const report={mode,entry:url,checks:[],errors:[],external:[],warnings:[]},note=(...args)=>{console.log(...args);report.checks.push(args)};
fs.mkdirSync(dir,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER||'chrome',args:mode==='fallback'?['--disable-webgl']:[]});
 report.browser=b.version();
 const context=await b.newContext({hasTouch:true,viewport:{width:1366,height:768},offline:true,reducedMotion:['pace','mouse'].includes(mode)?'no-preference':'reduce'});
 const p=await context.newPage();p.setDefaultTimeout(7500);
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());if(m.type()==='warning')report.warnings.push(m.text().slice(0,120))});
 const requests=new Set();
 p.on('request',r=>{requests.add(r.url().split('/').pop());if(/^https?:/.test(r.url()))report.external.push(r.url())});
 const cdp=await context.newCDPSession(p);
 const $=sel=>p.locator(sel),wait=ms=>p.waitForTimeout(ms);
 const idle=async()=>{await $('#museum[data-ready]:not([aria-busy])').waitFor({timeout:15000});await wait(55)};
 const shot=async n=>{await wait(90);await p.screenshot({path:dir+'/'+n+'.jpg',quality:94})};
 const current=async n=>assert.equal(await $('#museum').getAttribute('data-scene'),n);
 const action=async n=>assert.equal(await $('#advance').getAttribute('data-do'),n);
 const press=async(sel='#advance')=>{await $(sel).click();await idle()};
 const click=async n=>{await action(n);await wait(240);await press()};
 const jump=async s=>{await press('#guide');await press('[data-jump='+s+']');await current(s)};
 const size=async(width,height)=>{await p.setViewportSize({width,height});await wait(160)};
 const key=async k=>{await p.keyboard.press(k);await idle()};
 const move=async(sel,from,to,touch=true)=>{
   const {x,y,width:w,height:h}=await $(sel).boundingBox();
   const pos=t=>[x+w*(from[0]+t*(to[0]-from[0])),y+h*(from[1]+t*(to[1]-from[1]))];
   if(touch){
     for(let i=0;i<14;i++){
       let [u,v]=pos(Math.min(1,i/12));
       await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===13?'touchEnd':'touchMove',touchPoints:i===13?[]:[{x:u,y:v}]});
     }
   }else{
     await p.mouse.move(...pos(0));await p.mouse.down();await p.mouse.move(...pos(1),{steps:13});await p.mouse.up()
   }
   await idle()
 };
 async function go(){
   await p.goto(url);await idle();await wait(260);
   const times=await p.evaluate(()=>({
     first:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
     ready:performance.getEntriesByName('museum-ready')[0].startTime,
     gl:!document.querySelector('#model').hidden,requested:performance.getEntriesByType('resource').map(e=>e.name.split('/').pop())
   }));
   times.requested=[...requests];note('start',times);assert(!times.requested.some(x=>/^(anapa|history|urban)\.js/.test(x)));
   assert.equal(times.gl,mode!=='fallback')
 }
 async function fit(n){
   const issues=await p.evaluate(()=>{
     const bad=[],rect=el=>el.getBoundingClientRect();
     const scene=document.querySelector('#museum').dataset.scene;
     for(const el of document.querySelectorAll('main button,main a,#title,#lead,#notice,#mythCaption,#cue,#kicker,#picture,#labels span')){
       const r=rect(el);if(!r.width)continue;
       if(r.left<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51||r.top<-.51||el.matches('button,a')&&(r.width<44||r.height<44))bad.push([el.id,'bounds',r.toJSON()]);
     }
     if(['art','final'].includes(scene))for(const span of document.querySelectorAll('.half span')){
       const h=rect(span.parentElement),s=rect(span);if(s.left<h.left-1||s.right>h.right+1||s.width<span.scrollWidth-1)bad.push([span.innerText,'label',s.width,h.width]);
     }
     const w=rect(document.getElementById('words')),f=rect(document.querySelector('footer'));
     if(w.bottom>f.top+1)bad.push(['text',w.bottom,f.top]);
     return bad
   });
   if(issues.length)note('layout issue',n,issues);
   await shot(n)
 }
 const slides=async(width,height)=>{
   await size(width,height);
   const prefix=width+'-';
   await jump('cut');await fit(prefix+'city');
   await move('#handle',[.5,.065],[.5,.98]);await action('inside');await fit(prefix+'cut');
   await click('inside');await current('light');await fit(prefix+'light');
   await move('#object',[.14,.3],[.5,.48]);await action('method');await fit(prefix+'found');
   await click('method');await current('stone');await fit(prefix+'wall');
   await move('#handle',[.07,.5],[.82,.5]);assert(await $('#labels').isVisible());await fit(prefix+'edge');
   await click('display');await current('case');await fit(prefix+'case');
   await click('myths');await current('art');await fit(prefix+'first');
   const one=height>width||height<=590;
   const from=one?[.90,.43]:[.5,.43],to=one?[.06,.43]:[.99,.43];
   await move('#picture',from,to);await action('finish');assert.equal(await $('#reveal').inputValue(),'100');
   await fit(prefix+'second');
   await move('#picture',to,from);assert.equal(await $('#reveal').inputValue(),'0');
   await action('unveil');await wait(240);await $('#advance').tap();await p.waitForFunction(()=>document.querySelector('#advance').dataset.do==='finish',null,{timeout:1600});await idle();await action('finish');
   await click('finish');await fit(prefix+'final');await current('final');await click('restart');await current('cut');await action('open');
   note('complete, both swipes and tap',width,height)
 };
 async function choose(sel,file){
   const [picker]=await Promise.all([p.waitForEvent('filechooser'),$(sel).click()]);
   await picker.setFiles(file);await $('#photo[open] #local').waitFor();
   assert.equal(await $('#file').inputValue(),'');assert((await $('#local').getAttribute('src')).startsWith('blob:'));
   await press('#plus');assert(await $('#local').evaluate(n=>n.width>0));
   await press('#fit');assert(await $('#minus').isDisabled());
   await shot('photo-'+path.extname(file).slice(1));await key('Escape');
   assert.equal(await $('#local').getAttribute('src'),null);assert.equal(await $('#file').inputValue(),'');
   assert.equal(await p.evaluate(()=>window.liveBlobs.size),0)
 }
 try{
 await p.addInitScript(()=>{
   const create=URL.createObjectURL.bind(URL),release=URL.revokeObjectURL.bind(URL);
   window.liveBlobs=new Set();
   URL.createObjectURL=f=>{const u=create(f);window.liveBlobs.add(u);return u};
   URL.revokeObjectURL=u=>{liveBlobs.delete(u);release(u)}
 });
 if(mode==='missing')await p.route('**/myths.jpg',r=>r.abort());
 await go();
 if(mode==='jump'){
   await jump('final');await action('restart');assert.equal(await $('#reveal').inputValue(),'100');await shot('direct-final');
   await press('#back');await current('art');await action('finish');await click('finish');
   await click('restart');await current('cut');await action('open');
   await jump('final');await click('restart');await current('cut');
   await slides(1024,768);await slides(1366,768);
 }else if(mode==='touch'){
   for(const size of [[360,740],[390,844],[740,360],[844,390],[1024,768],[1366,768]])await slides(...size)
 }else if(mode==='fallback'){
   assert(!await p.evaluate(()=>document.createElement('canvas').getContext('webgl2')));
   await slides(360,740);await slides(1366,768)
 }else if(mode==='keys'){
   await key('Tab');assert(await $('#guide').evaluate(n=>n===document.activeElement));
   await key('Tab');assert(await $('#advance').evaluate(n=>n===document.activeElement));
   await key('Tab');assert(await $('#control').evaluate(n=>n===document.activeElement));await key('ArrowDown');assert.equal(await $('#control').inputValue(),'5');await key('End');await shot('focus');
   await key('Shift+Tab');await key('Enter');await action('find');await key('ArrowRight');await action('method');await key('ArrowRight');await current('stone');
   await key('Tab');await key('Tab');assert(await $('#control').evaluate(n=>n===document.activeElement));await key('End');assert(await $('#labels').isVisible());
   await size(360,740);await fit('rotate');await size(844,390);await fit('rotate2');await size(1366,768);
   await key('Shift+Tab');await key('Shift+Tab');await key('Space');await current('case');
   await key('ArrowRight');await current('art');await key('Tab');await key('Tab');
   assert(await $('#reveal').evaluate(n=>n===document.activeElement));await key('End');await action('finish');await key('Home');await action('unveil');
   await key('End');await key('Shift+Tab');await key('Shift+Tab');await key('Enter');await current('final');await key('ArrowRight');await current('cut');note('keys and rotate ok')
 }else if(mode==='photo'){
   await press('#guide');await shot('menu');
   const f=path.join(dir,'Локальная проба.png');
   await p.screenshot({path:f});await choose('#menu .pick',f);await key('Escape');
   await jump('final');
   assert(await $('footer #second[data-do=photo]').isVisible());
   assert((await $('#mythCaption').innerText()).includes('ИИ-иллюстрация'));
   await choose('#second',path.join(base,'gorgippia/assets/bay.jpg'));
   await choose('#second',path.join(base,'gorgippia/assets/c20.webp'));
   await click('restart');assert.equal(await $('#local').getAttribute('src'),null);
   assert.equal(await $('#buttons #second').count(),1);
   assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0);
   await press('#evidence');await shot('references');assert.equal(await $('#notes a').count(),4);await key('Escape');note('PNG JPEG WebP local URLs revoked')
 }else if(mode==='missing'){
   await jump('art');await click('unveil');await shot('missing');assert(await $('.absent').count());await click('finish');await click('restart');
   report.errors=report.errors.filter(t=>!t.includes('Failed to load resource'));note('missing illustration ok')
 }else if(mode==='loss'){
   await jump('stone');await click('edge');await p.evaluate(()=>{const gl=document.querySelector('#model').getContext('webgl2');gl.getExtension('WEBGL_lose_context').loseContext()});
   await $('#reserve').waitFor();await shot('loss');assert(await $('#labels').isVisible());await click('display');await click('myths');await click('unveil');await click('finish');await click('restart');note('lost context ok')
 }else if(mode==='mouse'||mode==='pace'){
   const t=Date.now(),at=async sec=>wait(mode==='pace'?Math.max(1,t+1000*sec-Date.now()):95);
   await shot('start');await at(5);await move('#handle',[.5,.05],[.5,.65],false);await shot('half');
   await move('#handle',[.5,.63],[.5,.98],false);await action('inside');await shot('open');
   await at(12);await $('#advance').click();await shot('entry');await idle();await wait(550);await shot('lamp');
   const r=await $('#object').boundingBox();
   await at(17);await p.mouse.move(r.x+r.width*.5,r.y+r.height*.5,{steps:10});await action('method');
   const before=await $('#beam').getAttribute('style');await shot('found');
   await p.mouse.move(r.x+r.width*.61,r.y+r.height*.41);
   assert.notEqual(before,await $('#beam').getAttribute('style'));await current('light');
   await at(22);await click('method');await shot('origin');
   await at(27);await move('#object',[.43,.5],[.61,.5],false);await shot('pulled');
   await at(31);await move('#object',[.41,.5],[.57,.5],false);await action('display');await shot('edge');
   await at(37);await click('display');await shot('case');await at(42);await click('myths');await wait(400);await shot('curtain');
   await at(48);await move('#picture',[.5,.4],[.99,.4],false);await action('finish');await shot('both');
   await at(55);await click('finish');await wait(500);await shot('final');await at(60);note('run ms',Date.now()-t);
   const start=Date.now();await click('restart');await current('cut');note('reset ms incl 240ms guard',Date.now()-start);
   await jump('stone');await click('edge');await press('#second');await action('display');assert(!await $('#labels').isVisible());await press('#second');assert(await $('#labels').isVisible());note('edge button and reverse ok')
 }else if(mode==='old'){
   await p.goto(pathToFileURL(path.join(base,'00-Lite.html')).href,{waitUntil:'commit'});
   await p.waitForURL(url+'?lite=1');await idle();
   assert(await $('#reserve').isVisible());await action('open');note('short presentation without WebGL');
   for(const [name,stage] of [['01-Start','bay'],['02-Wall','wall'],['03-Lite','bay']]){
     await p.goto(pathToFileURL(path.join(base,name+'.html')).href,{timeout:60000});
     await $('#gorgippia[data-ready][data-stage='+stage+']').waitFor({timeout:55000});await shot(name);note(name,stage)
   }
   await p.goto(url);await idle();await jump('final');await $('#lesson').click({timeout:60000});await $('#gorgippia[data-ready][data-stage=bay]').waitFor({timeout:50000});note('full lesson opens')
 }else throw Error('unknown mode');
 assert.deepEqual(report.external,[]);assert.deepEqual(report.errors,[]);
 assert(!report.checks.some(c=>c[0]==='layout issue'));report.ok=true;
 }catch(e){report.failure=String(e.stack);console.error(e);await shot('failed').catch(()=>{});process.exitCode=1}
 finally{
 fs.writeFileSync(dir+'/results.json',JSON.stringify(report,null,2));await b.close()
 }
})();
