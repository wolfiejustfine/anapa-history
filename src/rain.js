import { T, V, time } from './kit.js'
import { air } from './climate.js'
import { site } from './site.js'
// World-anchored falling lines. Wrap a moving volume around the eye, fading at its boundary.
export function showers(scene) {
  let seed = 873
  const r = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const coords = [],
    ends = []
  for (let i = 0; i < 11500; i++) {
    const p = [r(), r(), r()]
    coords.push(...p, ...p)
    ends.push(0, 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('endDrop', new T.Float32BufferAttribute(ends, 1))
  const mat = new T.ShaderMaterial({
    uniforms: { rain: air.rain, clock: time, night: air.night, sea: { value: site.sea } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
 uniform float rain,clock,night,sea;attribute float endDrop;varying float strength;
 void main(){
 float spread=mix(26.,125.,smoothstep(3.,60.,cameraPosition.y));
 vec3 velocity=vec3(2.6,-14.,-1.6)*(.74+.46*position.y);
 vec3 delta=mod(position*spread+velocity*clock-cameraPosition+spread*.5,spread)-spread*.5;
 vec3 p=cameraPosition+delta+velocity*endDrop*.012*sqrt(spread/26.);
 float high=smoothstep(3.,32.,cameraPosition.y);
 strength=rain*(.124+.164*position.z)*(1.-smoothstep(spread*.21,spread*.51,length(delta)))
 *smoothstep(.55,1.9,length(delta))*smoothstep(sea,sea+.18,p.y)*(1.-.52*night)*(1.-.42*high);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
    fragmentShader: `varying float strength; void main(){gl_FragColor=vec4(.71,.84,1.,strength);
 #include <colorspace_fragment>
 }`,
  })
  const drops = new T.LineSegments(geo, mat)
  drops.frustumCulled = false
  drops.renderOrder = 8
  scene.add(drops)
  return (indoor) => {
    drops.visible = !indoor && air.rain.value > 0.003
  }
}
