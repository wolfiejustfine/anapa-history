const {chromium}=require('playwright'), fs=require('fs'), {pathToFileURL}=require('url'),path=require('path');
(async()=>{
const dir=process.argv[2], url=pathToFileURL(path.resolve(process.argv[3]||'anapa-history','index.html')).href;
fs.mkdirSync(dir,{recursive:true});
for (const disable of [false,true]){
const browser=await chromium.launch({channel:'chrome', args:disable?['--disable-webgl']:[]});
try {
for (const [k,v] of Object.entries(disable?{plain:''}:{start:'',mayak:'?compare=mayak',street:'?street=1965',survey:'?supsekh=survey',tour:'#tour=30',cam:'#272,480,1.4,-0.5,0.75,1975,17,0'})){
if(process.argv[4]&&process.argv[4]!==k)continue;const p=await browser.newPage({viewport:{width:1366,height:768},offline:true});
const log=[];p.on('pageerror',e=>log.push(e.message));p.on('console',m=>{if(['warning','error'].includes(m.type()))log.push(m.text())});
await p.goto(url+v,{timeout:60000});
await p.waitForTimeout(2400);
const info=await p.evaluate(()=>({load:performance.getEntriesByType('navigation')[0].loadEventEnd,paint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,visibility:[...document.querySelectorAll('#allMap>*,body>*,dialog')].filter(n=>n.getClientRects().length&&n.id).map(n=>n.id),text:document.body.innerText.slice(0,200),hash:location.hash,gl:!!document.querySelector('#scene3').getContext('webgl2')}));
await p.screenshot({path:dir+'/'+k+'.jpg',quality:86});console.log(k,info,log.slice(0,6));fs.writeFileSync(dir+'/'+k+'.json',JSON.stringify({info,log},null,2));await p.close();
}
}finally{await browser.close()}
}
})();
