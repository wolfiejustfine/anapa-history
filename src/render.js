import { T, V } from './kit.js'
import { air } from './climate.js'
// Ambient occlusion in view space, subtle tilt-shift and warm film response.
export function finish(renderer, scene, camera) {
  let rt,
    quality = 1
  const quad = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    beauty: { value: null },
    depth: { value: null },
    planes: { value: new T.Vector2(camera.near, camera.far) },
    inv: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    macro: { value: 1 },
    density: air.density,
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 uniform sampler2D beauty,depth;
 uniform vec2 inv,planes,lens;
 uniform float macro,density;
 varying vec2 v;
 float zAt(vec2 tc){
 float d=textureLod(depth,tc,0.).x;
 return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
 }
 vec3 pos(vec2 tc){return vec3((tc*2.-1.)*lens,-1.)*zAt(tc);}
 vec3 delta(vec2 st,vec3 p){
 vec3 l=p-pos(v-st),r=pos(v+st)-p;return abs(l.z)<abs(r.z)?l:r;
 }
 float ao(){
 vec3 p=pos(v);
 if(p.z < -145.)return 1.;
 vec3 norm=normalize(cross(delta(vec2(inv.x,0.),p),delta(vec2(0.,inv.y),p)));
 float occl=0.,size=clamp(-p.z*.012,.16,1.04);
 vec2 dir=vec2(.79,.613);
 float rad=clamp(size/(-p.z*2.*lens.y),.004,.065);
 for(int i=0;i<16;i++){
 float f=(float(i)+1.)*.0625;
 vec2 offset=dir*vec2(lens.y/lens.x,1.)*rad*(.064+f*f);
 vec3 d=pos(v+offset)-p;
 float len=length(d);
 occl+=max(0.,dot(norm,d)/(len+.0001)-.127)*max(0.,1.-len/size);
 dir=mat2(-.737,.675,-.675,-.737)*dir;
 }
 return max(.54,1.-occl*.126);
 }
 void main(){
 vec3 rgb=texture2D(beauty,v).rgb;
 float zone=max(smoothstep(.819,1.066,v.y),smoothstep(.76,1.1,abs(v.x-.5)*2.)*.44);
 float fac=macro*zone*smoothstep(69.,101.,zAt(v));
 if(fac>.015){
 vec2 dir=vec2(1.,0.);
 for(int i=0;i<12;i++){
 dir=mat2(-.737,.675,-.675,-.737)*dir;
 rgb+=textureLod(beauty,v+inv*dir*fac*sqrt(float(i)+1.)*1.65,0.).rgb;
 }
 rgb/=13.;
 }
 rgb*=mix(1.,pow(ao(),1.42),exp(-pow(zAt(v)*density,2.)));
 rgb=pow(max(rgb,vec3(0.)),vec3(.988,1.008,1.018));
 rgb=mix(vec3(dot(rgb,vec3(.26,.64,.1))),rgb,1.075);
 float light=dot(rgb,vec3(.26,.64,.1));
 rgb+=vec3(.003,.003,.008)*(1.-light);
 rgb+=vec3(.075,.03,.004)*light;
 rgb*=1.-.225*dot(v-.5,v-.5);
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`,
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  return {
    resize(q) {
      quality = q
      rt?.dispose()
      rt = null
      if (!q) return
      let { width: w, height: h } = renderer.domElement
      rt = new T.WebGLRenderTarget(w, h, {
        samples: q === 2 ? 4 : 2,
        depthTexture: new T.DepthTexture(w, h),
      })
      uniforms.inv.value.set(1 / w, 1 / h)
      uniforms.beauty.value = rt.texture
      uniforms.depth.value = rt.depthTexture
    },
    draw() {
      if (!quality) {
        renderer.render(scene, camera)
        return
      }
      let t = Math.tan((camera.getEffectiveFOV() * Math.PI) / 360)
      uniforms.lens.value.set(camera.aspect * t, t)
      uniforms.macro.value = T.MathUtils.smoothstep(camera.position.y, 6, 26)
      renderer.setRenderTarget(rt)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(quad, eye)
    },
  }
}
