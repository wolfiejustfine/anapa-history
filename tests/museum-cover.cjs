// Render a transparent first frame with the very same orthographic projection and lights.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1176,height:1074}});
  await p.goto(pathToFileURL(path.resolve(__dirname,'../00-Museum.html')).href);
  const data=await p.evaluate(()=>{
    const canvas=document.createElement('canvas'),rect=document.createElement('div'),backup=document.createElement('div');
    for(const n of [canvas,rect]){n.style='position:fixed;inset:0;width:100%;height:100%';document.body.appendChild(n)}
    const view=MuseumView(id=>id==='object'?rect:id==='model'?canvas:backup,()=>{});
    view.draw({scene:'cut',p:0,zoom:0,e:0,yaw:0});
    if(canvas.hidden)throw Error('WebGL required for export');
    return canvas.toDataURL('image/webp',.94).split(',')[1]
  });
  fs.writeFileSync(path.resolve(__dirname,'../gorgippia/assets/intro.webp'),Buffer.from(data,'base64'));
 }finally{await browser.close()}
})();