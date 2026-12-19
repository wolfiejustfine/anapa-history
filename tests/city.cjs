// Capture the real city canvas beneath the episode UI for posters and file:// fallback.
const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
 const root=path.join(__dirname,'..');
 await page.goto(pathToFileURL(path.join(root,'index.html')).href+'?gorgippia=heracles',{timeout:60000});
 await page.waitForSelector('#gorgippia[data-ready]',{timeout:60000});
 await page.addStyleTag({content:'#gorgippia{opacity:0}'});
 for(const tall of [false,true]){
   await page.setViewportSize(tall?{width:860,height:1560}:{width:1600,height:1000});
   for(const stage of ['bay','street']){
     await page.click('#gMenu');await page.click('[data-act=to-'+stage+']');
     await page.waitForTimeout(700);
     await page.screenshot({path:path.join(root,'gorgippia/assets/'+stage+(tall?'-p':'')+'.jpg'),quality:94});
   }
 }
}finally{await browser.close()}})()