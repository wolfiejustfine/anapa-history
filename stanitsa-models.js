// Architectural illustrations, all dimensions in the existing model grid.
// Batch each site's repeated shapes so a close view does not add a draw call per window.
anapaWeb.stanitsa.build = function({T, group, alt, mat, solid, unit, villageLots, lanternBatch, lightsAtNight}) {
  const block = unit, rod = new T.CylinderGeometry(1,1,1,12), leaf = new T.IcosahedronGeometry(1,0);
  const wedge = new T.BufferGeometry();
  // Prism under the two roof planes.
  wedge.setAttribute('position',new T.Float32BufferAttribute([
    -.5,0,-.5, -.5,0,.5, -.5,1,0, .5,0,-.5, .5,0,.5, .5,1,0
  ],3));
  wedge.setIndex([0,1,2, 3,5,4, 0,2,5, 0,5,3, 1,4,5, 1,5,2]);
  wedge.computeVertexNormals();
  const ring = new T.TorusGeometry(1,.105,6,20);
  const ivory=0xffeed0, plaster=0xe6c188, sea=0x326064, pane=0x405e66, tile=0x934635, brick=0xab5b42;
  const wood=0x825132, dark=0x523d2e, stone=0x9e927e, sage=0x77873d, grey=0xbeb9ab;
  const paint=mat(0xffffff), transform=new T.Object3D();
  for(const lot of villageLots) {
    const {id,x,y,year,height,angle,toYear}=lot;
    const w=id==='anStadium'?44:lot.w, d=id==='anStadium'?68:lot.d;
    const floor=lot.floor||({suHouses:.72,suGarden:.57,suVines:.53,suEstate:.49,suStore:.57,suMusic:.49,anGather:.66,anAid:.62,anStadium:1.28,anDK:.26,anMem:.23})[id]||.44;
    const g=group(x,y,floor,year,id);
    g.userData.until=toYear?toYear+1:1992;
    g.rotation.y=-angle;
    if(id==='anStadium')g.scale.set(lot.w/44,1,lot.d/68);
    alt.set(id,height+floor);
    const batches=new Map();
    function part(geo,x,z,h,w,d,t,col,rx=0,ry=0,rz=0){
      if(!batches.has(geo))batches.set(geo,[]);
      transform.scale.set(w,t,d);
      transform.position.set(x,h,z);
      transform.rotation.set(rx,ry,rz);
      transform.updateMatrix();
      batches.get(geo).push([transform.matrix.clone(),new T.Color(col)]);
    }
    const B=(...v)=>part(block,...v), R=(...v)=>part(rod,...v), O=(...v)=>part(leaf,...v);
    function finish(parent=g){
      for(const [geo,list] of batches){
        const m=new T.InstancedMesh(geo,paint,list.length);
        list.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,col)});
        m.castShadow=true;m.receiveShadow=true;parent.add(m);
      }
    }
    function sign(txt,x,z,h,w,d,color=sea){
      const el=document.createElement('canvas');el.width=768;el.height=Math.max(70,Math.round(el.width*d/w));
      const ctx=el.getContext('2d');ctx.fillStyle='#'+color.toString(16).padStart(6,'0');
      ctx.fillRect(0,0,el.width,el.height);ctx.strokeStyle=ctx.fillStyle='#fff0cc';ctx.lineWidth=4;
      ctx.strokeRect(7,7,754,el.height-14);ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+Math.floor(el.height*.64)+'px Arial';ctx.fillText(txt,384,el.height*.535,698);
      const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
      const board=solid(new T.PlaneGeometry(w,d),mat(0xffffff,{map:tx}),g,false);
      board.position.set(x,h,z);
    }
    function house(x,z,w,d,h,colour,roof){
      B(x,z,h/2,w,d,h,colour); B(x,z,.22,w+.15,d+.15,.44,stone);
      B(x,z,h-.08,w+.24,d+.24,.2,ivory);
      for(let s of [-1,1]){
        B(x,z+s*d*.258,h+d*.09,w+.58,d*.57,.18,roof,s*.352);
        B(x,z+s*d*.516,h,w+.6,.1,.18,dark);
      }
      B(x,z,h+d*.186,w+.58,.23,.17,roof);
      part(wedge,x,z,h-.07,w,d,d*.18,colour);
    }
    function windowAt(x,z,h,w=1.05,t=1.32,trim=ivory){
      B(x,z,h,w+.23,.16,t+.22,trim);B(x,z+.095,h,w,.067,t,pane);
      B(x,z+.142,h,.065,.059,t,trim); B(x,z+.144,h+t*.16,w,.057,.058,trim);
      B(x,z+.13,h-t*.5-.093,w+.34,.26,.115,trim);
    }
    function entry(x,z,width=2.3){
      B(x,z,1.28,width*.74,.19,2.25,dark);
      for(let j of [-1,1])B(x+j*width*.175,z+.113,1.65,width*.28,.1,1.08,pane);
      for(let i=0;i<3;i++)B(x,z+1.23-i*.37,.075+i*.126,width+.4,.76,.158,grey);
      B(x,z+.6,2.56,width+.54,1.7,.19,sea);
      for(const j of [-1,1])B(x+j*width*.475,z+1.2,1.4,.15,.15,2.27,ivory);
    }
    function tree(x,z,h=3.1){
      R(x,z,h*.32,.12,.12,h*.64,wood);
      O(x,z,h*.78,.89,.92,h*.46,sage);
      O(x-.36,z+.22,h*.65,.7,.74,h*.3,0x596e35);
    }
    function person(x,z,c,cap=false,h=1){
      for(const i of [-1,1])B(x+.079*i,z,.191*h,.115,.159,.38*h,dark);
      B(x,z,.545*h,.339,.244,.391*h,c);
      for(const s of [-1,1])B(x+.209*s,z,.55*h,.105,.15,.34*h,c,0,0,.129*s);
      O(x,z,.862*h,.15,.15,.178*h,0xd4a37a);
      R(x,z,.973*h,cap?.177:.137,cap?.18:.14,.11*h,cap?dark:0x68422c);
    }
    function hedge(x,z,w){
      B(x,z,.14,w,.94,.28,0x987954);
      const n=Math.ceil(w*1.6);
      for(let i=0;i<n;i++){
        const s=x+w*((i+.5)/n-.5);
        O(s,z,.39,.45,.52,.32,i%3?sage:0x50602b);
        for(let j=-1;j<2;j++)O(s+j*.18,z+Math.sin(j*3+i)*.22,.63,.1,.095,.105,[0xd45a4a,0xffd682,ivory][i%3]);
      }
    }
    function bench(x,z,w=2.7){
      for(let t of [-1,1])B(x+t*w*.38,z,.18,.16,.51,.36,dark);
      B(x,z,.37,w,.48,.12,wood);B(x,z-.24,.62,w,.11,.41,wood);
    }
    function fence(x,z,n){
      for(let i=0;i<=n;i++)B(x+i,z,.54,.11,.103,1.08,wood);
      for(let h of [.31,.79])B(x+n*.5,z,h,n,.12,.13,wood);
    }
    if(lot.hub==='vitVillage'||lot.hub==='upVillage'){
      function batch(draw){
        finish();batches.clear();
        const layer=new T.Group();g.add(layer);
        draw();finish(layer);batches.clear();
        return layer;
      }
      (lot.hub==='upVillage'?anapaWeb.dzhemete:anapaWeb.vityazevo).buildLot(lot,{B,R,O,part,ring,sign,house,windowAt,entry,tree,person,hedge,bench,fence,g,T,mat,solid,batch});
      finish();
      continue;
    }
    if(lot.hub==='cy'){
      anapaWeb.tsibanobalka.buildLot(lot,{B,R,O,part,ring,sign,house,windowAt,entry,tree,person,hedge,bench,fence,
        g,T,solid,unit,lanternBatch,lightsAtNight});
      finish();
      continue;
    }
    if(lot.hub==='su'){
      anapaWeb.supsekh.buildLot(lot,{B,R,O,part,ring,sign,house,windowAt,entry,tree,person,hedge,bench,fence});
      finish();
      continue;
    }
    B(0,0,-1.24,w,d,2.44,id==='anStadium'?0x9c5e40:0x95816a);
    B(0,0,-.045,w-.1,d-.1,.095,id==='anMem'?0xb7af9a:id==='anStadium'?0xae6949:0xc2ad87);
    if(!['anStadium','anMem'].includes(id)){
      // Steps join each levelled courtyard to the sloping street.
      for(let i=0;i<4;i++)B(0,d*.5+.2+i*.34,-.67-i*.134,3.54,.42,1.31,stone);
      if(id!=='anOP')for(let s of [-1,1]){
        const spread=w*.5-2.2;
        B(s*(w*.5-spread*.5),d*.5-.18,.064,spread,.28,.13,stone);
        if(['anGather','anForge','anMuseum','anAid','anDK'].includes(id))continue;
        hedge(s*(w*.5-spread*.5),d*.5-.62,spread-.27);
      }
    }
    if(id==='anGather'){
      house(0,-3.3,10.45,4.4,2.76,ivory,0x776451);entry(0,-1.09);
      for(let j of [-4,-2.36,2.36,4])windowAt(j,-1.09,1.44,.85,1.23,sea);
      fence(-7,5.55,4);fence(3,5.55,4);tree(-6.2,-.44,4.7);tree(6.23,-1,4.26);
      B(.1,1.73,.65,2.7,.89,.14,wood);
      for(let s of [-1,1])B(s*1,1.73,.3,.2,.62,.6,dark);
      B(.22,1.68,.74,.62,.43,.024,ivory,0,.16);
      person(-.62,1.04,sea,true);person(.65,1.01,0x694834,true);
      for(let i=0;i<10;i++)person(Math.cos(.29*i+.21)*3,1.79+Math.sin(.29*i+.21)*2.02,[0x40595e,0x885940,0x5c503f,0xe2cdb0][i%4],i%4!==3,.94+.061*(i%3));
      bench(-5.1,2.55);bench(5.1,2.55);
    }
    if(id==='anForge'){
      house(-2.44,-2.3,6.1,5.2,2.9,0xc79962,0x675346);
      for(let x of [-4.33,-2.82])windowAt(x,.32,1.55,.8,1.09);
      B(-1,.37,1.01,1.52,.23,2.03,dark);
      B(2.94,-1.68,2.84,5.25,5.97,.2,0x935239,.095);
      for(let j of [.84,3.38,5.29])B(j,.94,1.26,.22,.21,2.59,wood);
      B(2.4,-2.2,1.55,1.94,1.35,3.1,brick);B(2.4,-2.2,3.63,.88,.84,2.5,brick);
      B(2.4,-2.2,4.82,1.15,1.08,.29,tile);
      B(2.4,-1.49,1.31,1.3,.12,.74,0x322c27);
      B(2.4,-1.418,1.12,1,.05,.22,0xf38737);
      for(let j=0;j<3;j++){
        const x=-4.5+j*1.69;
        part(ring,x,2.21,.793,.736,.736,.736,dark,0,0,0);
        for(let i=0;i<5;i++)B(x,2.21,.793,1.41,.11,.058,wood,0,0,i*Math.PI/5);
        R(x,2.21,.79,.147,.147,.28,stone,Math.PI/2);
      }
      R(3.9,2.46,.51,.66,.66,1.02,0x84644a); R(3.9,2.46,1.04,.7,.7,.092,0x444d4b);
      person(.12,1.88,0x5d4935,true);tree(-5.49,3.93);fence(.55,5.44,5);
    }
    if(['anPost','anMuseum','anAid'].includes(id)){
      const library=id==='anMuseum',post=id==='anPost',width=library?12.4:post?12:11.2;
      house(0,-1.28,width,5.95,library?3.77:3.26,library?0xe6aa6c:post?ivory:0xe9e1d3,post?0x687874:tile);
      entry(0,1.71);
      for(const i of [-4.42,-2.6,2.6,4.42]){
        if(!library&&!post&&i>0)continue;
        windowAt(i,1.72,1.56,1.05,1.35,post?sea:ivory);
      }
      if(post){
        sign('ПОЧТА',-3.54,1.84,2.82,3.21,.71);
        sign('СБЕРКАССА',3.54,1.84,2.82,3.82,.71);
        B(-1.69,1.96,1.37,.64,.41,.8,0x265177);B(-1.69,2.18,1.52,.49,.032,.06,0x182b33);
        R(-6.65,2.1,2.55,.1,.1,5.1,wood);B(-6.65,2.1,4.56,1.46,.113,.113,dark);
        bench(4.1,2.98);person(-2.07,2.59,0x704f44,true);
      }else if(library){
        sign('КЛУБ   ОПХ   «АНАПА»',0,1.84,3.13,7.23,.8,tile);
        for(let x of [-4.41,4.41]){
          for(let s of [-1,1])B(x+s*1.12,3.68,.96,.12,.15,1.9,wood);
          B(x,3.68,1.38,2.55,.145,1.58,sea);
          for(let i=-1;i<=1;i++)for(let j of [1.08,1.69]){
            B(x+i*.74,3.78,j,.613,.077,.49,ivory);
            B(x+i*.74,3.837,j,.48,.044,.33,i?0x846749:0x626755);
          }
          hedge(x,4.53,3.3);
        }
        person(2.34,4.16,sea);person(1.69,4.42,brick,false,.83);person(-2,3.5,0xa47644,true);
        tree(-6.61,1.89,4.28);tree(6.68,1.38,4.6);
      }else{
        B(3.51,1.78,1.22,3.49,.18,2.44,sea);
        for(let j=0;j<8;j++)B(3.51,1.9,.26+j*.28,3.43,.04,.027,ivory);
        sign('СКОРАЯ ПОМОЩЬ',-.29,1.87,2.92,5.44,.57,tile);
        const x=-2.87;
        B(x,3.78,.85,3.62,1.51,.94,ivory);B(x-.14,3.78,1.497,3.12,1.44,.58,ivory);
        B(x,4.573,.956,3.54,.063,.17,tile);B(x+1.46,3.78,1.5,.1,1.29,.49,pane);
        for(let j of [-1,1]){for(let i of [-1.16,1.19])R(x+i,3.78+j*.732,.38,.36,.36,.21,0x252928,Math.PI/2);
          for(let i of [-.86,-.05,.94])B(x+i,3.78+j*.726,1.5,.63,.048,.41,pane)}
        B(x-.14,3.78,1.803,3.32,1.55,.11,ivory); R(x+.67,3.78,1.99,.148,.148,.28,0x2a6793);
        person(1.59,3.42,ivory);tree(6,1.9,4.8);
      }
      if(post)hedge(-4.4,-4.43,3.86);
    }
    if(id==='anDK'){
      house(0,-1.45,16.46,8.75,4.97,0xe5bd85,0x9d503d);
      for(let x of [-6.91,-5.27,-3.63,3.63,5.27,6.91])windowAt(x,2.95,2.46,1,2.83);
      B(0,3.1,2.46,5.7,.79,4.92,ivory);
      for(let x of [-1.54,0,1.54])B(x,3.58,1.51,1.19,.25,2.72,sea);
      for(let x of [-2.58,-.87,.87,2.58]){
        R(x,4.69,2.4,.183,.183,4.16,ivory);R(x,4.69,4.22,.27,.27,.31,ivory);
      }
      B(0,4.22,4.71,6.3,2.68,.79,ivory);
      sign('ДОМ КУЛЬТУРЫ',0,5.58,4.706,5.81,.69,tile);
      for(let i=0;i<4;i++)B(0,6.44-i*.48,.069+i*.117,6.6-i*.21,.98,.14,grey);
      for(let s of [-1,1]){hedge(s*5.91,4.11,4.87);bench(s*5.78,5.85);tree(s*8.46,4.25,4.2)}
      person(-2.27,5.71,sea);person(-1.51,6.12,brick);person(.58,5.55,0xd3c58a);
    }
    if(id==='anOP'){
      house(-3.14,-3.68,11.86,5.55,3.1,0xd2ab70,0x687470);
      for(let j of [-7,-5,-3,-1,1])windowAt(j,-.89,1.63,.93,1.22);
      sign('ОПХ   «АНАПА»',-3.1,-.77,2.8,5.5,.63);
      for(let i=0;i<5;i++){
        const x=3.98+1.41*i;
        B(x,.08,.092,.89,13.2,.18,0x936b47);
        for(let j=0;j<6;j++)B(x,-6.27+j*2.52,.81,.083,.086,1.62,wood);
        for(let j=0;j<21;j++)O(x,-6.1+j*.6,1.084+.15*Math.sin(j),.562,.59,.56,[sage,0x485c35,0x91a449][(i+j)%3]);
      }
      for(let i=0;i<6;i++){
        let x=-8.12+i*1.74;
        B(x,2.39,.6,1.15,.88,1.07,[0x407972,0xe9bc68,ivory][i%3]);
        B(x,2.39,1.19,1.29,1.095,.146,0x77786c);
        B(x,2.86,.34,.7,.078,.099,dark);
      }
      tree(-8.79,4.97);tree(-6.7,5.12);fence(-5.15,6.4,7);person(1.52,1.78,ivory,true);
    }
    if(id==='anMem'){
      for(let x of [-4.84,4.84])for(let z of [-5.7,-2.2,1.9,5.7])tree(x,z,4.1);
      for(let i of [-1,1])hedge(i*2.83,4.09,2.81);
      for(let i=0;i<3;i++)B(0,-1.45,.115+i*.22,5.14-i*.68,4.28-i*.55,.23,grey);
      B(0,-1.45,1.43,2.19,1.83,1.65,stone);
      B(0,-.481,1.49,1.51,.11,.91,0x53504b);
      B(0,-1.45,2.37,2.44,2.04,.24,grey);
      const statue=group(x,y,floor,1965,id);statue.rotation.y=-angle;
      const metal=0x696b61;
      for(let j of [-1,1]){
        const v=solid(unit,mat(metal),statue);v.position.set(j*.247,3.017,-1.48);v.scale.set(.36,1.11,.47);
      }
      const torso=solid(new T.CylinderGeometry(.47,.691,1.35,8),mat(metal),statue);
      torso.position.set(0,4.03,-1.46);
      for(const [a,b,c,r] of [[0,5.01,-1.47,.343],[.65,4.006,-1.26,.23],[-.596,4.02,-1.32,.224],[.46,3.72,-.8,.33]]){
        let v=solid(leaf,mat(metal),statue);v.position.set(a,b,c);v.scale.set(r,r*(r<.3?2.45:1.17),r);
      }
      const shoulder=solid(unit,mat(metal),statue);shoulder.position.set(0,4.52,-1.47);shoulder.scale.set(1.23,.29,.69);
      const arm=solid(unit,mat(metal),statue);arm.position.set(.56,3.62,-1.04);arm.scale.set(.32,.33,.84);
      const cap=solid(new T.SphereGeometry(.363,12,6,0,Math.PI*2,0,Math.PI/2),mat(0x464d46),statue);cap.position.set(.4,3.8,-.716);
      const brim=solid(rod,mat(0x464d46),statue);brim.position.set(.4,3.8,-.716);brim.scale.set(.425,.062,.425);
      B(0,1.81,.126,2.57,1.83,.24,0x86746a);
      for(let i=-3;i<=3;i++)O(i*.205,1.865,.297,.174,.15,.12,0xa6322b);
    }
    if(id==='anStadium'){
      B(0,0,.054,32,55,.11,0x738b48);
      for(let i=-3;i<=3;i++)B(0,i*7.8,.118,32,3.9,.02,0x7d9554);
      for(let s of [-1,1]){
        B(15*s,0,.144,.146,51,.031,ivory);
        B(0,25.44*s,.144,30,.15,.034,ivory);
        B(0,18.64*s,.144,16,.144,.031,ivory);
        B(0,25.31*s,1.74,5,.11,.12,ivory);
        for(let j of [-1,1]){
          B(j*8,s*22,.144,.149,6.88,.031,ivory);
          B(j*2.46,s*25.31,.91,.12,.14,1.7,ivory);
        }
        for(let i=0;i<3;i++){
          B((18.8+i*1.07)*s,0,.35+i*.33,1.04,31,.7+i*.67,grey);
          B((18.8+i*1.07)*s,0,.75+i*.66,.93,30.4,.145,i%2?ivory:sea);
        }
        for(let z of [-26,26]){
          R(s*19,z,3.6,.142,.142,7.2,grey);
          B(s*19,z,7.33,2.21,.42,.91,ivory);
        }
      }
      B(0,0,.144,30,.132,.034,ivory);
      for(let i=0;i<42;i++){
        const a=i/42*Math.PI*2;
        B(Math.sin(a)*4.84,Math.cos(a)*4.84,.144,.751,.156,.036,ivory,0,a);
      }
      for(let i=0;i<14;i++)person(10*Math.sin(i*1.73),20*Math.cos(i*.72),i%2?brick:ivory,false,.89);
    }
    finish();
  }
};
