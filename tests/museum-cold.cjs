// Observe browser-composited frames and send a physical touch without waiting for data-ready.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('url');
const swipe=process.argv[4]==='swipe';
const base=path.resolve(process.argv[2]||'anapa-history'),dest=path.resolve(process.argv[3]||'qa-v2/cold');
fs.mkdirSync(dest,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const c=await b.newContext({hasTouch:true,viewport:{width:1366,height:768},offline:true});
  const p=await c.newPage(),cdp=await c.newCDPSession(p);
  const external=[],errors=[],frames=[];
  p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())});
  p.on('pageerror',err=>errors.push(err.message));
  cdp.on('Page.screencastFrame',e=>{
   cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});
   if(e.data.length>50000&&frames.length<6)frames.push([e.metadata.timestamp*1000,e.data])
  });
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,everyNthFrame:1});
  await p.waitForTimeout(100);
  await p.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{
    const r=document.querySelector('#advance').getBoundingClientRect();
    const h=document.querySelector('#handle').getBoundingClientRect();
    console.log(JSON.stringify({x:r.x+r.width/2,y:r.y+r.height/2,hx:h.x+h.width/2,hy:h.y+0.065*h.height,dy:h.height*.93}))
  }));
  let coords;
  p.on('console',m=>{if(m.text().startsWith('{"x":'))coords=JSON.parse(m.text())});
  const epoch=Date.now(),url=pathToFileURL(path.join(base,'00-Museum.html')).href;
  await p.goto(url,{waitUntil:'commit'});
  while(!coords&&Date.now()-epoch<4000)await p.waitForTimeout(20);
  assert(coords);
  await p.waitForTimeout(Math.max(0,epoch+680-Date.now()));
  const press=Date.now()-epoch;
  const point=step=>swipe?{x:coords.hx,y:coords.hy+coords.dy*step/12}:{x:coords.x,y:coords.y};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point(0)]});
  if(swipe)for(let i=1;i<=12;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point(i)]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.locator('#advance[data-do=inside]').waitFor({timeout:8000});
  await p.locator('#museum[data-ready]:not([aria-busy])').waitFor();
  await cdp.send('Page.stopScreencast');
  const metrics=await p.evaluate(()=>Object.fromEntries(performance.getEntries().filter(e=>['paint','mark'].includes(e.entryType)).map(e=>[e.name,e.startTime])));
  const times=frames.map(([stamp,data],i)=>{fs.writeFileSync(dest+'/frame'+i+'.jpg',Buffer.from(data,'base64'));return Math.round(stamp-epoch)});
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert(times.length>0);
  const result={url,swipe,press,metrics,times,errors,external};console.log(result);
  fs.writeFileSync(dest+'/results.json',JSON.stringify(result,null,2))
 }finally{await b.close()}
})();