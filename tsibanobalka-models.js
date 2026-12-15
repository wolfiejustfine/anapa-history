// Local scale and lighting match the other atlas dioramas. B(x,z,elevation,width,depth,height,color).
anapaWeb.tsibanobalka.buildLot=function(lot,kit){
  'use strict';
  const {B,R,O,part,ring,sign,house,windowAt,entry,tree,person,hedge,bench,fence,g,T,solid,unit,lanternBatch,lightsAtNight}=kit;
  const {id,w,d}=lot;
  const white=0xffefcf,red=0xa8442e,sage=0x63814d,blue=0x38708a,teal=0x305956,iron=0x354349;
  const ochre=0xd39844,plaster=0xe6c698,wood=0x80502e,dark=0x4a362c,oak=0xb77d42,stone=0xafafa1;
  const plant=id==='cyBuild'||id==='cyFactory',inside=['cyFilm','cyMusic','cyGeo'].includes(id);
  B(0,0,-1.69,w,d,3.37,0x92745a);
  B(0,0,-.048,w-.04,d-.04,.119,plant?0xbba57b:inside?0xa5744b:id==='cyFields'?0xc29651:0xa2a85d);
  function path(x,z,a,b,c=0xc4a782){B(x,z,.025,a,b,.035,c)}
  function stairs(x,z,n){
    for(let i=0;i<5;i++)B(x,z+.24+i*.36,-.87-.2*i,n,.46,1.71,stone);
  }
  function wheel(x,z,r){
    part(ring,x,z,r*1.08,r,r,r,iron);
    R(x,z,r*1.08,r*.21,r*.21,r*.47,wood,Math.PI/2);
    for(let i=0;i<5;i++)B(x,z,1.08*r,r*1.89,.1,.056,oak,0,0,i*Math.PI/5);
  }
  function cart(x,z){
    B(x,z,.82,3.7,1.74,.19,dark);
    for(let t of [-1,1]){
      B(x+3.46,z+t*.59,.73,3.5,.1,.13,wood,0,0,-.076);
      for(let i=0;i<3;i++)B(x,z+t*.87,1.02+i*.22,3.91,.094,.17,oak);
      for(let s of [-1,1]){
        B(x+s*1.66,z+t*.89,1.26,.12,.1,.84,wood);
        wheel(x+s*1.24,z+t*1.07,.59);
      }
    }
    for(let i=0;i<4;i++)O(x-1.26+i*.85,z,1.38,.54,.67,.67,i%2?plaster:0xd9b476);
  }
  function horse(x,z,col){
    O(x,z,1.26,1.21,.43,.57,col);
    for(let s of [-1,1])for(let t of [-1,1]){
      B(x+s*.72,z+t*.22,.59,.185,.16,1.14,col,0,0,s*.081);
      B(x+s*.77,z+t*.22,.132,.231,.197,.229,dark);
    }
    O(x+.86,z,1.74,.39,.33,.79,col,0,0,-.42);
    O(x+1.38,z,2.22,.54,.28,.32,col,0,0,-.37);
    O(x+1.73,z,2.05,.268,.226,.194,dark);
    B(x+.61,z,1.87,.17,.22,1.14,dark,0,0,-.42);
    for(let s of [-1,1]){
      O(x+1.08,z+s*.147,2.58,.084,.085,.173,col);
      O(x+1.33,z+s*.27,2.33,.047,.034,.046,dark);
      B(x+.32,z+.431*s,1.3,.09,.04,.73,dark);
    }
    B(x-1.23,z,1.02,.244,.22,1.14,dark,0,0,-.28);
  }
  function stack(x,z,r){
    O(x,z,r*.73,r,r*.9,r*.96,0xe0aa46);
    O(x,z,r*.93,r*.83,r*.84,r,0xf5c05c);
    B(x,z,r*1.71,.12,.12,1.44,wood);
  }
  if(id==='cyCommune'){
    path(.36,2.27,19.5,10.84);
    house(-2.51,-4.21,15.92,6.35,3.95,0xc69050,0x884331);
    for(let j=0;j<20;j++)B(-10+j*.78,-1.01,2,.1,.18,3.91,wood);
    for(let x of [-6.13,1.14]){
      B(x,-.86,1.64,4.35,.24,3.29,dark);
      for(let s of [-1,1]){
        B(x+s*1.05,-.69,1.64,2.04,.15,3.20,wood);
        B(x+s*1.05,-.57,1.56,.158,.09,3.47,oak,0,0,s*.54);
      }
      for(let h of [.35,2.93])B(x,-.56,h,4.31,.1,.116,oak);
    }
    stack(8.33,-4.23,2.56);stack(9.56,.51,1.82);
    tree(-11.1,-.8,4.31);tree(10.47,-6.51,4);
    cart(-4.52,4.43);horse(-1.01,4.43,0x935335);person(1.71,3.67,white,true,1.31);
    for(let i=0;i<6;i++)O(4.6+i%3*1.09,.86+Math.floor(i/3)*1.44,.69,.56,.63,.74,plaster);
    for(let s of [-1,1])fence(s<0?-11:4,7.86,7);
    person(3.35,1.71,teal,true,1.24);
  }
  if(id==='cyFields'){
    path(-.25,4.61,w-.5,3.94);
    for(let j=0;j<14;j++){
      const x=-11.53+j*1.74;
      B(x,-2.945,.042,1.67,11.46,.06,j%2?0xa87839:0xb38241);
      for(let i=0;i<12;i++){
        const z=-8.26+i*.93;
        if(j<5||i<2+(j%3)){
          for(let m=-1;m<=1;m++)O(x+.47*m,z,.588,.39,.55,.586+.097*Math.sin(i+j),[0xe9a940,0xecbd54,0xf5ca71][(j+i+m+1)%3]);
        }else B(x,z,.158,.32,.82,.22,0xe1b160);
      }
    }
    for(let i=0;i<7;i++){
      const x=-2.41+i%4*3.23,z=1.5-Math.floor(i/4)*4.44;
      for(let m of [-1,0,1])B(x+.09*m,z,.732,.31,.49,1.4,0xffcb5e,0,0,.37*m);
      R(x,z,.79,.361,.361,.17,wood);
    }
    stack(10.14,-4.7,1.93);cart(2.61,4.92);horse(6.07,4.92,0x865030);
    for(let i=0;i<3;i++){
      const x=-3.49+i*3.38,z=i===1?-2:.77;
      person(x,z,white,false,1.28);
      R(x,z,.431,.323,.32,.63,[red,teal,blue][i]);
      O(x,z,1.29,.194,.204,.128,i===1?red:white);
    }
    tree(-10.68,6.99,4);tree(10.64,5.78,4.4);
  }
  if(id==='cyLight'){
    path(0,3.91,3.98,7.1);house(0,-2.51,12.36,6.72,3.58,white,0x844635);
    B(-3.2,-2.13,4.65,.71,.83,2.04,red);B(-3.2,-2.13,5.64,.87,.96,.163,iron);
    entry(0,.88,2.11);
    const warm=new T.MeshBasicMaterial({color:0xffc15d});
    for(const x of [-4.78,-2.63,2.63,4.78]){
      windowAt(x,.89,1.81,1.26,1.67,teal);
      const pane=solid(unit,warm,g,false);pane.position.set(x,1.81,1.032);
      pane.scale.set(1.18,1.62,.016);lightsAtNight.push(pane);
      for(let t of [-1,1])B(x+.91*t,.99,1.81,.36,.15,1.85,teal);
    }
    const lights=[[0,2.29,1.93,.061]];
    for(let x of [-7.95,7.95]){
      B(x,4.51,2.98,.25,.25,5.97,wood);B(x,4.51,5.67,.17,1.71,.13,dark);
      for(let z of [3.84,5.18])R(x,z,5.86,.13,.13,.26,white);
      B(x,4.51,4.41,1.53,.129,.15,iron);R(x-Math.sign(x)*.72,4.51,4.29,.36,.36,.18,iron);
      lights.push([x-Math.sign(x)*.72,4.09,4.51,.062]);
    }
    for(let z of [3.84,5.18])for(let i=0;i<14;i++){
      const H=k=>5.94-.97*Math.sin(k*Math.PI/14),step=15.9/14;
      B(-7.95+(i+.5)*step,z,(H(i)+H(i+1))/2,step+.071,.036,.038,iron,0,0,Math.atan2(H(i+1)-H(i),step));
    }
    lanternBatch(g,lights);
    person(.9,3.41,red,false,1.15);person(1.6,3.68,plaster,false,.85);
    for(let s of [-1,1]){
      tree(s*7.69,-1.78,4.7);
      fence(s<0?-9:2,6.68,7);hedge(4.77*s,2.46,5.18);
    }
    bench(-4.14,3.96);stairs(0,7.5,3.7);
  }
  if(id==='cyShop'){
    path(0,2.21,11.7,7.22);house(-.31,-2.46,10.4,5.53,3.77,plaster,0x547068);
    windowAt(-2.47,.36,1.76,3.86,1.76,white);entry(2.25,.354,1.88);
    sign('М А Г А З И Н',-.38,.542,3.254,5.17,.71,0x843d29);
    for(let i=0;i<8;i++)B(-4.38+i*.54,1.15,2.72,.544,1.68,.125,i%2?blue:white,.17);
    for(let i=0;i<3;i++){
      B(-4.27+i*1.31,1.93,.368,1.22,.87,.692,wood);
      for(let k=0;k<8;k++)O(-4.68+i*1.31+.264*(k%4),1.73+Math.floor(k/4)*.36,.756,.166,.17,.173,[0xecaa31,0xb84524,0x78a03f][i]);
    }
    person(-2.14,2.94,red,false,1.13);person(-1.4,3.12,plaster,true,.87);
    person(2.02,2.49,blue,true,1.13);
    tree(-6,1.06,5);tree(5.96,-2.38,4.33);
    bench(5,2.31);hedge(-4.12,4.95,4.44);stairs(1,6,3.27);
  }
  if(plant){
    const open=id==='cyFactory';
    path(14.5,0,6,38,stone);
    path(-5,13.7,33,3,stone);
    for(const z of [-14,-4,6]){
      if(open){
        house(-6,z,32,6.6,3.54,white,0x964934);
        for(let i=0;i<12;i++){
          const x=-20.8+i*2.7;
          B(x,z+3.38,2.38,1.77,.16,.71,blue);
          B(x,z+3.47,2.38,.086,.04,.74,white);
          if(i%2===0){
            R(x+1.23,z,5.08,.38,.38,.93,stone);
            R(x+1.23,z,5.57,.51,.51,.19,iron);
          }
        }
        B(10.03,z,1.49,.18,2.53,2.79,teal);
      }else{
        B(-6,z,.26,32,6.6,.52,stone);
        for(let x=-21.8;x<10.1;x+=3.96){
          const raised=z===-14||z===-4&&x<-.7;
          for(let s of [-1,1]){
            B(x,z+s*3.13,raised?1.99:.64,.29,.29,raised?3.13:.4,stone);
            if(raised)B(x,z+s*1.6,4.03,.22,3.53,.22,iron,s*.34);
          }
          if(raised)B(x,z,3.51,.19,6.48,.23,iron);
        }
        if(z===-14)for(let s of [-1,1]){
          B(-6,z+s*3.22,1.18,32,.24,1.36,red);
          B(-6,z+s*3.22,3.47,32,.22,.21,iron);
        }
      }
    }
    if(open){
      for(let z of [-13,-7,-1]){
        R(22,z,5,2.24,2.24,9.3,0xced0c7);
        for(let k=0;k<6;k++)R(22,z,1+k*1.65,2.31,2.31,.14,0x697880);
        for(let j=0;j<6;j++)R(22,z,9.76+j*.21,2.49-j*.39,2.49-j*.39,.24,0x76868b);
        R(22,z,11.02,.37,.37,.37,iron);
      }
      house(22,9,6.57,6,3.45,white,teal);
      windowAt(22,12,1.83,3.45,1.45);
      for(const x of [10.26,18.75])B(x,16,2.21,.47,.47,4.42,white);
      sign('ВИТЯЗЕВСКАЯ',14.5,16.3,4.3,9.7,1.53,red);
      for(let x=-23;x<10;x+=4.5)tree(x,16.13,3.8);
      for(let z=-15;z<12;z+=4.8)tree(-24.6,z,4.48);
      fence(-26,17,36);fence(19,17,7);
    }else{
      // The crane and unfinished frames distinguish the two views of the same site.
      const y=0xf5ae33;
      B(-10,1,.61,4.21,3.25,1.22,stone);
      for(let t of [-1,1]){
        for(let s of [-1,1])B(-10+t*.71,1+s*.71,7,.21,.21,13.9,y);
        B(-4,1,13.6+t*.67,28,.98,.17,y);
        for(let j=0;j<8;j++)B(-10,1+.69*t,1.71+j*1.54,.135,.16,2.1,y,0,0,(j%2?1:-1)*.745);
      }
      for(let j=0;j<20;j++)B(-17.3+j*1.4,1.49,13.6,.136,.16,1.99,y,0,0,(j%2?1:-1)*.8);
      B(-16,1,12.42,3.5,1.72,1.28,stone);
      B(-8.1,1,12.12,2.36,1.88,1.92,y);B(-8.1,1.98,12.42,1.98,.12,.92,iron);
      B(6.7,1,10.05,.081,.081,6.02,iron);B(6.7,1,7,3.16,1.37,.68,oak);
      for(let z of [-12,-6,0,9])for(let i=0;i<4;i++)B(21,z,.28+.56*i,6,3,.51,i%2?stone:red);
      for(let x of [-19,-11,-3])for(let i=0;i<5;i++)B(x,16.1,.22+i*.36,6.18,2,.29,oak);
    }
    const tx=14.52,tz=6;
    B(tx,tz,1,2.95,6,.49,iron);B(tx,tz+2,1.95,2.79,2,1.9,teal);
    B(tx,tz+3.03,2.19,2.52,.11,.79,iron);
    B(tx,tz-1.11,1.76,3.09,4,1.09,open?blue:ochre);
    for(let s of [-1,1]){
      B(tx+s*.93,tz+3.15,1.43,.41,.13,.26,white);
      for(let n of [-2,1.96])R(tx+s*1.33,tz+n,.71,.67,.67,.42,iron,0,0,Math.PI/2);
    }
    person(7,12,blue,true,1.36);person(7.84,12.5,ochre,true,1.36);stairs(14.5,19,6);
  }
  if(id==='py16'){
    path(0,4.31,5,8.35);
    house(0,-2.61,19,7.36,5.74,plaster,0x527376);
    B(0,1.14,2.95,19.37,.26,.22,white);
    for(let x of [-8,-5.7,-3.4,3.4,5.7,8])for(let h of [1.73,4.43])windowAt(x,1.12,h,1.42,1.58);
    B(0,1.5,2.97,4.54,1.12,5.94,white);
    windowAt(0,2.08,4.89,3.55,1.27);
    entry(0,2.08,2.87);sign('ШКОЛА № 16',0,2.1,3.38,4.11,.94,red);
    for(let s of [-1,1]){
      tree(s*10.51,2,4.1);tree(s*8.46,5.93,4.94);
      bench(s*5,4.51,3);hedge(s*5.2,6.85,4.6);
      person(s*1.21,4.82,s>0?blue:red,true,1.1);person(s*.69,5.13,white,false,.91);
    }
    stairs(0,8.5,4.97);
  }
  if(inside){
    const film=id==='cyFilm',music=id==='cyMusic',back=-d*.5+.17;
    for(let i=0;i<d;i++)B(0,back+i+.31,.056,w-.15,.97,.07,i%2?0xb78458:0xc49262);
    B(0,back,2.6,w,.34,5.2,white);B(0,back+.16,1.04,w,.14,2.08,film?teal:music?red:sage);
    B(0,back+.2,2.11,w,.17,.13,wood);
    for(let s of [-1,1]){
      B(s*(w/2-.17),0,.51,.34,d,1,teal);
      B(s*(w/2-.17),-d/2+1.54,2.49,.34,3,4.96,plaster);
      B(s*(w/2-.17),0,1.05,.37,d,.12,wood);
    }
    function table(x,z,width){
      B(x,z,1.01,width,1.32,.16,wood);
      for(let s of [-1,1])for(let t of [-1,1])B(x+s*(width*.5-.18),z+t*.51,.53,.15,.15,1,iron);
    }
    function paper(x,z){
      B(x,z,1.123,.76,.93,.04,white,0,.12);
      for(let i=0;i<5;i++)B(x,z-.26+i*.13,1.15,.54,.026,.015,iron,0,.12);
    }
    if(film){
      const f=back+.28;
      B(-1,f,2.84,7.36,.21,4.2,iron);B(-1,f+.123,2.84,7,.13,3.81,0xd4c59c);
      B(-1,f+.2,1.67,7,.08,1.45,0x918061);
      R(-3.17,f+.2,3.62,.65,.65,.11,white,Math.PI/2);
      B(-.29,f+.29,2.22,1.04,.09,1.82,dark);
      for(let i=0;i<2;i++)B(-.29,f+.37,3.09,3.41,.08,.19,dark,0,0,.6+i*Math.PI/2);
      R(-.29,f+.43,3.09,.21,.21,.13,plaster,Math.PI/2);
      table(3.43,.96,4.18);B(3.5,1,1.71,1.95,1.16,1.23,iron);
      R(2.42,1,1.81,.36,.36,.71,iron,0,0,Math.PI/2);
      for(let x of [2.83,4.43]){
        part(ring,x,1.29,2.77,.76,.76,.76,dark);
        for(let i=0;i<3;i++)B(x,1.29,2.77,1.51,.13,.077,iron,0,0,i*Math.PI/3);
        R(x,1.29,2.77,.19,.19,.24,stone,Math.PI/2);
      }
      for(let j=0;j<3;j++){
        B(4.4+j*.44,back+.34,3.21,.33,.13,2.64,iron);
        for(let i=0;i<5;i++)B(4.4+j*.44,back+.44,2.26+i*.47,.255,.08,.32,plaster);
      }
      for(let z of [-.54,2.11,4.25]){
        bench(-2.31,z,5.2);
        for(let i=0;i<3;i++)person(-4.11+i*1.72,z-.42,[ochre,blue,red][(i+Math.round(z+3))%3],false,1.27);
      }
      person(5.96,.83,white,false,1.67);
    }else if(music){
      B(0,back+.24,3.15,9,.23,3.06,teal);
      for(let i=0;i<5;i++)B(0,back+.37,2.61+i*.29,8,.04,.034,white);
      for(let i=0;i<8;i++){
        const x=-3.48+i*.96,h=2.61+[0,1,2,0,0,1,2,0][i]*.145;
        O(x,back+.42,h,.186,.035,.126,white);B(x+.15,back+.42,h+.45,.035,.05,.91,white);
      }
      table(-2.76,-1.47,4.98);
      B(-2.75,-1.4,2.11,3.56,1.31,2,red);
      for(let i=0;i<14;i++)B(-3.78+i*.149,-1.4,2.12,.134,1.46,2.04,i%2?iron:stone);
      for(let i=0;i<14;i++){
        B(-1.33,-.71,1.21+i*.139,.61,.12,.121,white);
        if(![2,6].includes(i%7))B(-1.46,-.62,1.25+i*.139,.33,.082,.061,iron);
      }
      for(let i=0;i<8;i++)for(let j of [-.126,.126])O(-4.18+j,-.67,1.36+i*.21,.062,.062,.062,white);
      O(3.32,-1.79,1.04,1.02,.42,.99,ochre);O(3.32,-1.79,2.18,.79,.41,.81,ochre);
      R(3.32,-1.39,1.93,.36,.36,.19,dark,Math.PI/2);
      B(3.32,-1.71,3.42,.34,.28,2.52,dark);B(3.32,-1.7,4.62,.55,.31,.8,wood);
      for(let k=-1;k<=1;k++)B(3.32+.094*k,-1.29,2.69,.019,.02,3.38,white);
      for(let x of [-4,0,4]){
        bench(x,4.13,2);R(x,2,1,.062,.062,2,iron);R(x,2,.13,.4,.4,.146,iron);
        B(x,2,1.71,1.22,.13,.92,dark,-.41);
        B(x,2.08,1.78,1.06,.12,.85,white,-.41);
        person(x-.61,3.61,blue,false,1.21);
      }
    }else{
      const globe=(x,z,h,r)=>{
        R(x,z,h+.069,r*.61,r*.61,.128,iron);
        R(x,z,h+.3,.075,.075,.51,iron);
        const center=h+r+.37;
        part(new T.SphereGeometry(1,16,12),x,z,center,r,r,r,blue);
        part(ring,x,z,center,r*1.16,r*1.16,r*1.16,ochre,.06,.87,.27);
        for(const [a,b,size] of [[-.27,.43,.33],[-.41,.06,.19],[.32,.27,.25],[.5,-.05,.19],[.32,-.38,.14]]){
          O(x+a*r,z+Math.sqrt(1-a*a-b*b)*r,center+b*r,r*size,r*.105,r*size,0x87a65a);
        }
      };
      B(-1.03,back+.25,2.92,8.5,.18,3.91,wood);
      B(-1.03,back+.37,2.92,8.16,.11,3.58,blue);
      for(const [x,h,a,b] of [[-4,3.79,.93,.62],[-3.63,3.17,.54,.62],[-3.16,2.29,.49,.79],[-1.41,2.86,.67,.72],[-1,3.76,.81,.45],[.43,3.73,1.52,.61],[1.21,3.22,.73,.53],[1.92,2.04,.63,.36]]){
        O(x,back+.44,h,a,.14,b,0xc0ad62);
      }
      globe(4.61,-2.44,.07,1.64);
      table(-3.49,-1.84,4.93);globe(-4.67,-1.84,1.12,.82);paper(-2.43,-1.81);
      person(.17,-2.41,teal,false,1.67);
      for(let x of [-4.26,0,4.26])for(let z of [1.35,4.28]){
        table(x,z,3.59);bench(x,z-1.13,2.79);
        for(let t of [-1,1]){paper(x+t*.81,z);person(x+t*.71,z-.89,t===1?blue:white,false,1.31)}
      }
    }
  }
};
