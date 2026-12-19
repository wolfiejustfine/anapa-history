// Lightweight stage for the first meeting. It never imports anapa.js.
window.MuseumView=function(dom,invalidate){
  'use strict';
  const T=window.THREE,canvas=dom('model'),reserve=dom('reserve'),still=dom('still');
  let renderer,exhibit,sky,key,rim,spot,block,disposed=false;
  const mix=(a,b,t)=>a+(b-a)*t;
  // Paint a continuous, deliberately non-documentary soil face in world space.
  // Lowering a slice exposes the grain below it without stretching the image.
  function soil(group){
    const c=document.createElement('canvas'),W=c.width=1216,H=c.height=512;
    const g=c.getContext('2d'),im=g.createImageData(W,H),pix=im.data;
    let seed=127;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const noise=Float32Array.from({length:65536},()=>rnd()-.5);
    function n(x,y){
      const a=Math.floor(x),b=Math.floor(y),k=(a+256*b)&65535;
      return mix(mix(noise[k],noise[(k+1)&65535],x-a),mix(noise[(k+256)&65535],noise[(k+257)&65535],x-a),y-b);
    }
    const colors=[[77,61,46],[115,83,60],[157,108,76],[188,145,104],[159,110,78],[131,82,57],[183,129,84],[178,136,92],[143,101,70],[91,68,46]];
    const steps=[0,.07,.155,.31,.378,.42,.52,.76,.86,1];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=4*(x+y*W);
      const f=n(x*.016,y*.027),r=n(x*.067,y*.1),a=n(x*.17,y*.2);
      const v=clampV(y/H+.055*n(x*.004,y*.009)+.026*f+.014*r+.006*a+.014*Math.sin(x*.018+y*.021));
      let layer=0;while(layer<8&&v>steps[layer+1])layer++;
      let t=(v-steps[layer])/(steps[layer+1]-steps[layer]);t=t*t*(3-2*t);
      const light=24*f+27*r+32*a+58*(rnd()-.5)+10*n(x*.035,v*155);
      for(let j=0;j<3;j++)pix[i+j]=mix(colors[layer][j],colors[layer+1][j],t)+light;
      pix[i+3]=255;
    }
    function clampV(n){return Math.max(0,Math.min(1,n))}
    g.putImageData(im,0,0);
    for(let i=0;i<16500;i++){
      const x=rnd()*W,y=rnd()*H,m=.37+Math.pow(rnd(),8)*(i<1600?8:2.8);
      const angle=(rnd()-.5)*1.32;
      g.beginPath();
      for(let j=0;j<7;j++){
        const d=j*6.283/7,r=m*(.72+.41*rnd()),u=Math.cos(d)*r,v=Math.sin(d)*r*.58;
        g.lineTo(x+Math.cos(angle)*u-Math.sin(angle)*v,y+Math.sin(angle)*u+Math.cos(angle)*v)
      }
      g.closePath();g.fillStyle=['#492d1cad','#f3d9a593','#321b11af','#eed4b26b','#916343af'][i%5];g.fill();
      if(m>2.7){g.fillStyle='#ffedc885';g.fillRect(x-m*.5,y-m*.36,m*.74,.8)}
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
    const material=new T.MeshStandardMaterial({map,bumpMap:bump,bumpScale:.043,roughness:1});
    material.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec3 w = (modelMatrix * vec4(position,1.)).xyz;
        vec2 face = vec2(.5 + (w.x - .86*w.z)/11.9, (w.y + 3.11)/4.3);
        vMapUv = face;vBumpMapUv = face;
      `);
    };
    for(const piece of group.children){
      if(piece.isMesh&&piece.geometry.type==='BoxGeometry'&&piece.position.y<1.08&&piece.scale.y>.13)
        piece.material=material
    }
  }
  function fallback(){
    canvas.hidden=true;reserve.hidden=false;
    if(renderer&&!disposed){disposed=true;renderer.dispose()}
    renderer=null;invalidate()
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true});
  try{
    if(!T||new URLSearchParams(location.search).get('lite')==='1')fallback();
    else{
      const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true});
      if(!ctx)fallback();
      else{
        renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true});
        renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
        renderer.setClearColor(0,0);
        exhibit=window.GExhibit(T);
        const {scene}=exhibit;
        scene.background=null;scene.fog.color.setHex(0x150f0b);
        // GExhibit creates the street, masonry, removable block and display in that order.
        const groups=scene.children.filter(n=>n.isGroup);
        block=groups[2];soil(groups[0]);
        // Suppress the ink's diffuse fill in shadow. The warm direct beam
        // brings the colour back locally and is independent of page exposure.
        const pigment=block.children[2].material;
        pigment.userData.search={value:0};
        pigment.onBeforeCompile=shader=>{
          shader.uniforms.uSearch=pigment.userData.search;
          shader.fragmentShader='uniform float uSearch;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
            float strength = max(reflectedLight.directDiffuse.r, reflectedLight.directDiffuse.g);
            outgoingLight *= mix(1.0, mix(.125,1.,smoothstep(.028,.12,strength)), uSearch);
            #include <opaque_fragment>
          `);
        };
        sky=scene.children.find(n=>n.isHemisphereLight);
        [key,rim]=scene.children.filter(n=>n.isDirectionalLight);
        spot=scene.children.find(n=>n.isSpotLight);
        spot.color.set(0xffddb4);
        key.shadow.mapSize.set(1024,1024);
        key.color.set(0xffe6c6);
        for(const piece of block.children){
          piece.material.bumpScale*=1.35;
        }
      }
    }
  }catch(e){fallback()}
  const art=()=>dom('object').getBoundingClientRect();
  const normalized=(v,rect)=>[rect.left+v[0]*rect.width,rect.top+v[1]*rect.height];
  function flat(s,rect){
    const cut=s.scene==='cut',light=s.scene==='light',show=s.scene==='case';
    const name=cut?'c'+Math.round(s.p*20):show?'hall':s.yaw>=2.5?'a'+Math.round(s.yaw/5):'w'+Math.round(s.e*8);
    const src='gorgippia/assets/'+name+'.webp';
    if(still.getAttribute('src')!==src)still.src=src;
    const w=Math.min(rect.width,rect.height*1.12)*(cut?1.08:show?1.12:1.34);
    const h=w/1.12,left=rect.left+(rect.width-w)/2,top=rect.top+(rect.height-h)/2;
    Object.assign(reserve.style,{width:w+'px',height:h+'px',left:left+'px',top:top+'px',transform:cut?'scale('+(1+s.zoom*2.7)+')':'none'});
    const lamp=dom('lamp');lamp.hidden=!light;
    if(light){
      const x=rect.left+s.x*rect.width-left,y=rect.top+s.y*rect.height-top;
      lamp.style.background='radial-gradient(circle at '+x+'px '+y+'px, #ffce7b47,transparent '+w*.08+'px,#100906e5 '+w*.27+'px)';
    }
    const a=window.GAnchors?.[name];
    return a?[normalized(a.stone,{left,top,width:w,height:h}),normalized(a.paint,{left,top,width:w,height:h})]:null
  }
  function draw(s){
    if(['art','final'].includes(s.scene))return;
    const rect=art();
    if(!renderer)return flat(s,rect);
    try{
      const W=canvas.clientWidth,H=canvas.clientHeight,pr=Math.min(devicePixelRatio,1.6,2000/Math.max(W,H));
      const w=Math.floor(pr*W),h=Math.floor(pr*H);
      if(!W||!rect.height)return;
      if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
      const {scene,camera}=exhibit;
      const cut=s.scene==='cut',light=s.scene==='light',hall=s.scene==='case'?s.hall:0;
      exhibit.pose({stage:cut?'cut':'wall',cutProgress:s.p,extract:s.e,yaw:s.yaw,zoom:s.zoom,hall});
      if(cut&&s.p===1)for(const obj of scene.children[0].children)if(obj.scale.y<.0011)obj.visible=false;
      const midX=rect.left+rect.width/2,midY=rect.top+rect.height/2;
      const cx=mix(midX,W*.5,s.zoom),cy=mix(midY,H*.49,s.zoom);
      const units=cut?
        mix(Math.max((9.8-.95*s.p)/rect.width,(8.95-1.04*s.p)/rect.height),3.22/Math.min(W,H*1.32),s.zoom):
        mix(Math.max((4.08-.32*s.e)/rect.width,3.8/rect.height),Math.max(4.85/rect.width,4.44/rect.height),hall);
      camera.left=-cx*units;camera.right=(W-cx)*units;
      camera.top=cy*units;camera.bottom=-(H-cy)*units;
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
      // Attenuate only the pigment beyond the beam. The masonry remains legible.
      const ink=block.children[2].material;
      ink.userData.search.value=light?1:0;ink.color.setScalar(light?.85:1);
      if(light){
        // Move a grazing spotlight parallel to the wall. Its axis meets the painted plane.
        const plane=new T.Plane(new T.Vector3(0,0,1),-.53);
        const ray=new T.Raycaster();
        ray.setFromCamera(new T.Vector2((rect.left+s.x*rect.width)/W*2-1,1-(rect.top+s.y*rect.height)/H*2),camera);
        const target=ray.ray.intersectPlane(plane,new T.Vector3());
        spot.position.set(target.x-1.6,target.y+.78,3.14);
        spot.target.position.copy(target);spot.target.updateMatrixWorld();
        spot.angle=.40;spot.penumbra=.91;spot.intensity=79;
        sky.intensity=.105;key.intensity=.103;rim.intensity=.3;
      }else{
        spot.position.set(-.6,3,2);spot.target.position.set(0,0,0);spot.target.updateMatrixWorld();
        spot.angle=.54;spot.penumbra=.88;
        if(!cut){
          sky.intensity=mix(1.0,.4,hall);key.intensity=mix(2.2,.3,hall);
          spot.intensity=44*hall;
        }else{key.intensity=2.85;sky.intensity=1.38}
        rim.intensity=1.55;
      }
      renderer.render(scene,camera);
      const anchor=(x,y,z)=>{
        const v=block.localToWorld(new T.Vector3(x,y,z)).project(camera);
        return [(v.x+1)*W/2,(1-v.y)*H/2]
      };
      return [anchor(-1.247,.15,-.08),anchor(.39,.18,.56)]
    }catch(e){fallback();return flat(s,rect)}
  }
  return {draw,art}
};