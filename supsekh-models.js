// These illustrative scenes use the same local axes and instanced primitives as Anapskaya.
// The tour stills are captured from this geometry, without an additional asset loader.
anapaWeb.supsekh.buildLot=function(lot,kit){
  const {B,R,O,part,ring,sign,house,windowAt,entry,tree,person,hedge,bench,fence}=kit;
  const {id,w,d}=lot;
  const cream=0xffefcf,white=0xfff5dc,green=0x375d50,teal=0x32616c,blue=0x447897,red=0xac4433;
  const umber=0x70472c,oak=0xb57c42,sand=0xe7bf80,dark=0x473b32,iron=0x38494d,stone=0xb2a591;
  const farm=['suVines','suGarden','suHouses','suEstate','suSurvey'].includes(id);
  const indoors=['suClass','suDisplay','suMusic'].includes(id);
  B(0,0,-1.06,w,d,2.1,0x927759);
  B(0,0,-.045,w-.03,d-.03,.105,farm?0x9ca05b:indoors?0x916345:0xccb187);
  const plum=0x583757,grape=0xc6ce58;
  function crate(x,z,n=1,harvest=grape){
    for(let i=0;i<n;i++){
      const y=i*.52;
      B(x,z,y+.23,1.08,.76,.44,umber);
      for(const s of [-1,1]){
        for(const h of [.11,.35])B(x,z+s*.39,y+h,1.12,.071,.165,oak);
        for(const t of [-1,1])B(x+s*.515,z+t*.358,y+.26,.1,.13,.52,sand);
      }
      if(i+1===n)for(let k=0;k<8;k++)O(x-.36+k%4*.245,z-.15+Math.floor(k/4)*.26,y+.47,.17,.17,.138+.046*(k%2),harvest);
    }
  }
  function fruitTree(x,z,seed){
    const h=3.12+Math.sin(seed)*.35;
    R(x,z,h*.32,.165,.165,h*.64,umber);
    for(const s of [-1,1])R(x+s*.29,z,1.51,.1,.1,1.3,umber,0,0,s*-.61);
    const leaf=[0x72873a,0x517431,0x658442][seed%3];
    for(const s of [-1,1])O(x+s*.51,z,h*.76,1.08,1.3,.99,leaf);
    O(x,z,h,1.15,1.14,1.02,leaf);
    for(let i=0;i<14;i++){
      const t=2.4*i+seed,r=i%3?.98:.72;
      O(x+Math.sin(t)*1.47*r,z+Math.cos(t)*1.32*r,h*(i%3?.8:1.04)+.27*Math.sin(i),.16,.155,.17,i%3?0xe89c34:0xdf5734);
    }
  }
  function row(x,z,n,seed){
    B(x,z,.028,1.55,n*1.35,.052,0x95784f);
    const length=1.35*(n-.4);
    for(let j=0;j<=3;j++)B(x,z+length*(j/3-.5),.85,.13,.13,1.7,umber);
    for(const h of [.55,1.1])B(x,z,h,.08,length,.07,stone);
    for(let j=0;j<n;j++){
      const v=z+(j-(n-1)/2)*1.35;
      O(x,v,.85,.67,.91,.56,[0x658139,0x739331,0x8c9f39,0x5a782c][(j+seed)%4]);
      for(let s of [-1,1])O(x+s*.5,v+.09,.61,.157,.16,.265,seed%2?plum:grape);
    }
  }
  function wagon(x,z){
    B(x,z,.78,3.54,1.75,.26,umber);
    for(const s of [-1,1]){
      B(x,z+.83*s,1.16,3.45,.1,.5,oak);
      B(x+3.46,z+.54*s,.62,3.6,.096,.11,umber,0,0,-.12);
      for(const t of [-1,1]){
        const u=x+t*1.12,v=z+s*.97;
        part(ring,u,v,.57,.53,.53,.53,iron);
        for(let i=0;i<5;i++)B(u,v,.57,1.05,.084,.063,oak,0,0,i*Math.PI/5);
        R(u,v,.57,.123,.123,.25,umber,Math.PI/2);
      }
    }
    for(let i=-1;i<=1;i++)O(x+1.01*i,z,1.37,.73,.77,.32,i?plum:grape);
  }
  function path(x,z,width,depth){B(x,z,.016,width,depth,.028,0xc0a374)}
  if(id==='suVines'){
    for(let i=0;i<8;i++)row(-9.8+i*2.7,-2.36,8,i);
    path(0,5.9,w,5.02);
    for(const dx of [-3,0,3])for(const dz of [3.87,6.86])B(-6.77+dx,dz,1.49,.18,.18,2.98,umber);
    for(let i=0;i<10;i++)B(-9.92+i*.7,5.38,3.07,.72,4.36,.13,i%2?0xa64e34:cream,.14);
    for(let i=0;i<5;i++)crate(-9.4+i*1.19,5.65,1+i%3,i%2?plum:grape);
    wagon(.8,5.8);person(-2,5.39,teal,true);person(3.69,4.9,cream);
    tree(10.49,4.55,4.5);tree(9.28,5.78,3.6);
    fence(-11,8.14,7);fence(6,8.14,5);
  }
  if(id==='suGarden'){
    path(0,.1,4,d-.25);path(.1,2.51,w-.6,2.11);
    for(let s of [-1,1])for(let i=0;i<2;i++)for(let j=0;j<4;j++)fruitTree(s*(4.15+5*i),-7.15+j*4.68,i+j+(s+1));
    for(let i=0;i<5;i++)crate(-2.01+(i%2)*1.09,3.38+Math.floor(i/2)*1.04,1+i%2,i%2?0xd25738:0xe49d2e);
    person(.75,2.83,red);person(1.48,3.64,white,true);
    for(let t of [-1,1])B(2.98+t*.47,.52,1.52,.118,.145,3.4,umber,.41);
    for(let i=0;i<8;i++)B(2.98,1.1-i*.171,.22+i*.38,1.09,.135,.091,sand);
    fence(-11,9,9);fence(2,9,9);
    for(let t of [-1,1])B(1.84*t,8.82,1.49,.18,.24,2.98,umber);
    B(0,8.82,2.88,4.55,.28,.21,oak);
  }
  if(id==='suHouses'){
    path(0,4,w,3.15);
    for(let s of [-1,1]){
      const x=6*s,z=s*1.42-3.68;
      house(x,z,8.63,4.72,2.94,white,s>0?red:0x8b684e);
      B(x+2.55*s,z-.56,3.61,.61,.72,1.96,white);
      B(x+2.55*s,z-.56,4.51,.81,.91,.21,red);
      entry(x,z+2.39,1.64);
      for(let t of [-1,1])for(let k of [1.93,3.39])windowAt(x+t*k,z+2.4,1.59,.78,1.15,s>0?blue:green);
      hedge(x+2.72,z+3.64,3.14);hedge(x-2.72,z+3.64,3.14);
    }
    for(let [x,z,i] of [[-11.4,-1,1],[-9.71,1.1,3],[-1.4,-2,4],[.7,-5,2],[11.5,1.64,0],[-10,7,5],[9,6.75,6]])fruitTree(x,z,i);
    fence(-8,2.21,6);fence(1,2.21,4);fence(7,2.21,5);
    bench(-2.6,2.92);person(-5.4,3.7,red);person(-4.5,3.88,teal);
  }
  if(id==='suEstate'){
    path(2,3.8,20.33,10.64);
    house(1.85,-4.73,15.77,6.16,4.38,sand,0x8c422f);
    for(let x of [-3.32,1.85,7.02]){
      B(x,-1.6,1.6,3.34,.27,3.14,umber);
      for(let s of [-1,1]){
        B(x+s*.8,-1.43,1.54,.12,.1,3.04,oak);
        B(x+s*.84,-1.42,1.57,.14,.08,3.32,oak,0,0,s*.498);
      }
    }
    sign('СОВХОЗ  «СУ-ПСЕХ»',1.85,-1.49,3.78,8.02,.92,0x793f2f);
    for(let i=0;i<2;i++)row(-11+i*2.55,-.25,12,1+i);
    for(let i=0;i<6;i++)crate(-4.91+i%3*1.27,1.11+Math.floor(i/3)*1.09,i<3?3:2,i%2?plum:grape);
    for(let i=0;i<4;i++){
      const x=7.21+i%2*1.84,z=2.05+Math.floor(i/2)*1.78;
      R(x,z,.83,.76,.76,1.66,oak);
      for(let h of [.17,.85,1.45])R(x,z,h,.79,.79,.106,iron);
    }
    wagon(-2.16,6.2);person(.24,4.78,teal,true);person(1.1,4.48,cream,true);
    fence(-7,9,4);fence(3,9,9);tree(11.25,-3.3,5);tree(11.12,-6.76,4.7);
  }
  if(id==='suCouncil'){
    house(0,-2.02,11.67,5.58,3.65,0xe6c699,0x716352);
    for(let x of [-4.62,-2.74,2.74,4.62])windowAt(x,.81,1.63,1.07,1.63,white);
    entry(0,.78);sign('СЕЛЬСОВЕТ',0,.95,3.21,4.75,.67,0x873828);
    B(-3.7,-2.55,4.55,.59,.63,1.83,red);
    for(let x of [-4.5,-1.45])B(x,3.51,.98,.14,.18,1.96,umber);
    B(-2.97,3.51,1.61,3.35,.19,1.74,green);
    for(let i=0;i<4;i++)B(-4.14+i*.765,3.63,1.58+.1*(i%2),.59,.066,.83,cream,0,0,i===2?.07:0);
    person(-3.26,4.46,blue,true);person(-2.44,4.33,red);
    bench(4.33,2.55);tree(6.51,-.4,4.3);tree(-6.35,1.4,4.71);
    path(0,4.03,2.9,3.89);hedge(4.59,4.7,5.04);
  }
  if(id==='suStore'){
    B(-.53,-1.95,1.94,13.55,6.83,3.88,0xe6bf8c);
    B(-.53,-1.95,.28,13.74,7.01,.56,stone);
    B(-.53,-1.95,3.87,14.01,7.38,.29,green);
    B(-.53,1.55,3.38,13.87,.35,.81,teal);
    sign('С Е Л Ь П О',-.52,1.75,3.38,5.64,.77,teal);entry(-.6,1.51);
    for(let s of [-1,1]){
      const x=-.51+s*3.71;
      windowAt(x,1.51,1.63,3.76,1.96);
      for(let j=0;j<8;j++){
        B(x-1.89+.54*j,2.1,2.88,.55,1.36,.1,j%2?0xb0452d:white,.32);
        B(x-1.89+.54*j,2.73,2.57,.55,.09,.31,j%2?0xb0452d:white);
      }
    }
    for(let i=0;i<5;i++)crate(1.38+1.16*i,3.09,i%2?2:1,[0xcc3726,0xf2ba42,grape,plum,0x6a8c32][i]);
    person(-1.16,4.42,red);person(-.33,4.33,cream,false,.83);person(3.55,4.16,blue,true);
    tree(7.11,.16,4.93);bench(-5.09,3.31);hedge(-5.3,5.6,5.48);hedge(5.15,5.6,5.61);
  }
  if(id==='suSurvey'){
    for(let i=0;i<3;i++)row(-9.24+2.42*i,-.37,10,i);
    for(let i=0;i<2;i++)row(6.78+2.35*i,-.89,9,i);
    path(1,.21,8.85,13.99);
    for(let i=0;i<17;i++)B(1.39,-3.84+i*.54,.044,7,.27,.055,i%2?0xa4764b:0xab8357,0,-.08);
    for(let j=0;j<28;j++){
      const t=2.4*j,x=.26+Math.cos(t)*(1+j*.079),z=1.12+Math.sin(t)*2.46;
      B(x,z,.136,.22+(j%4)*.06,.22,.11,j%2?0xb4532e:0xe49961,0,t);
    }
    for(let j=-1;j<2;j++){
      B(4.29,j*3.2,.92,.097,.097,1.83,cream);
      B(4.64,j*3.2,1.63,.65,.062,.36,0xd9512c);
    }
    for(let i=0;i<3;i++){
      const t=i*Math.PI*2/3;
      R(-1.57+.45*Math.cos(t),-1.58+.45*Math.sin(t),1.04,.069,.069,2.26,oak,.42*Math.sin(t),0,-.42*Math.cos(t));
    }
    R(-1.57,-1.58,2.06,.34,.34,.21,iron);
    B(-1.57,-1.58,2.38,.88,.29,.32,0xc45c28);
    B(1.3,5.3,.99,3.15,1.35,.17,umber);
    for(let k of [-1,1])for(let s of [-1,1])B(1.31+k*1.35,5.3+s*.51,.48,.12,.13,.96,oak);
    B(.79,5.32,1.09,1.77,.91,.033,cream,0,-.11);
    for(let i=0;i<5;i++)B(.42+.23*i,5.28,1.12,.025,.66,.013,0x577876,0,.14*i);
    for(let i=0;i<3;i++)B(2.28+.17*i,5.31,1.15,.22,.24,.14,red,0,i);
    pupil(1.47,4.16,cream,1.04);pupil(-.51,-1.83,teal,1.12);pupil(2.41,.03,red,1.1);
  }
  // Three open-front spaces let the camera see inside the classroom, display and music lesson.
  function pupil(x,z,coat,size=1,hair=umber){
    const t=size;
    for(const k of [-1,1]){
      B(x+.107*t*k,z,.305*t,.165*t,.22*t,.56*t,dark);
      B(x+.107*t*k,z-.056*t,.094*t,.189*t,.31*t,.12*t,iron);
      B(x+.264*t*k,z-.052*t,.821*t,.125*t,.188*t,.52*t,coat,-.22,0,k*.128);
    }
    B(x,z,.811*t,.436*t,.34*t,.62*t,coat);
    B(x,z,1.08*t,.45*t,.35*t,.08*t,cream);
    O(x,z,1.338*t,.207*t,.229*t,.258*t,0xe5ab82);
    O(x,z-.041*t,1.489*t,.214*t,.222*t,.126*t,hair);
  }
  if(indoors){
    const l=w/2,r=d/2;
    for(let j=0;j<17;j++)B(0,(j-8)*d/17,.013,w-.08,d/17-.023,.061,[0xb88550,0xc89359,0xc18a52][j%3]);
    B(0,-r+.17,2.14,w,.37,4.28,cream);
    B(0,-r+.34,.86,w,.16,1.72,id==='suClass'?0x628b80:0x538589);
    B(0,-r+.43,1.73,w,.1,.093,green);
    for(let s of [-1,1]){
      B(s*(l-.17),0,.525,.34,d,1.05,0x6b9087);
      B(s*(l-.17),0,1.1,.42,d,.13,white);
      B(s*(l-.16),-r+1.22,2.54,.34,2.4,3.64,cream);
      for(let j=0;j<3;j++)B(s*(l-.16),-r+2.36+2.55*j,2.65,.296,.18,3.13,white);
      B(s*(l-.16),-r+4.91,4.19,.39,5.21,.17,cream);
    }
    B(0,-r+.15,4.28,w,.45,.2,white);
    for(let t of [-1,1]){
      R(t*(l-.96),-r+1.63,.53,.42,.42,1.06,red);
      for(let i=0;i<6;i++)O(t*(l-.96)+.32*Math.sin(i),-r+1.63+.32*Math.cos(i),1.42,.21,.23,.55,0x608238,.62*Math.cos(i),0,.6*Math.sin(i));
    }
  }
  if(id==='suClass'){
    B(0,-4.88,2.46,7.69,.2,2.66,umber);B(0,-4.71,2.46,7.44,.15,2.44,green);
    sign('А а      Б б      В в      Г г',0,-4.62,2.5,6.7,1.46,green);
    for(let z of [-.76,1.49,3.76])for(let x of [-3.84,0,3.84]){
      for(let s of [-1,1]){
        B(x+s*1.21,z,.51,.145,1.41,.99,green);
        B(x+s*.56,z-.07,1.09,.77,.48,.045,white,.1,.07);
        B(x+s*.56,z-.07,1.125,.032,.48,.025,0xbfb1a5,.1,.07);
      }
      B(x,z,1.02,2.72,.87,.135,umber,.1);
      B(x,z+.69,.55,2.59,.49,.136,oak);
      B(x,z+.94,.85,2.65,.136,.54,umber);
    }
    B(-3.17,-2.86,.52,2.79,1.17,1.02,umber);
    B(-3.17,-2.86,1.07,2.99,1.23,.12,oak);
    B(-2.61,-2.91,1.19,.83,.62,.11,red,0,.17);
    pupil(.59,-3.09,teal,1.27);
    for(let i=0;i<4;i++)B(-3.92,-2.91,1.184+.082*i,.89,.54,.081,[teal,sand,green,umber][i],0,-.08*i);
    R(4.44,-3.32,.66,.073,.073,1.21,iron);
    R(4.44,-3.32,.14,.56,.56,.13,umber);
    O(4.44,-3.32,1.85,.68,.68,.68,blue);
    for(let i=0;i<9;i++){
      const a=i*3.86,b=.54*Math.sin(i*1.6),r=Math.sqrt(.45-b*b);
      O(4.44+Math.sin(a)*r,-3.32+Math.cos(a)*r,1.85+b,.21,.103,.155,0x829958,0,a);
    }
    part(ring,4.44,-3.32,1.85,.79,.79,.79,umber,0,.2,.3);
  }
  if(id==='suDisplay'){
    B(0,-3.36,2.18,10.36,.54,4.02,umber);
    B(0,-3.05,2.18,10,.21,3.77,0x2d5157);
    sign('ЭЛЕКТРИФИКАЦИЯ',0,-2.9,3.56,7,.73,0x2d5157);
    for(let i=0;i<7;i++){
      const x=1.31*(i-3),h=.81+(i*3%5)*.24;
      B(x,-2.91,.73+h*.5,.34,.07,h,0xdcb059);
      O(x,-2.8,.85+h,.14,.12,.14,0xffeb89);
      B(x,-2.9,.55,.77,.09,.09,cream);
    }
    for(let i of [-1,1]){
      const x=4.81*i;
      for(let j of [-1,1])B(x+j*.39,.51,1.51,.1,.14,3.16,iron,0,0,j*.19);
      for(let j of [1.71,2.52,2.97]){
        B(x,.51,j,1.83,.16,.12,iron);
        for(let k of [-1,1])R(x+.78*k,.51,j+.15,.084,.085,.19,cream);
      }
    }
    B(.1,.45,.56,5.58,1.58,1.09,teal);B(.1,.45,1.15,5.71,1.65,.15,cream);
    for(let i=0;i<6;i++)for(let j of [-1,1])R(-2.15+i*.9,.45+j*.34,1.28,.19,.19,.12,[green,red,oak][i%3]);
    pupil(-3.44,.61,red,1.24);pupil(3.26,.78,cream,1.03);
    for(let k=0;k<6;k++)pupil(-2.25+k*.87,2.51+.27*Math.sin(k*2),[blue,white,umber,teal][k%4],.88+.08*(k%3),[oak,umber,dark][k%3]);
    bench(-2.18,4,3.7);bench(2.18,4,3.7);
  }
  if(id==='suMusic'){
    B(.66,-1.95,.076,8.19,5.12,.063,0xa74833);B(.66,-1.95,.115,7.78,4.74,.026,0xd18755);
    B(.66,-1.95,.14,7.48,4.42,.03,0x943d2b);
    B(.15,-3.3,1.32,5.91,1.2,2.44,dark);
    B(.15,-3.3,2.59,6.2,1.41,.17,0x392920);
    B(.15,-2.36,1.12,6.14,1.21,.34,0x503428);
    for(let j of [-1,1])B(.15+2.83*j,-2.05,.55,.19,.18,1.09,umber);
    for(let n=0;n<28;n++){
      const x=.15+(n-13.5)*.2;
      B(x,-2.26,1.33,.183,.97,.072,cream);
      if(![2,6].includes(n%7))B(x+.09,-2.47,1.42,.115,.59,.117,0x251d1b);
    }
    for(let s of [-1,1]){
      B(.15+.52*s,-2.62,1.96,1.01,.044,.94,cream,-.17);
      for(let j=0;j<5;j++)B(.15+.52*s,-2.56+j*.017,2.21-j*.103,.79,.035,.026,iron);
    }
    bench(.15,-.79,2.14);
    for(let i of [-1,1]){
      const x=i*4.58;
      R(x,.46,.115,.5,.5,.19,iron);
      R(x,.46,.77,.062,.062,1.46,iron);
      B(x,.46,1.61,1.75,.18,1.2,dark,-.31);
      B(x,.57,1.66,1.49,.044,.94,cream,-.31);
      for(let j=0;j<5;j++)B(x,.55+.036*j,1.86-j*.105,1.21,.026,.026,teal);
    }
    B(0,-5,2.71,7.22,.19,2.49,green);
    for(let i=0;i<5;i++)B(0,-4.85,2.14+i*.26,6.64,.049,.043,cream);
    for(let i=0;i<8;i++){
      const x=-2.77+i*.78,h=2.12+i*.135;
      O(x,-4.8,h,.157,.068,.107,white);B(x+.124,-4.8,h+.276,.042,.034,.56,white);
    }
    for(let k of [-1,0,1])bench(k*3.66,3.34,2.24);
    pupil(3.85,-1.5,teal,1.33);pupil(-3.15,.85,red,1.01,oak);
  }
};
