// Coordinates are local to the plot. B(x,z,elevation,width,depth,height,colour).
anapaWeb.vityazevo.buildLot=function(lot,kit){
  'use strict';
  const {B,R,O,part,ring,sign,house,windowAt,entry,tree,person,hedge,bench,fence,g,T,mat,solid,batch}=kit;
  const {id,w,d,outline}=lot;
  const ivory=0xffefcb,teal=0x276765,clay=0xa9432a,red=0xb83229,sky=0x5086aa,iron=0x36434a,plaster=0xe6ca96,
    gold=0xe3aa3d,wood=0x75452c,oak=0xb87943,slate=0x627578,sage=0x779642,green=0x4d713e,stone=0xbab3a4,brass=0xb9823a;
  function pad(color){
    B(0,0,-1.23,w-.03,d-.03,2.4,0x966d50);
    B(0,0,-.061,w,d,.18,color);
  }
  function walk(x,z,width,depth,color=0xdbc29a){B(x,z,.047,width,depth,.036,color)}
  function stairs(x,width){
    for(let i=0;i<5;i++)B(x,d/2+.24+i*.36,-.87-.2*i,width,.46,1.71,stone);
  }
  function crate(x,z,h=.04){
    B(x,z,h+.34,1.36,.96,.68,oak);
    for(let y of [.12,.44,.68])B(x,z,h+y,1.4,1,.062,wood);
    for(let i=0;i<6;i++)O(x-.44+.44*(i%3),z-.21+.42*(i%2),h+.75,.24,.25,.19,i%2?0x493451:0x684875);
  }
  function vines(x,z,n){
    for(let k=0;k<n;k++){
      const a=x+k*1.72;
      R(a,z,.87,.084,.084,1.7,wood);
      for(let j=0;j<3;j++){
        O(a+(j-1)*.52,z,1.52+.22*(j%2),.73,.63,.74,k%2?sage:green);
        O(a+(j-1)*.46,z+.47,1.13,.22,.21,.33,j%2?0x664160:0x493451);
      }
    }
    B(x+.86*(n-1),z,.9,1.72*n,.068,.084,wood);
  }
  if(outline){
    // Extrude the actual closed perimeter. Openings and floors are illustrative.
    const hall=id==='vitHall',height=hall?7.4:9.16;
    const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
    function slab(h,depth,color){
      const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
      geo.rotateX(-Math.PI/2);
      const m=solid(geo,mat(color),g);m.position.y=h;
    }
    slab(-1.85,2.34,0x93806a);slab(.49,height-.49,hall?plaster:0xe9c9ad);slab(height,.24,slate);
    for(let i=0;i<outline.length;i++){
      const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length],a=Math.atan2(v-z,u-x);
      const half=Math.hypot(u-x,v-z)*.5,c=Math.cos(a),s=Math.sin(a);
      function wall(t,r,h,width,depth,tall,color){
        B((x+u)*.5+c*t+s*r,(z+v)*.5+s*t-c*r,h,width,depth,tall,color,0,-a);
      }
      wall(0,.01,height,2*half+.15,.47,.29,ivory);
      if(i===(hall?15:0)){
        for(let l=0;l<4;l++)wall(0,1.12+l*.37,.36-.16*l,half*1.72,2.26,.28,stone);
        wall(0,.09,1.87,half*1.59,.18,2.96,teal);
        for(let k=-3;k<=3;k++)wall(k*.91,.2,1.86,.076,.09,2.87,ivory);
        wall(0,.91,hall?5.85:3.26,half*2.08,2.63,.37,hall?clay:teal);
        if(hall){
          for(let k of [-3.84,-2.14,2.14,3.84])wall(k,1.67,3.05,.46,.54,5.25,ivory);
          wall(0,.12,4.31,7.77,.19,1.58,slate);
          wall(0,.12,6.53,7.75,.24,.28,ivory);
          continue;
        }
      }
      const n=Math.floor(2*half/2.34);
      for(let k=0;k<n;k++){
        const t=half*((2*k+1)/n-1);
        for(let j=(!hall&&i===0?1:0);j<(hall?1:3);j++){
          const h=hall?3.7:2.06+2.86*j,l=hall?3.62:1.55;
          wall(t,.051,h,1.63,.13,l+.25,ivory);wall(t,.14,h,1.41,.08,l,0x425963);
          wall(t,.21,h,.064,.05,l,ivory);wall(t,.211,h+l*.19,1.42,.05,.058,ivory);
          wall(t,.17,h-l/2-.16,1.71,.32,.13,stone);
        }
      }
    }
    return;
  }
  if(id==='vtClass'){
    pad(wood);
    for(let i=0;i<13;i++)walk(0,i-6,15.78,.975,i%2?0xb87e53:0xc38d5e);
    B(0,-6.29,2.8,16,.39,5.61,ivory);
    B(0,-6.05,1.08,16,.17,2.13,teal);
    B(-1.04,-5.9,3.18,7.38,.21,3.48,wood);
    B(-1.04,-5.75,3.18,7.09,.12,3.19,0x203e39);
    sign('12 + 8 = 20',-1.04,-5.67,3.28,5.95,1.48,0x203e39);
    B(-1.04,-5.54,1.57,7.45,.52,.11,oak);
    for(let i=0;i<7;i++){
      const x=3.82+i*.39;
      B(x,-5.68,3.33,.06,.12,2.45,wood);
      for(let j=0;j<6;j++)O(x,-5.58,2.29+j*.28+(j>=i?.61:0),.166,.16,.157,j%2?clay:gold);
    }
    for(let j of [-1,1])B(4.98,-5.69,3.38+j*1.37,3.16,.19,.23,wood);
    for(let s of [-1,1]){
      B(s*7.82,-3.3,2.64,.34,6.24,5.27,plaster);
      B(s*7.82,3.1,.69,.34,6.75,1.38,teal);
      for(let z of [-4.85,-1.89]){
        B(s*7.6,z,3.11,.18,2.53,3.44,ivory);B(s*7.49,z,3.11,.11,2.26,3.18,sky);
        B(s*7.38,z,3.11,.12,.08,3.18,ivory);B(s*7.38,z,3.61,.12,2.26,.09,ivory);
      }
    }
    // A teaching scene, with no attempt to portray any particular person.
    person(-3.2,-4.21,iron,false,1.86);
    for(let x of [-3.48,3.48])for(let z of [-1.59,1.43,4.45]){
      B(x,z,1.03,4.53,1.09,.14,wood,-.12);
      for(let s of [-1,1]){
        B(x+s*1.88,z,.54,.19,.93,1.03,wood);
        B(x+s*.93,z,1.14,1.04,.77,.046,ivory,-.12);
        B(x+s*.93,z,1.18,.023,.78,.024,stone,-.12);
        person(x+s*1.11,z+1.02,s<0?teal:0x635552,false,1.46);
      }
      bench(x,z+1.42,4.47);
    }
  }
  if(id==='vtPress'){
    pad(0xbf9a70);
    house(-.85,-3.99,17.33,7.08,4.56,plaster,clay);
    for(let x of [-7.82,-5.47,3.18,5.74])windowAt(x,-.4,2.42,1.4,1.98);
    for(let s of [-1,1]){
      B(-1.18+s*1.15,-.34,1.95,2.24,.19,3.83,wood);
      B(-1.18+s*1.15,-.21,1.98,.14,.12,4.21,oak,0,0,s*.51);
      B(-1.18+s*1.15,-.2,3.66,2.26,.13,.14,oak);
    }
    for(let x of [-8.59,-6.64,-4.69]){
      R(x,2.18,1.26,.89,.89,2.39,oak);
      for(let h of [.31,1,1.86,2.31])R(x,2.18,h,.932,.932,.097,iron);
    }
    const px=4.47;
    B(px,3.16,.56,4.81,3.38,.41,wood);
    R(px,3.16,1.51,1.52,1.52,1.65,oak);
    for(let i=0;i<20;i++){
      const a=Math.PI*i/10;
      B(px+1.51*Math.sin(a),3.16+1.51*Math.cos(a),1.55,.37,.11,1.73,wood,0,a);
    }
    for(let h of [1.01,2.04])R(px,3.16,h,1.62,1.62,.12,iron);
    for(let i of [-1,1])B(px+i*2.03,3.16,2.02,.37,.42,4.07,wood);
    B(px,3.16,4.03,4.95,.5,.42,wood);R(px,3.16,3.62,.174,.174,2.87,iron);
    B(px,3.16,4.96,2.88,.18,.17,iron);
    for(let k=0;k<4;k++)crate(-8.9+k*1.8,5.7);
    person(.51,3.4,teal,true,1.48);person(1.25,4.07,ivory,false,1.31);
    vines(-9.57,7.73,6);tree(-10.49,.33,4.88);tree(9.86,2.16,5.5);tree(9.33,-5.11,4.57);
    fence(3.21,8.48,8);stairs(0,5.22);
  }
  if(id==='vtCotton'){
    pad(0xb78a52);walk(0,7.55,28,2.26);
    for(let j=0;j<8;j++){
      const z=-8.26+j*1.86;
      walk(-.2,z,25.32,1.04,0x794b31);
      for(let i=0;i<20;i++){
        const x=-12.28+i*1.27,h=1.03+.25*Math.sin(i+3.03*j);
        B(x,z,.56,.091,.11,h,wood);
        O(x,z,h*.75,.84,.69,.51,(i+j)%3?green:sage);
        for(let k=0;k<3;k++){
          const a=2.1*k+j+i;
          O(x+.39*Math.cos(a),z+.34*Math.sin(a),h+.26+.114*k,.258,.245,.24,ivory);
        }
      }
    }
    for(let i=0;i<5;i++){
      let x=-11+i*1.55;R(x,7.56,.62,.7,.7,1.16,oak);O(x,7.56,1.25,.78,.7,.48,ivory);
      R(x,7.56,1.01,.726,.726,.073,wood);
    }
    person(-2.87,7.28,clay,false,1.61);person(-1.56,7.68,teal,false,1.63);
    for(let x of [3.1,6.38,9.66])B(x,7.6,1.19,3,2.5,2.21,ivory);
    for(let x of [3.1,6.38,9.66])for(let i of [-1,1])B(x+i*.77,7.6,1.19,.13,2.54,2.27,wood);
    for(let i of [-1,1])tree(i*12.98,7.21,4.2);fence(-13,-9.92,26);
  }
  if(id==='vtBees'){
    pad(0xa2a963);walk(0,1,2.16,16);
    for(let s of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      if(j===0&&i===2)continue;
      const x=s*(2.83+i*3.1),z=-6+j*3.78;
      B(x,z,.19,1.8,1.7,.32,wood);
      B(x,z,.92,1.69,1.55,1.22,[teal,0xe6af45,sky,ivory][(i+j)%4]);
      B(x,z+.79,.69,.83,.08,.105,iron);B(x,z+1.01,.58,1.34,.546,.098,oak);
      B(x,z,1.61,1.94,1.84,.186,ivory);
      B(x,z,1.76,2,1.95,.13,j%2?slate:clay);
    }
    for(let s of [-1,1]){
      for(let j=0;j<4;j++)tree(s*11.52,-6+j*4,3.61+(j%3)*.65);
      hedge(s*6.66,8.15,9.31);
    }
    fence(-12,-8.51,24);person(-.12,2.19,ivory,true,1.52);
    R(.46,2.28,.45,.29,.29,.76,stone);stairs(0,2.64);
  }
  if(id==='vtField'){
    pad(0xb69b64);
    walk(0,0,31,20,0x829545);
    for(let i=-3;i<=3;i++)walk(i*4,0,2,19.7,0x8f9e52);
    const line=(x,z,a,b)=>B(x,z,.087,a,b,.032,ivory);
    line(0,0,.097,19);
    const circle=new T.TorusGeometry(2.84,.061,6,44);
    part(circle,0,0,.112,1,1,1,ivory,Math.PI/2);
    for(let i=0;i<9;i++){
      const x=-16+4*i;
      if(i!==4)tree(x,-12.1,2.8+.52*(i%3));
    }
    for(let s of [-1,1]){
      line(0,s*9.5,30,.099);line(s*15,0,.09,19.1);
      for(let j of [-1,1]){
        line(s*12.88,j*4.77,4.24,.099);
        B(s*15,j*1.86,.89,.12,.12,1.81,ivory);
        B(s*15.67,j*1.86,.1,1.34,.091,.087,wood);
        B(s*15.67,j*1.86,.93,.065,.067,2.21,ivory,0,0,s*.66);
        B(s*15.14,j*9.63,.66,.062,.07,1.24,wood);
        B(s*15.43,j*9.63,1.09,.55,.09,.38,red);
      }
      line(10.77*s,0,.1,9.52);
      B(s*15,0,1.77,.12,3.83,.12,ivory);
      for(let j=-4;j<=4;j++)B(s*15.67,j*.365,.93,.035,.038,2.16,ivory,0,0,s*.66);
      tree(16.48*s,-7.41,3.26);tree(16.14*s,6.12,2.86);
      for(let i=0;i<14;i++){
        person(s*(2.14+i*.914),-10.74-(i%3)*.51,[ivory,wood,clay,teal][i%4],i%3===0,1.23);
        if(i%3!==0)person(s*(1.9+i*.842),11.23+(i%2)*.34,[sky,plaster,clay][i%3],false,1.16);
      }
      const players=[[14.48,.46],[11.56,-4],[9.56,2.33],[8.49,6.23],[5.01,-6.83],[6,-1.34],[3.17,4.42],[1.74,1.09],[-2.8,-2.36],[-6.23,-4.88],[-8.36,.74]];
      players.forEach(([x,z],i)=>person(s*x,s*z,i===0?gold:s>0?teal:ivory,false,1.28));
    }
    O(2.11,1.47,.289,.222,.222,.222,0x502e20);
  }
  if(id==='vtVines'){
    pad(0xb39959);
    for(let i=0;i<7;i++){
      const z=-10.89+2.42*i;
      walk(0,z,33.78,1.16,wood);
      vines(-15.53,z,9);vines(2.31,z,9);
    }
    walk(0,8.85,36,5.67,0xd3b481);
    for(let x of [-14,15.46])tree(x,7.89,4.7);
    for(let i=0;i<5;i++)for(let j=0;j<2;j++)crate(-11.45+i*1.54,8.18+j*1.27);
    person(-2.51,8.38,ivory,false,1.61);person(-1.44,7.38,clay,false,1.56);
    B(6.43,8.86,1.26,10.5,3.52,.62,iron);
    B(2.71,8.86,2.53,2.52,3.51,2.41,teal);B(1.11,8.86,1.95,1.94,3.38,1.22,teal);
    B(2.64,8.86,3.1,2.07,3.61,1.01,iron);
    B(1.42,8.86,3.09,.15,3.29,.94,iron);
    B(2.72,8.86,3.84,2.82,3.84,.24,teal);
    for(let s of [-1,1]){
      B(8.06,8.86+1.79*s,2.06,7.44,.17,1.16,sky);
      for(let x of [2.26,9.7]){
        R(x,8.86+s*1.6,.89,.87,.87,.49,iron,Math.PI/2);
        R(x,8.86+s*1.87,.89,.42,.42,.12,stone,Math.PI/2);
      }
      B(.09,8.86+1.18*s,1.91,.146,.49,.42,ivory);
      B(8.11+s*3.67,8.86,2.07,.23,3.61,1.18,sky);
    }
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)crate(5.5+i*1.64,8.28+j*1.23,1.75);
  }
  if(id==='vtCamp'){
    pad(0x9ea64e);walk(0,1,6.2,28);
    for(let s of [-1,1]){
      for(let j=0;j<2;j++){
        const x=s*10.4,z=-10.06+j*11.18;
        house(x,z,12.41,5.47,3.26,ivory,j===0?teal:0x9a482d);
        entry(x,z+2.79,1.81);
        for(let l of [-4.7,-2.62,2.62,4.7])windowAt(x+l,z+2.76,1.71,1.25,1.46,teal);
        walk(x,z+5.41,15,2.33);
        for(let l of [-1,1])bench(x+l*3.42,z+4.07,2.68);
        tree(s*17.82,z+.58,5.88);tree(s*16.46,z+4.76,5.15);
        person(x+1.44,z+5.81,sky,true,1.19);person(x+.66,z+5.44,red,false,1.09);
      }
      hedge(s*9.21,8.65,10.82);tree(s*14.77,11.02,4.13);
      fence(s<0?-19:3,13.7,16);
      B(3.42*s,13.7,2.33,.68,.77,4.66,ivory);
      for(let i=0;i<4;i++)person(s*1.67,3.24+i*1.42,i%2?ivory:sky,false,1.13);
    }
    sign('ПИОНЕРСКИЙ ЛАГЕРЬ',0,14.1,4.58,8.39,1.31,clay);
    R(0,-6.29,.26,2,2,.52,stone);R(0,-6.29,4.01,.094,.094,8.1,ivory);
    for(let j=0;j<9;j++)B(.22+.39*j,-6.29+.21*Math.sin(j),7.04+.097*Math.cos(j),.42,.19,1.74,red,0,-.43*Math.cos(j));
    stairs(0,6.15);
  }
  if(id==='vtResort'){
    pad(0xc9a776);walk(0,1.8,5.8,25);
    for(let i=-5;i<=5;i++){
      const x=3.73*i;
      tree(x,-12.94,3.98+Math.sin(i*1.71));
      for(let j=0;j<4;j++)O(x+j*.72,-12.46,1.05,1.09,.77,1.38,j%2?sage:green);
    }
    for(const s of [-1,1]){
      const x=s*9.68;
      B(x,-7.01,3.87,17.33,7.89,7.74,ivory);
      B(x,-7.01,7.85,17.93,8.32,.37,teal);
      B(x,-7.01,.25,17.86,8.25,.48,stone);
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
        const xx=x+i*3.19,y=.44+j*2.35;
        windowAt(xx,-3.02,y+1.1,2.18,1.84,stone);
        B(xx,-2.23,y,3.18,1.66,.19,ivory);
        B(xx,-1.46,y+.58,3.17,.13,.91,(i+j)%3?sky:teal);
        B(xx,-1.4,y+1.06,3.17,.19,.096,ivory);
        B(xx-1.54,-2.28,y+.63,.13,1.62,1.23,ivory);
      }
      walk(x,.24,17.95,2.6);
      walk(x,6.38,12.18,8.53,0xabaa68);
      for(let j=0;j<3;j++)bench(x-3.52+j*3.52,9.12);
      for(let j=0;j<4;j++)B(s*3.24,2.41+j*2.87,1.54,.12,.12,3.19,iron);
      for(let j=0;j<4;j++)O(s*3.24,2.41+j*2.87,3.31,.353,.35,.37,ivory);
    }
    B(0,-3.5,2.44,5.76,6.17,4.88,plaster);entry(0,-.35,3.64);
    sign('ЖУРАВУШКА',0,-.34,3.82,5.25,1.22,teal);
    // Seasonal objects are separate batches, with a single shared building.
    lot.seasons=[false,true].map(fall=>batch(()=>{
      for(let s of [-1,1]){
        for(let j=0;j<6;j++){
          const x=s*(17.59+.5*(j%3)),z=-4.13+j*3.04,h=4.2+j%3;
          R(x,z,h*.39,.18,.18,h*.78,wood);
          O(x,z,h*.72,1.78,1.72,h*.45,fall?(j%2?gold:0xb95a28):(j%2?sage:green));
        }
        for(let j=0;j<4;j++){
          const x=s*(4.67+j*3.51);
          if(fall){
            for(let t=0;t<14;t++)O(x+1.69*Math.cos(t*3.7),6+4.71*Math.sin(2*t+j),.127,.25,.18,.071,t%2?gold:clay);
          }else{
            R(x,11.46,1.18,.058,.058,2.36,wood);
            for(let k=0;k<4;k++)R(x,11.46,2.27+k*.21,1.63-.37*k,1.63-.37*k,.25,k%2?ivory:(j%2?red:sky));
            B(x,12.67,.31,1.23,2.61,.3,ivory);
          }
        }
        if(fall){
          person(s*1.7,4.63,teal,false,1.57);person(s*.85,5.18,clay,false,1.54);
          person(s*8.46,8.73,wood,true,1.49);
        }else{
          for(let k=0;k<9;k++)person(s*(5.72+k%3*3.72),3.12+Math.floor(k/3)*1.95,[sky,red,ivory][k%3],k%2,1.13);
          for(let k=0;k<7;k++)B(s*3.28,2.48+k*1.33,3.19-.53*Math.sin(k*.52),.091,.93,.63,[red,ivory,sky][k%3]);
        }
      }
    }));
    anapaWeb.vityazevo.setAutumn(false);
    stairs(0,5.5);
  }
};
