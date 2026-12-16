// Coordinates are local to the plot. B(x,z,elevation,width,depth,height,colour).
anapaWeb.dzhemete.buildLot=function(lot,kit){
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
  function vine(x,z,h,seed){
    B(x,z,h*.43,.115,.11,h*.86,wood);
    for(let i=-1;i<=1;i++){
      const a=x+i*.46,b=z+.12*Math.sin(seed+i);
      O(a,b,h+.09*Math.sin(seed*3+i),.64,.57,.53,[green,sage,0x939e3d,0x556b30][(seed+i+1)%4]);
      if(i)O(a,b+.38,h-.31,.14,.15,.23,seed%3?0x492f56:0xbfc358);
    }
  }
  function tractor(x,z){
    B(x,z,1.08,2.1,3.8,.72,teal);
    B(x,z+1,1.72,1.58,2.14,.91,0x39878b);
    B(x,z+2.09,1.65,1.36,.1,.76,iron);
    for(let i=-3;i<=3;i++)B(x+i*.16,z+2.17,1.66,.08,.08,.65,stone);
    B(x,z-1,2.24,1.96,1.76,1.72,slate);
    B(x,z-1,3.13,2.24,2.04,.2,ivory);
    R(x+.59,z+.38,2.45,.113,.113,2.3,iron);
    for(let i of [-1,1]){
      B(x+i*.49,z-.1,2.52,.88,.13,.8,0x20444f);
      B(x+i*.99,z-1,2.52,.08,1.28,.8,0x20444f);
      B(x+i*1.22,z-1,2.14,.66,2.18,.16,teal);
      O(x+i*.71,z+2.13,2,.19,.16,.19,ivory);
      for(let j of [-1,1]){
        const r=j<0?1:.66;
        R(x+i*1.29,z+j*1.22,r,r,r,.58,iron,0,0,Math.PI/2);
        R(x+i*1.59,z+j*1.22,r,r*.53,r*.53,.12,clay,0,0,Math.PI/2);
      }
    }
  }
  if(id==='dzSchool'){
    const first=lot.year===1903;
    pad(0xc0ad70);walk(0,3.3,3,6.4);stairs(0,3.2);
    walk(0,3.8,14,2);
    if(first){
      house(0,-2.62,12.6,5.6,3.7,plaster,clay);
      B(4,-3.3,4.7,.76,.77,2,0xbc7751);
      B(4,-3.3,5.63,.93,.88,.24,ivory);
      entry(0,.18);
      for(let x of [-4.78,-2.59,2.59,4.78])windowAt(x,.2,1.84,1.22,1.82);
      sign('ШКОЛА',0,.32,3.13,3.18,.83);
      for(let i=0;i<9;i++)person(-4.52+i%5*.92+(i>4?.42:0),3+Math.floor(i/5)*.81,[teal,clay,ivory,sky][i%4],i%3===0,1.08);
      person(1.02,3.4,teal,true,1.62);person(1.85,3.16,clay,false,1.52);
    }else{
      B(0,-2.76,2.85,15.2,5.5,5.7,0xf2dab0);
      for(let h of [.3,2.84,5.58])B(0,-2.76,h,15.45,5.7,.27,ivory);
      B(0,-2.76,5.82,15.78,5.93,.36,sky);
      for(let i of [-3,-2,-1,1,2,3])for(let h of [1.59,4.18])windowAt(i*2.15,0,h,1.48,1.45);
      B(0,0,3,2.08,.38,5.74,clay);entry(0,.21,2.26);sign('ШКОЛА',0,.29,4.08,2.65,.85);
      for(let i=0;i<3;i++)person(2.07+i*.75,3.77-.18*i,[sky,teal,ivory][i],false,1.35);
      bench(-3.64,2);bench(4,2);
    }
    for(let i of [-1,1]){
      tree(i*8,1,first?3.7:4.7);tree(i*7.85,4,3);
      hedge(4.62*i,5.36,4.6);fence(i<0?-9:2,6.25,7);
    }
  }else if(id==='djSand'){
    pad(0xe4c18a);
    for(let i=0;i<8;i++){
      O(-8+i*2.6,-5.7+Math.sin(i),-.38,3.2,2.5,1.54+.52*Math.cos(3*i),i%2?0xd4ac70:0xedc993);
      for(let j=0;j<4;j++)B(-9+i*2.6+j*.61,-3.2,1.04,.15,.15,2.15,wood);
    }
    for(let i=0;i<7;i++)B(0,-3.19+(i%2?.1:-.1),.18+i*.255,20,.135,.18,oak);
    for(let i=0;i<3;i++)for(let j=0;j<6;j++)vine(-9+j*2.46,-1.36+i*2.3,1.05,i*6+j);
    for(let i=0;i<3;i++){
      const z=-.65+3*i;tree(8.43,z,3.6);
      for(let k=0;k<8;k++)O(8.42+.85*Math.sin(k*2),z+.86*Math.cos(k*2),2.6+.5*Math.sin(k*5),.19,.18,.18,i===2?gold:red);
    }
    walk(-.38,6.46,20,2.32,0xedc993);
    crate(3.21,6.16);crate(4.8,6.16);crate(4.6,6.17,.92);
    person(1.95,6.48,clay,false,1.6);person(.94,6,teal,true,1.55);
    fence(-10.5,8,9);fence(1.5,8,9);stairs(0,2.5);
  }else if(id==='djOld'||id==='djWide'){
    const wide=id==='djWide',n=wide?5:8;
    pad(0xc69d67);walk(0,8.52,31,3.74);walk(0,-9,31,3.5);
    fence(-15,10.64,12);fence(3,10.64,12);tree(-13.33,8.89,4.5);
    for(let i=0;i<n;i++){
      const z=-6+i*12/(n-1);
      walk(-.36,z,28.44,1.24,0x98633b);
      if(wide){
        for(let j=0;j<7;j++)B(-14.35+j*4.68,z,1.23,.17,.19,2.46,stone);
        for(let h of [1.17,2.16])B(-.32,z,h,28.28,.074,.08,iron);
      }
      for(let j=0;j<13;j++)vine(-13.2+j*2.13,z,wide?1.88:.84,i*13+j);
    }
    if(wide)tractor(1.2,8.72);
    else{person(1,8.46,plaster,true,1.6);person(2.1,8.74,clay,false,1.55)}
    crate(-4,8.13);crate(-5.56,8.13);stairs(0,5);
  }
  else if(id==='djShop'){
    pad(0xbb9a71);walk(0,3.8,23,7.37);stairs(0,5);
    house(-.65,-4.41,19.5,6.6,4.87,0xb9653e,slate);
    for(let i of [-1,1]){
      B(-.9+i*1.52,-1,1.97,3,.18,3.94,teal);
      for(let j=0;j<4;j++)B(-.9+i*1.52,-.89,.43+j,2.96,.14,.12,iron);
      for(let x of [5,7.82])windowAt(-.66+i*x,-1.03,2.59,1.62,2.34);
    }
    sign('МАСТЕРСКИЕ',-.9,-.79,4.44,6.9,.85);
    for(let h of [6.82,8.35])B(7.45,-4.92,h,1.27,1.32,h>8?.33:3.1,h>8?ivory:clay);
    // Steam tractor. The boiler, wheels and flywheel share the same frame.
    B(-.43,3.84,1.86,8.4,2.76,.49,iron);
    R(-.63,3.84,2.84,1.09,1.09,7.2,0x325252,0,0,Math.PI/2);
    for(let x of [-4.25,-3.54,-1.26,.62,2.63])R(x,3.84,2.84,1.15,1.15,.16,brass,0,0,Math.PI/2);
    R(-3.48,3.84,4.84,.32,.32,2.72,iron);
    R(-3.48,3.84,6.21,.47,.47,.37,brass);
    R(-1.75,3.84,3.97,.45,.45,.92,brass);
    O(-1.75,3.84,4.42,.51,.51,.29,brass);
    function wheel(x,z,h,r,c){
      part(ring,x,z,h,r,r,r,iron);
      R(x,z,h,.22,.22,.45,brass,Math.PI/2);
      for(let i=0;i<6;i++)B(x,z,h,1.88*r,.17,.1,c,0,0,i*Math.PI/6);
    }
    for(let s of [-1,1]){
      wheel(-3.08,3.84+s*1.31,1.04,.93,red);
      wheel(2.18,3.84+s*1.58,1.69,1.53,red);
      B(3.42,3.84+s*1.26,3.23,.15,.15,3.33,iron);
      B(.32,3.84+s*1.26,4.24,.15,.15,1.4,iron);
    }
    B(1.87,3.84,4.93,3.94,3.43,.22,clay);wheel(-.26,5.17,3.18,.86,brass);
    person(-5.4,4.42,teal,true,1.61);person(-6.34,4.99,clay,true,1.63);
    for(let i=0;i<4;i++)B(8,3+i*.72,.46,4.87,.64,.87,oak);
    tree(-10.31,3,4);fence(-11,7.93,8);fence(3,7.93,8);
  }else if(id==='djMeeting'||id==='djSilver'){
    pad(wood);stairs(0,3.5);
    for(let i=0;i<20;i++)walk(0,-6.14+i*.65,15.95,.622,i%3?0xb88253:0xb07c4b);
    B(0,-6,3.41,15.9,.54,6.82,plaster);
    for(let y of [.8,6.58])B(0,-5.7,y,16,.21,y>5?.36:1.55,wood);
    for(let s of [-1,1]){
      B(7.78*s,-2.61,1.42,.43,7.22,2.84,plaster);
      B(7.78*s,-2.61,2.85,.46,7.4,.15,oak);
      windowAt(s*5.96,-5.61,3.97,1.96,3.24);tree(s*6.37,-3.48,2.52);
    }
    if(id==='djMeeting'){
      B(0,-5.62,3.89,8.56,.36,4.2,wood);
      B(0,-5.43,3.89,8.24,.11,3.94,0x284c41);
      sign('ДЖЕМЕТЕ • 1932',0,-5.34,5.08,7.8,1.24,0x284c41);
      for(let i=0;i<3;i++){
        const x=-2.83+i*2.83;
        B(x,-5.29,3.14,.083,.05,1.38,ivory);
        for(let j of [-1,1])B(x+j*.39,-5.29,3.65,.97,.05,.083,ivory,0,0,j*.57);
        for(let j=-i;j<=i;j++)O(x+j*.29,-5.2,3.84,.19,.09,.19,ivory);
      }
      B(0,0,1.47,11.86,4.87,.34,wood);
      for(let s of [-1,1]){
        for(let j of [-1,1])B(s*5.13,j*1.89,.76,.53,.53,1.54,wood);
        B(2.74*s,0,1.8,4.85,3.68,.37,plaster);
        for(let i=0;i<(s<0?4:2);i++)for(let j=0;j<6;j++)
          O(s*2.74+(j-2.5)*.71,(s<0?(i-1.5)*.84:(i-.5)*1.87),2.25,.36,.33,.32,j%3?green:sage);
        for(let i=0;i<2;i++){
          const x=s*(2+i*2.43);
          B(x,3.59,.66,1.49,1.34,.27,teal);B(x,4.18,1.37,1.45,.23,1.37,teal);
          for(let j of [-1,1])B(x+j*.53,3.59,.39,.19,.97,.79,wood);
        }
      }
    }else{
      sign('ДЖЕМЕТЕ',0,-5.63,5.25,8.37,1.62,teal);
      B(0,-.55,.53,8.53,4.35,1.02,teal);B(0,-.55,1.12,8.87,4.53,.27,ivory);
      B(1.99,-1.48,3.04,3.04,.41,3.56,brass);B(1.99,-1.25,3.04,2.73,.11,3.27,ivory);
      sign('ДИПЛОМ',1.99,-1.15,4,2.29,.75,clay);
      for(let i=0;i<5;i++)B(1.99,-1.12,2.48+.23*i,1.95-i*.085,.054,.045,wood);
      B(-1.74,0,2.36,.32,.53,2.3,wood);
      for(let s of [-1,1])B(-1.74+s*.63,-.23,4.18,.53,.13,2.25,red,0,0,-s*.44);
      const silver=0xd4e1de;
      R(-1.74,.22,2.98,1.43,1.43,.45,silver,Math.PI/2);part(ring,-1.74,.48,2.98,1.3,1.3,1.3,0x879597);
      for(let i=0;i<4;i++)for(let j=0;j<=i;j++)O(-1.74+(j-i*.5)*.34,.51,2.51+.31*i,.18,.12,.17,slate);
      sign('ЛЮБЛЯНА • 1961',0,1.67,.61,6.81,.94,teal);
      for(let s of [-1,1]){
        R(5.96*s,.52,1.27,1.16,1.16,2.5,oak);
        for(let h of [.3,1.25,2.21])R(5.96*s,.52,h,1.2,1.2,.15,iron);
        crate(4.79*s,3.3);crate(3.24*s,3.3);
      }
    }
  }else if(id==='PP-022'){
    pad(0x9ca259);stairs(0,3.72);
    walk(0,0,3.32,21);walk(0,0,30,3.15);
    for(let x of [-8,8])for(let z of [-6,6]){
      B(x,z,3.24,12.58,4.48,6.51,0xf7dfae);
      B(x,z,6.63,12.91,4.95,.3,ivory);
      B(x,z,6.8,11.97,4.32,.19,0xad7153);
      B(x+3.45,z-.4,7.06,2.36,2.21,.76,ivory);
      for(let i=0;i<3;i++){
        const h=1.18+2.11*i;
        B(x,z+2.56,h-.98,12.74,.96,.2,ivory);
        for(let k=-2;k<=2;k++){
          windowAt(x+2.38*k,z+2.24,h,1.62,1.44);
          B(x+2.38*k,z+2.97,h-.46,2.28,.13,.8,(i+k)%2?teal:sky);
          B(x+2.38*k+1.14,z+2.65,h,.14,.81,2.12,ivory);
        }
        for(let k of [-1,1])B(x+6.32*k,z,h,.1,2.67,1.2,teal);
      }
    }
    for(let s of [-1,1]){
      for(let i=0;i<4;i++)tree(s*(3.46+i*3.47),2.54,i%2?3.77:2.86);
      hedge(8*s,9.79,10.43);hedge(8*s,-2,9.82);
      B(s*1.68,9.87,1.66,.25,.25,3.31,wood);
      person(s*.61,6+s,sky,true);person(s*.8,4+s,red);
    }
    sign('ЗОЛОТЫЕ ПЕСКИ',0,10.03,3.1,6.12,1.14);
  }
};
