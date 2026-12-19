// Coordinates are local to the teaching model. No survey scale or site registration.
window.GExhibit = function(T) {
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
  const pi=Math.PI, mix=(a,b,t)=>a+(b-a)*t, V=T.Vector3;
  let seed=1975;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=(p=scene)=>{const o=new T.Group();p.add(o);return o};
  const diorama=group(), masonry=group(), block=group(), vitrine=group();
  const mat=(color,opt)=>new T.MeshStandardMaterial({color,roughness:.92,...opt});
  const solid=new Map(), cube=new T.BoxGeometry();
  function mesh(p,g,m,x=0,y=0,z=0){
    if(!m.isMaterial){
      if(!solid.has(m))solid.set(m,mat(m));
      m=solid.get(m);
    }
    const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);
    o.castShadow=o.receiveShadow=true;return o;
  }
  function box(p,m,x,y,z,w,h,d){
    const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o;
  }
  function texture(n,draw,linear=false){
    const el=document.createElement('canvas');el.width=el.height=n;
    draw(el.getContext('2d'),n);
    const tex=new T.CanvasTexture(el);
    if(!linear)tex.colorSpace=T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
  }
  // Multiscale grain with mineral pockets, fine cracks and inclusions.
  function grain(c,n){
    const buf=c.createImageData(n,n),d=buf.data;
    const grids=[4,12,32,96,256].map(size=>({size,f:Float32Array.from({length:size*size},()=>rand()-.5)}));
    function noise({size,f},x,y){
      x=x/n*size;y=y/n*size;
      const i=Math.floor(x),j=Math.floor(y),k=(i+1)%size,l=(j+1)%size;
      return mix(mix(f[i+j*size],f[k+j*size],x-i),mix(f[i+l*size],f[k+l*size],x-i),y-j);
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=(x+n*y)*4;
      const v=203+55*noise(grids[0],x,y)+36*noise(grids[1],x,y)+36*noise(grids[2],x,y)+26*noise(grids[3],x,y)+34*noise(grids[4],x,y)+42*(rand()-.5);
      d[i]=v;d[i+1]=v-2;d[i+2]=v-6;d[i+3]=255;
    }
    c.putImageData(buf,0,0);
    for(let i=0;i<6500;i++){
      const r=.2+Math.pow(rand(),10)*3.1;
      c.beginPath();c.ellipse(rand()*n,rand()*n,r,.55*r,rand()-.5,0,2*pi);
      c.fillStyle=rand()<.4?'#fff5dc88':'#381b0e60';c.fill();
    }
    for(let j=0;j<20;j++){
      let x=rand()*n,y=rand()*n;c.beginPath();c.moveTo(x,y);
      for(let i=0;i<18;i++)c.lineTo(x+=3*rand(),y+=5*rand()-2);
      c.strokeStyle='#42260c42';c.stroke();
    }
  }
  const rock=texture(512,grain);
  const bump=rock.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
  const stone=color=>mat(color,{map:rock,bumpMap:bump,bumpScale:.035,roughness:.8+.18*rand()});
  const limestone=[0xffe6bf,0xeac498,0xffdbac,0xe8cda6,0xffdfb5].map(stone);
  const plaster=mat(0xffefcf,{bumpMap:bump,bumpScale:.017});
  const paint=texture(1024,(c,n)=>{
    c.fillStyle='#edcd97';c.fillRect(0,0,n,n);
    const red='#9d3e21', teal='#274747',gold='#e3b068';
    // A fictional palmette and meander, deliberately no human figures.
    c.fillStyle=red;c.fillRect(0,0,n,156);c.fillRect(0,868,n,156);
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(n,n);c.rotate(pi)}
      c.strokeStyle=gold;c.lineWidth=16;c.beginPath();
      for(let i=0;i<8;i++){
        let x=i*128;c.moveTo(x-19,120);c.lineTo(x+95,120);c.lineTo(x+95,33);c.lineTo(x+24,33);c.lineTo(x+24,75);c.lineTo(x+60,75)
      }c.stroke();c.fillStyle=teal;c.fillRect(0,165,n,17);c.fillRect(0,196,n,6);
      c.restore()
    }
    c.save();c.translate(512,512);c.scale(.65,1);
    for(let j=0;j<16;j++){
      c.rotate(pi/8);c.fillStyle=j%2?teal:red;
      c.beginPath();c.moveTo(0,45);c.bezierCurveTo(-55,110,-32,208,0,270);c.bezierCurveTo(32,208,55,110,0,45);c.fill();
    }
    for(let r of [53,39,26]){c.beginPath();c.arc(0,0,r,0,2*pi);c.fillStyle=r===39?gold:red;c.fill()}
    c.restore();
    for(let j=0;j<2;j++){
      c.save();if(j){c.translate(n,n);c.rotate(pi)}
      c.translate(0,512);c.scale(.68,1);c.lineWidth=20;c.strokeStyle=red;
      c.beginPath();c.moveTo(-20,110);c.bezierCurveTo(225,-340,500,-15,343,94);c.bezierCurveTo(251,156,189,-38,310,-14);c.stroke();
      for(let k=0;k<4;k++){
        c.fillStyle=k%2?teal:red;c.beginPath();c.ellipse(70+k*55,110+37*Math.sin(k),18,72,.72+k*.32,0,2*pi);c.fill();
      }c.restore()
    }
    c.globalAlpha=.38;c.globalCompositeOperation='multiply';c.drawImage(rock.image,0,0,n,n);
    c.globalCompositeOperation='source-over';c.globalAlpha=.5;
    for(let i=0;i<22000;i++){
      c.fillStyle=rand()<.8?'#efce9e':'#634329';
      let r=rand()**12*5+.35;c.fillRect(rand()*n,rand()*n,r,r*1.6)
    }
  });
  const ink=mat(0xffffff,{map:paint,bumpMap:bump,bumpScale:.023});
  function outline(w,h,ch){
    const pts=[];
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const X=x*w/2,Y=y*h/2;
      const points=[[X-x*ch*(.6+rand()),Y],[X-x*rand()*ch*.58,Y-y*rand()*ch*.55],[X,Y-y*ch*(1+rand())]];
      pts.push(...(x*y>0?points.reverse():points));
    }
    return pts;
  }
  function carved(p,points,d,m,x,y,z,bevel=.024,face=false){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel});
    const {position,uv,normal}=geo.attributes;
    for(let i=0;i<uv.count;i++){
      const a=position.getX(i),b=position.getY(i),c=position.getZ(i);
      if(face)uv.setXY(i,.5+a/2.5,.5+b/1.62);
      else uv.setXY(i,(Math.abs(normal.getX(i))>.7?c:a)/1.8+x*.57,(Math.abs(normal.getY(i))>.7?c:b)/1.8+y*.82);
    }
    return mesh(p,geo,m,x,y,z-d/2);
  }
  function ashlar(p,x,y,z,w,h,d,bevel=.025){
    return carved(p,outline(w-2*bevel,h-2*bevel,Math.min(w,h)*.07),d,limestone[Math.floor(rand()*5)],x,y,z,bevel);
  }
  const border=outline(2.42,1.56,.127);
  carved(block,border,.90,stone(0xffdfa8),0,0,-.055,.042);
  carved(block,border,.066,plaster,0,0,.457,.023);
  carved(block,border,.012,ink,0,0,.552,.007,true);
  // Fill the lime bed below the paint and leave a continuous light edge.
  carved(block,border,.043,plaster,0,0,.522,.012);
  const socket=stone(0x5c4232);
  box(masonry,socket,0,0,-.62,8,5,.15);
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      ashlar(masonry,s*2.15,(j-.5)*.84,-.06+rand()*.035,1.74,.824,.99);
      ashlar(masonry,s*3.67,(j-.5)*.84,-.06,1.27,.824,.99);
    }
    for(let r=0;r<2;r++)for(let j=-3;j<=3;j++)
      ashlar(masonry,j*1.56+(r?-.34:.39),s*(1.25+r*.8),-.06+rand()*.06,1.55,.788,1);
  }
  // Street maquette. The front consists of closed slices shortened from above.
  const soils=[0x554033,0x966147,0xd39865,0xaf714b,0xe6b378,0x95583d,0xc38953,0xffcf8a,0x845441,0x635548,0x4c4940].map(stone);
  const levels=[-3.1,-2.8,-2.27,-1.58,-1.14,-.47,.05,.52,.79,1.08,1.28,1.42];
  const slices=[];
  for(let i=0;i<soils.length;i++){
    const a=levels[i],b=levels[i+1],m=soils[i],h=b-a;
    box(diorama,m,0,a+h/2,-1.03,7.12,h,2.25);
    for(let side of [-1,1])box(diorama,m,side*2.96,a+h/2,.83,1.2,h,1.48);
    if(i>=6)box(diorama,m,0,a+h/2,.82,4.73,h,1.45);
    slices.push(box(diorama,m,0,a+h/2,1.875,7.12,h,.6));
  }
  box(diorama,stone(0x60472c),0,-2.975,.91,4.74,.25,1.66);
  const vault=group(diorama);
  vault.position.set(0,-1.58,.22);
  for(let i=0;i<4;i++)for(let s of [-1,1])ashlar(vault,s*1.98,-.99+i*.37,.66,.68,.362,1.26);
  for(let j=0;j<13;j++){
    const pt=(i,r)=>[Math.cos(i*pi/13)*r,Math.sin(i*pi/13)*r*.69+.31];
    const a=j+.036,b=j+.964;
    carved(vault,[pt(a,1.67),pt(a,2.33),pt(b,2.33),pt(b,1.67)],1.26,limestone[j%5],0,0,.66,.012)
  }
  for(let i=0;i<5;i++)for(let j=0;j<6;j++)ashlar(vault,(i-2)*.93,(j-2.2)*.493,.03,.915,.48,.19,.012);
  const small=group(vault);
  for(let o of block.children)small.add(o.clone());
  small.scale.setScalar(.68);small.position.set(0,-.02,.04);
  const facade=0xffd69f, cream=0xffecc8, roof=0x9b4428, blue=0x275363;
  box(diorama,facade,.76,2.4,-1.67,4.65,1.96,.89);
  box(diorama,cream,.76,3.35,-1.62,4.79,.15,1.12);
  box(diorama,roof,.76,3.49,-1.62,4.93,.16,1.26);
  for(let x=-1.05;x<3;x+=.92){
    box(diorama,cream,x,2.51,-1.18,.66,1.02,.13);
    box(diorama,blue,x,2.51,-1.106,.53,.9,.03);
    box(diorama,cream,x,2.5,-1.08,.04,.89,.06);box(diorama,cream,x,2.72,-1.08,.54,.04,.055);
    box(diorama,cream,x,2,-1.09,.75,.09,.24);
  }
  for(let i=0;i<17;i++)box(diorama,i%2?roof:cream,1.67+i*.092,2.99,-.92,.092,.055,.64).rotation.x=.32;
  for(let i=0;i<17;i++)box(diorama,0xd4c9ad,(i-8)*.418,1.455,-.74,.405,.11,1.14);
  for(let i=0;i<7;i++)box(diorama,cream,(i-3),1.427,.77,.57,.012,.05);
  // Period saloon: chrome bumpers, white roof, partitioned windows and tyres.
  const car=group(diorama);car.position.set(.13,1.56,.36);car.rotation.y=-.07;
  box(car,0x297c81,0,.14,0,1.86,.34,.72);box(car,0x9ec8bf,0,.48,0,1.1,.37,.69);
  box(car,blue,0,.48,0,1.11,.29,.70);box(car,cream,0,.69,0,1.12,.068,.76);
  for(let x of [-.54,-.035,.54])box(car,cream,x,.49,0,.039,.34,.72);
  for(let x of [-.91,.91]){
    box(car,0xb6b8aa,x,.045,0,.12,.08,.79);
    for(let z of [-.245,.245])box(car,x>0?roof:cream,x,.194,z,.09,.11,.14);
  }
  for(let x of [-.58,.58])for(let s of [-1,1]){
    for(let r of [.16,.086])mesh(car,new T.CylinderGeometry(r,r,.09,18),r>.1?0x23201c:0xedddba,x,.03,s*(r>.1?.338:.355)).rotation.x=pi/2;
  }
  const foliage=new T.IcosahedronGeometry(1,1);
  for(let x of [-3.02,-2.33,3.28]){
    box(diorama,0x734328,x,2,-.81,.1,1.19,.1);
    for(let j=0;j<8;j++)mesh(diorama,foliage,[0x637438,0x424f28,0x899044][j%3],x+rand()*.46-.23,2.54+rand()*.73,-.84+rand()*.35).scale.set(.38,.47,.36);
  }

  const brass=mat(0xc39659,{roughness:.43,metalness:.34});
  const obsidian=mat(0x1e3334,{bumpMap:bump,bumpScale:.006});
  const glass=mat(0x91e4dd,{transparent:true,opacity:.085,depthWrite:false,roughness:.2});
  const edge=new T.MeshBasicMaterial({color:0xb8e6e2,transparent:true,opacity:.44});
  box(vitrine,obsidian,0,-1.47,0,4,.86,2.1);
  box(vitrine,brass,0,-1.13,0,4.04,.04,2.13);
  box(vitrine,0x152122,0,-1.01,0,4.05,.14,2.16);
  box(vitrine,brass,0,-.93,0,2.88,.065,1.34);
  for(let s of [-1,1]){
    box(vitrine,brass,s*.88,-.85,.06,.085,.14,1.1);
    box(vitrine,brass,s*.88,-.765,.594,.085,.24,.06);
    for(let b of [-1,1]){
      box(vitrine,edge,s*1.93,.315,b, .012,2.53,.012).castShadow=false;
      box(vitrine,edge,0,1.58,b,3.88,.012,.012).castShadow=false;
    }
    box(vitrine,glass,s*1.93,.315,0,.01,2.53,2).castShadow=false;
    box(vitrine,edge,s*1.93,1.58,0,.012,.012,2).castShadow=false;
  }
  box(vitrine,glass,0,1.58,0,3.88,.01,2).castShadow=false;
  const sky=new T.HemisphereLight(0xfff3e8,0xc0ad9c,1.34);
  const key=new T.DirectionalLight(0xffe6c1,2.55);
  key.position.set(-4,7,5);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:22});
  key.shadow.bias=-.00032;key.shadow.normalBias=.008;
  const rim=new T.DirectionalLight(0xffd294,1.7);rim.position.set(1,2,-3);
  const spot=new T.SpotLight(0xffe2b9,46,12,.54,.88,2);spot.position.set(-.6,3,2);
  scene.add(sky,key,key.target,rim,spot,spot.target);
  scene.background=new T.Color(0x102527);
  scene.fog=new T.Fog(0x102527,14,24);
  function point(x,y,z){
    const v=block.localToWorld(new V(x,y,z)).project(camera);
    return [(v.x+1)/2,(1-v.y)/2];
  }
  function pose({stage,cutProgress:p,extract:e,yaw,zoom=0,hall=stage==='hall'?1:0}){
    const cut=stage==='cut', h=hall, q=1-h;
    diorama.visible=cut;masonry.visible=!cut&&h<.86;block.visible=!cut;vitrine.visible=h>.87;
    const turn=yaw*pi/180*q;
    const target=new V();
    let width,az,el;
    if(cut){
      for(let [i,o] of slices.entries()){
        const a=levels[i],b=Math.min(levels[i+1],1.42-p*4.52);
        o.visible=b>a;o.scale.y=Math.max(.001,b-a);o.position.y=(a+b)/2;
      }
      width=mix(10.3,4.5,zoom);az=.32-.16*p-.14*zoom;el=.39-.23*p-.14*zoom;
      target.set(0,mix(.08,-1.58,zoom),.45);
    }else{
      // The stone leaves along +Z before turning. The wall stays behind the swept volume.
      const z=2.65*e*q;
      block.position.z=z;block.rotation.y=turn;
      masonry.position.z=-4*h;
      target.set(0,-.04*h,z*.91);
      width=mix(5.5-e*.65,5.35,h);
      az=mix(-.27-e*.19+Math.min(1,yaw/65)*.45,-.21,h);
      el=mix(.14,.16,h);
    }
    const distance=14;
    camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(distance).add(target);
    camera.lookAt(target);camera.left=-width/2;camera.right=width/2;camera.top=width/2.24;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();block.updateMatrixWorld();
    scene.fog.far=cut?40:mix(24,18.75,e);
    sky.intensity=mix(1.37,.48,h);key.intensity=mix(2.6,.41,h);spot.intensity=43*h;
    return {stone:point(-1.247,.15,-.08),paint:point(.39,.18,.56)};
  }
  return {scene,camera,pose};
};