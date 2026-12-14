import { meadow } from './botany.js'
import { air } from './climate.js'
import { wetStone } from './lights.js'
import { strata } from './strata.js'
import { tidalZone } from './breakers.js'
import { T, V, s, c, pi, tau, texture, surface, strip, col, time } from './kit.js'
import { site, level, axis, rail, garden, road, shore, cliff, rand, pick, clamp } from './site.js'
import { mapped, sideStreets } from './geography.js'
import { sea as northShore } from './harbor-data.js'
function surfMap() {
  const map = texture(mapped ? 2048 : 1, (g, n) => {
    g.fillStyle = 'white'
    g.fillRect(0, 0, n, n)
    if (!mapped) return
    g.scale(n / 3584, n / 1792)
    g.translate(112, 1210)
    g.lineJoin = g.lineCap = 'round'
    g.beginPath()
    for (const [x, z] of northShore) g.lineTo(x, z)
    for (let j = 60; j > 0; j--) {
      const f = Math.round((255 * (j - 0.5)) / 60)
      g.strokeStyle = 'rgb(' + f + ',' + f + ',' + f + ')'
      g.lineWidth = j * 2
      g.stroke()
    }
  })
  map.flipY = false
  map.colorSpace = T.NoColorSpace
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping
  return map
}
const noise = `
uniform float clock, night, overcast, haze, rain, sunset, gust, density;
uniform vec3 solar,lunar,zenith,middle,horizon,cloudTone,deep,mist;
vec3 tone(vec3 x){return pow(max(x,vec3(0.)),vec3(.454545));}
uniform sampler2D field, surfField;
uniform sampler2D rocks;
varying vec3 P;
varying float shore;
float n(vec2 p){return texture2D(field,(p+.5)/256.).r;}
float fractal(vec2 p){
 float v=0.,a=.55;
 for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.7,-1.2,1.2,1.7)*p;a*=.5;}
 return v;
}`
// Dense cross sections near the surf. The far field shares the outermost row.
function swell(scene, water) {
  const pos = [],
    uv = [],
    idx = [],
    rows = [
      1250, 440, 240, 135, 90, 68, 54, 46, 40, 35, 30, 26, 23, 20, 18, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2,
      1, 0, -1, -2, -3, -5, -9, -18, -32, -48,
    ]
  if (mapped)
    rows.push(
      -52,
      -60,
      -72,
      -90,
      -110,
      -140,
      -175,
      -220,
      -280,
      -370,
      -490,
      -650,
      -910,
      -1300,
      -1700,
      -2200,
      -2650,
      -3300,
      -4500,
    )
  const n = rows.length
  for (let z = mapped ? -2030 : -1200; z <= 1200; z += Math.abs(z) < (mapped ? 382 : 200) ? 0.62 : 4) {
    const edge = shore(z)
    for (let i = 0; i < n; i++) {
      const k = pos.length / 3,
        depth = rows[i]
      pos.push(edge - depth, site.sea, z)
      uv.push(mapped && depth < -32 ? 28 : depth, z)
      if (i && k >= n) idx.push(k - n - 1, k - 1, k - n, k - n, k - 1, k)
    }
  }
  water.vertexShader = `
   varying vec3 P;
   varying float shore;
   uniform float clock,gust;
   void main(){
    shore=uv.x;
    float t=clock;
    float a=position.x*.59+.23*position.z-t*1.52;
    float b=position.x*1.13-.49*position.z-t*1.83;
    float peak=sin(shore*1.18+1.94*t+.51*sin(position.z*.71)+.7*sin(position.z*.26));
    float surf=1.-smoothstep(2.,11.,abs(shore));
    float h=(.126*sin(a)+.056*sin(b)+surf*(.21*peak+.066*peak*peak))*(.57+.43*gust);
    P=position+vec3(0.,h*(1.-smoothstep(30.,130.,shore)),0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`
  surface(scene, pos, idx, water, uv).receiveShadow = false
}
function oceans(scene, tide) {
  const field = new T.DataTexture(
    Uint8Array.from({ length: 65536 }, () => rand(0, 256)),
    256,
    256,
    T.RedFormat,
  )
  field.generateMipmaps = true
  field.minFilter = T.LinearMipmapLinearFilter
  field.magFilter = T.LinearFilter
  field.wrapS = field.wrapT = T.RepeatWrapping
  field.needsUpdate = true
  const shader = (frag, sky = false) =>
    new T.ShaderMaterial({
      uniforms: {
        surfField: { value: sky ? null : surfMap() },
        rocks: { value: sky ? null : tide.texture },
        ...air,
        clock: time,
        field: { value: field },
      },
      side: T.DoubleSide,
      vertexShader:
        `varying vec3 P;varying float shore;void main(){P=position;shore=uv.x;gl_Position=projectionMatrix*viewMatrix*vec4(position` +
        (sky ? '+cameraPosition' : '') +
        `,1.);}`,
      fragmentShader: noise + frag,
    })
  let dome = new T.Mesh(
    new T.SphereGeometry(1080, 48, 32),
    shader(
      `
 void main(){
 vec3 d=normalize(P);
 vec3 sky=mix(tone(horizon),tone(middle),smoothstep(-.025,.23,d.y));
 sky=mix(sky,tone(zenith),smoothstep(.17,.95,d.y));
 float sep=length(d-solar),ml=length(d-lunar);
 vec3 sunColor=mix(vec3(1.,.92,.73),vec3(1.,.59,.23),sunset);
 sky+=(1.-night)*smoothstep(-.12,.025,solar.y)*(sunColor*(.6*exp(-sep*9.)+.36*exp(-sep*36.))+
 vec3(.32,.08,.008)*pow(max(0.,dot(d,solar)),5.)+vec3(1.,.96,.72)*(1.-smoothstep(.025,.027,sep)));
 vec2 starUV=d.xz/(1.+abs(d.y))*246.;
 float seed=n(floor(starUV));
 vec2 offset=fract(vec2(seed*36.7,seed*88.9))*.64+.18;
 float star=smoothstep(.963,1.,seed)*(1.-smoothstep(.013,.141,length(fract(starUV)-offset)));
 sky+=night*star*(.68+.21*sin(seed*435.+clock*1.6))*smoothstep(.02,.23,d.y);
 float lunarDisc=(1.-smoothstep(.025,.027,ml))*(.82+.22*fractal(d.xy*192.));
 sky+=night*(1.-overcast*.87)*vec3(.75,.85,1.)*(lunarDisc+.36*exp(-ml*13.)+.24*exp(-ml*4.));
 vec2 q=d.xz/max(.035,d.y+.03);
 float cloud=fractal(q*vec2(1.9,3.)+vec2(clock*.013,0.))*.81+.19*fractal(8.*q+vec2(0.,clock*.028));
 float wisps=fractal(q*vec2(4.,8.)+vec2(.02*clock,cloud*2.7));
 cloud+=.24*(wisps-.49);
 float amt=smoothstep(.539-.31*overcast,.762-.15*overcast,cloud)*smoothstep(.005,.09,d.y);
 vec3 cloudHue=mix(tone(cloudTone),tone(mist)*(.62+.48*cloud),overcast);
 float warm=(1.-night)*(1.-overcast)*smoothstep(.16,.88,dot(d,solar));
 cloudHue+=vec3(.17,.048,-.07)*warm*(1.-amt);
 sky=mix(sky,cloudHue,amt*.85);
 sky+=vec3(.18,.087,.04)*warm*exp(-abs(d.y)*3.2);
 sky=mix(sky,tone(mist)*(.77+.25*cloud),overcast*.64);
 sky=mix(sky,tone(mist),min(.96,haze*(1.-.52*smoothstep(0.,.74,d.y))+overcast*.26*(1.-smoothstep(.01,.22,d.y))));
 gl_FragColor=vec4(pow(sky,vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`,
      true,
    ),
  )
  dome.frustumCulled = false
  scene.add(dome)
  swell(
    scene,
    shader(`
 void main(){
 vec2 p=P.xz;
 float t=clock*.53;
 float squall=rain*fractal(p*3.1+vec2(clock*.85,0.));
 float dist=length(P-cameraPosition);
 vec3 dir=normalize(P-cameraPosition);
 vec2 a=vec2(p.x*1.18+p.y*.38,p.y*1.67-p.x*.21)+vec2(-t,.22*t);
 float chop=fractal(p*.17+vec2(.064*t,.067*t));
 float swell=.52*sin(p.x*1.41+p.y*.52-2.8*t+chop*9.)+.48*cos(p.x*2.28-p.y*.46-3.1*t+chop*14.);
 swell*=1.-smoothstep(.85,3.8,length(fwidth(p)));
 a+=swell*.29;
 float u=fractal(a*vec2(.65,.39));
 float v=fractal(a*vec2(2.33,3.24)+vec2(.8*t,-.6*t)+u*1.6);
 float irregular=fractal(p*.38+vec2(.13*t,-.09*t));
 float depth=${mapped ? 'mix(shore,60.*texture2D(surfField,(p+vec2(112.,1210.))/vec2(3584.,1792.)).r,smoothstep(199.,204.,-p.y))' : 'shore'};
 float dep=depth+(irregular-.53)*4.+.39*swell+v-.64;
 float reef=fractal(p*.97+v*.54);
 vec3 hue=mix(vec3(.016,.265,.36),vec3(.076,.77,.71),smoothstep(.30,.73,reef));
 hue=mix(hue,vec3(.025,.335,.60),smoothstep(4.,22.,dep));
 hue=mix(hue,vec3(.023,.22,.46),smoothstep(15.,60.,dep));
 float ripple=u*.54+v*.46+rain*(squall-.44)*.67;
 hue=mix(hue,tone(deep)*(.96+.29*(1.-smoothstep(1.,15.,dep))),clamp(night+.68*overcast+.49*sunset,0.,1.));
 hue+=vec3(.12,.25,.29)*(ripple-.52)*1.26;
 hue+=.13*smoothstep(.62,.85,v)*(1.-night*.8);
 float shallow=1.-smoothstep(2.,15.,dep);
 float breaker=sin(depth*1.18+1.94*clock+.51*sin(p.y*.71)+.7*sin(p.y*.26)+1.85*(v-.5)+2.7*(irregular-.5));
 float lacing=fractal(p*vec2(2.6,1.52)+swell+vec2(t*.54,-t*.21));
 float cells=1.-smoothstep(.006,.099,abs(lacing-.52));
 float edge=1.-smoothstep(.15,2.8,abs(dep-1.1));
 float foam=(.32+.58*cells+.35*smoothstep(.39,.66,v))*edge;
 float crest=smoothstep(.58,.98,breaker)*(.42+.67*cells);
 float surf=foam+crest*(1.-smoothstep(1.5,7.8+rain*2.,dep))+.24*shallow*cells*smoothstep(.51,.68,v);
 // Water curls around the actual rocks. A broken outer ring follows each swell.
 vec2 bankUV=(vec2(shore,p.y)+vec2(5.,150.))/vec2(24.,512.);
 float bank=3.*texture2D(rocks,bankUV).r-1.;
 float activeBank=step(0.,bankUV.y)*step(bankUV.y,1.)*step(0.,bankUV.x);
 float wash=bank+.33*(irregular-.5)+.26*(v-.5)-.095*breaker;
 float lip=abs(wash-.46-.23*sin(1.94*clock+p.y*.85+3.*u));
 float rim=1.-smoothstep(.018,.147,lip);
 float swirl=(1.-smoothstep(.015,.39,abs(wash-.08)))*(.74+.63*cells);
 surf+=activeBank*(swirl+rim*(.31+.84*cells)*smoothstep(.27,.57,irregular));
 hue*=1.-activeBank*.38*(1.-smoothstep(-.25,.84,bank));
 hue+=vec3(.08,.14,.12)*shallow*cells*(1.-night);
 hue+=vec3(.12,.17,.22)*swell*(.18+.31*(u-.5))*(1.-night);
 hue=mix(hue,vec3(.91,.993,1.)*(1.-night*.75-.25*overcast),min(1.,surf));
 float stripLight=pow(max(0.,dot(normalize(dir.xz),normalize(vec2(-1.,-.77)))),8.);
 stripLight=max(stripLight,pow(max(0.,dot(normalize(dir.xz),normalize(vec2(.29,-1.)))),22.));
 float facet=n(a*vec2(.93,2.4)+vec2(t*.54,u*.8));
 float glint=smoothstep(.716,.805,.54*v+.27*facet+.19*u+swell*.078);
 vec2 viewXZ=normalize(dir.xz);
 float shine=pow(max(0.,dot(viewXZ,normalize(solar.xz))),48.);
 float silver=pow(max(0.,dot(viewXZ,normalize(lunar.xz))),66.);
 float wet=1.-overcast*.96;
 float glitter=pow(max(0.,dot(normalize(vec2(-.60,-1.)),viewXZ)),29.)*(1.-night)*wet;
 hue+=glitter*vec3(1.,.65,.23)*(.1+smoothstep(.591,.731,u*.27+v*.32+facet*.41+.094*swell)*1.38);
 hue+=wet*(1.-night)*mix(vec3(1.,.77,.44),vec3(1.,.53,.22),sunset)*
 (glint*(.32+.71*mix(stripLight,shine,sunset))+stripLight*.065+sunset*shine*(.14+max(0.,v-.49)*2.));
 hue+=night*wet*vec3(.59,.81,1.)*(glint*(.18+2.3*silver)+silver*max(0.,v-.38));
 vec3 horizonHue=mix(mix(vec3(.53,.71,.93),tone(horizon),max(sunset,night)),tone(mist),overcast);
 hue=mix(hue,horizonHue,smoothstep(132.,690.,dist)*.96);
 // Project the specular streaks along the swell. A second, larger scale carries
 // the reflection to the horizon without subpixel scintillation.
 vec2 across=vec2(dot(p,vec2(.83,-.56)),dot(p,vec2(.56,.83)));
 vec2 slope=across*vec2(1.37,3.8)+vec2(-.64*t,t)+chop*2.7;
 float micro=texture2D(field,(slope+.5)/256.,-1.).r;
 float shinePath=texture2D(field,(across*vec2(.32,.67)+vec2(.22*t,.36*t)+chop*1.7)/256.,-.85).r;
 float glitterBand=pow(max(0.,dot(normalize(vec2(-.5,-1.)),viewXZ)),23.);
 float duskLight=(1.-night)*wet*mix(glitterBand,shine,sunset);
 float flakes=smoothstep(.71,.86,micro+.25*(chop-.47))*(1.-smoothstep(.57,2.,length(fwidth(p))));
 float crestLight=smoothstep(.64,.87,shinePath+.26*(chop-.5));
 hue+=vec3(1.,.66,.25)*duskLight*(1.06*flakes+.48*crestLight+.09*shinePath)*smoothstep(1.,11.,dep);
 hue+=vec3(.8,.87,1.)*wet*(1.-night)*(.24*flakes+.11*crestLight);
 hue=mix(hue,tone(mist),1.-exp(-dist*dist*pow(density*max(haze,overcast),2.)));
 hue=max(hue,vec3(.012,.029,.064));
 gl_FragColor=vec4(pow(hue,vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`),
  )
}
export function paving() {
  let tile = texture(1536, (g, n) => {
    g.fillStyle = '#a7695a'
    g.fillRect(0, 0, n, n)
    const fill = (base, offset = 0) => {
      let l = rand(-5, 5) + offset
      g.fillStyle = 'rgb(' + base.map((k) => k + l).join(',') + ')'
    }
    for (let j = 0; j < 40; j++)
      for (let i = -1; i < 20; i++) {
        let x = ((i + (j % 2) * 0.5) * n) / 20,
          y = (j * n) / 40
        fill([229, 151, 129], rand(-12, 12))
        g.fillRect(x + 1.6, y + 1.6, n / 20 - 2.6, n / 40 - 2.6)
        g.fillStyle = '#ffe2c08e'
        g.fillRect(x + 1, y + 1, n / 20 - 2, 1.9)
        g.fillRect(x + 1, y + 1, 1.4, n / 40 - 2)
      }
    g.translate(n / 2, n / 2)
    g.lineWidth = 2
    g.lineJoin = 'round'
    for (let i = 0; i < 15; i++) {
      let r = i * 48.5,
        R = r + 48.5,
        m = Math.max(1, Math.round(((r + 19) * tau) / 73))
      for (let j = 0; j < m; j++) {
        let a = ((j + i * 0.38) * tau) / m,
          b = a + tau / m
        g.beginPath()
        g.arc(0, 0, R, a, b)
        g.arc(0, 0, r, b, a, true)
        g.closePath()
        fill(
          [8, 9, 13].includes(i)
            ? [207, 103, 91]
            : [10, 12, 14].includes(i)
              ? [255, 211, 167]
              : [247, 179, 150],
          rand(-12, 12),
        )
        g.fill()
        g.strokeStyle = '#a86c59'
        g.stroke()
        g.beginPath()
        g.arc(0, 0, R - 2.4, a, b)
        g.strokeStyle = '#ffe9c3aa'
        g.stroke()
      }
    }
    for (let i = 0; i < 200000; i++) {
      g.fillStyle = i % 2 ? '#ffffff23' : '#4c18221b'
      g.fillRect(rand(-768, 768), rand(-768, 768), rand(1, 4), rand(1, 3))
    }
  })
  return new T.MeshPhongMaterial({
    map: tile,
    bumpMap: tile,
    bumpScale: 0.038,
    specular: 0x130b04,
    shininess: 6,
  })
}
export function coast(scene, b) {
  const tide = tidalZone()
  oceans(scene, tide)
  if (mapped) sideStreets(b)
  strip(scene, (z) => [cliff(z) - 0.094, 520, level(z) - 0.064], meadow(), mapped ? -200 : -470, 470, 0.25)
  strip(
    scene,
    (z) => [
      rail(z) - 0.08,
      garden(z) + 0.08,
      level(z),
      -0.175 + (rail(z) - axis(z) + 3.36) / 5.1,
      (garden(z) - axis(z) + 0.08) / 5.1 + 0.5,
      (z - 1.6) / 5.1,
    ],
    wetStone(paving()),
    mapped ? -185 : -200,
    mapped ? 405 : 200,
    0.125,
  )
  for (const z of mapped ? [] : [-24, 16, 42]) {
    const x = garden(z),
      d = road(z) - x - 5.67
    b.box('#e4b694', x + d / 2, -0.051 + level(z), z, d, 0.043, 3.54)
  }
  if (!mapped) {
    strip(
      scene,
      (z) => [road(z) - 5.8, road(z) + 5.8, level(z) - 0.04],
      new T.MeshLambertMaterial({ color: 0xe9c5a5 }),
    )
    strip(
      scene,
      (z) => [road(z) - 3.5, road(z) + 3.5, level(z) - 0.025],
      new T.MeshLambertMaterial({ color: 0x635e69 }),
    )
  }
  for (let z = mapped ? -126 : -150; z < (mapped ? 45 : 150); z += 3)
    b.box(
      0xffda92,
      road(z),
      level(z) - 0.018,
      z,
      0.098,
      0.014,
      1.42,
      Math.atan((road(z + 1) - road(z - 1)) * 0.5),
    )
  strata(scene, b, tide)
  for (let i = 0; i < 780; i++) {
    const z = rand(-128, 128),
      r = rand(0.24, 1.14),
      x = shore(z) - rand(1, 8)
    b.rock(pick([0x368989, 0x437d74]), x, site.sea - 0.55, z, r, 0.59 * r, r * 1.24, rand(0, 6))
  }
  for (let i = 0; i < 6400; i++) {
    const z = rand(-90, 90),
      x = rail(z) - rand(0.22, 0.86),
      h = rand(0.12, 0.49)
    b.rock(pick([0xdeaa44, 0xf9d078, 0x92a23d, 0xb1b43a, 0x84922f]), x, level(z) - 0.05, z, 0.038, h, 0.054, [
      rand(-0.65, 0.65),
      rand(0, 6),
      rand(-0.7, 0.7),
    ])
  }
  for (let i = 0; i < 70; i++)
    b.rock(
      0x899aa1,
      rand(mapped ? -138 : -315, 110),
      mapped ? -75 : -12,
      rand(-650, -600),
      rand(30, 140),
      rand(13, mapped ? 26 : 40),
      90,
      0,
      true,
    )
}
