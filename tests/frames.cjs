// Render offline fallback stills with the same model, normalized orthographic
// camera and light rig. No pixel readback from third-party material.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const p=await browser.newPage({offline:true,viewport:{width:1120,height:1000}});
p.on('pageerror',console.error);
const base=path.join(__dirname,'..'),dir=path.join(base,'gorgippia','assets');
await p.addScriptTag({path:path.join(base,'three.min.js')});
await p.addScriptTag({path:path.join(base,'gorgippia','exhibit.js')});
await p.evaluate(()=>{
 const r=new THREE.WebGLRenderer({antialias:true});r.setSize(1120,1000);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 document.body.style.margin=0;document.body.append(r.domElement);const model=GExhibit(THREE);
 window.draw=s=>{const points=model.pose(s);r.render(model.scene,model.camera);return [points,r.domElement.toDataURL('image/webp',.925).split(',')[1]]}
});
const out={};
async function save(name,stage,cutProgress,extract,yaw){
 const [a,data]=await p.evaluate(s=>draw(s),{stage,cutProgress,extract,yaw});
 fs.writeFileSync(path.join(dir,name+'.webp'),Buffer.from(data,'base64'));
 if(yaw>=45)out[name]=a;
}
for(let i=0;i<=20;i++)await save('c'+i,'cut',i/20,0,0);
for(let i=0;i<=8;i++)await save('w'+i,'wall',1,i/8,0);
for(let i=1;i<=17;i++)await save('a'+i,'wall',1,1,i*5);
await save('hall','hall',1,1,0);
fs.writeFileSync(path.join(dir,'anchors.js'),'window.GAnchors='+JSON.stringify(out)+';\n');
}finally{await browser.close()}})()