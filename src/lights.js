import { T, V, texture, gloss, time, tau } from './kit.js'
import { site, level, rail, sails, towerExtension } from './site.js'
import { air } from './climate.js'
import { parkLights, world } from './district.js'
import { mapped } from './geography.js'
export const quayLights = []
const posts = [
  ...(mapped ? parkLights : []),
  ...sails,
  ...site.lamps.filter((z) => !mapped || z < 55).map((z) => [rail(z) + 0.18, z]),
  site.lamp,
].map(([x, z]) => V(x, level(z) + 3.42, z))
export const globe = new T.MeshPhongMaterial({
  emissive: 0xffe6c6,
  emissiveIntensity: 0.39,
  shininess: 30,
  specular: 0xffffff,
})
export const windows = gloss.clone()
// Hash each window's origin, so a subset of flats is lit even within the same instanced mesh.
windows.onBeforeCompile = (shader) => {
  shader.uniforms.lamps = air.lamps
  shader.vertexShader =
    'varying float room;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 #include <begin_vertex>
 vec3 id=instanceMatrix[3].xyz;
 room=fract(sin(dot(id,vec3(19.43,31.04,5.37)))*7842.8);
 `,
    )
  shader.fragmentShader =
    'varying float room;uniform float lamps;\n' +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
 #include <emissivemap_fragment>
 float on=smoothstep(.03,.38,lamps-.47*room)*step(.25,room);
 totalEmissiveRadiance+=on*mix(vec3(1.,.345,.075),vec3(1.,.82,.38),room)*(.21+.63*room);
 `,
    )
}
// Diffuse pools from all fixtures. The reflection follows the eye on rain-darkened paving.
export function wetStone(material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      posts: { value: posts },
      lamps: air.lamps,
      rain: air.rain,
      elapsed: time,
    })
    shader.vertexShader =
      'varying vec3 pavingPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef USE_INSTANCING
pavingPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
#else
pavingPos=position;
#endif
`,
      )
    shader.fragmentShader =
      `varying vec3 pavingPos;uniform vec3 posts[${posts.length}];uniform float lamps,rain,elapsed;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 p=pavingPos;
 vec3 look=normalize(cameraPosition-p);
 float streak=sin(p.z*100.+sin(p.x*24.))+cos(p.z*27.+p.x*4.);
 float pools=0.,reflections=0.;
 if(lamps>.001){
 for(int j=0;j<${posts.length};j++){
   vec3 l=posts[j]-p;
   float r=dot(l.xz,l.xz);
   pools+=1./(1.+r*.173+r*r*.0036);
   if(rain>.001){
    vec3 bounced=normalize(vec3(-look.x,look.y,-look.z)+vec3(streak*.038,streak*.046,0.));
    float spot=max(0.,dot(normalize(l),bounced));
    float weight=1./(1.+r*.007);
    reflections+=weight*(pow(spot,590.)*.79+pow(spot,95.)*.17);
   }
 }
 }
 outgoingLight*=1.-rain*.29;
 outgoingLight+=lamps*vec3(1.,.60,.26)*(pools*(diffuseColor.rgb*.83+.03)+rain*min(reflections,1.)*.61);
 outgoingLight+=rain*(.028+.013*streak)*vec3(.74,.87,1.)*pow(1.-abs(look.y),2.);
 #include <opaque_fragment>`,
      )
  }
  return material
}
const bloom = texture(128, (g, n) => {
  const v = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  for (let [k, a] of [
    [0, 1],
    [0.12, 0.73],
    [0.23, 0.32],
    [0.55, 0.069],
    [1, 0],
  ])
    v.addColorStop(k, 'rgba(255,255,255,' + a + ')')
  g.fillStyle = v
  g.fillRect(0, 0, n, n)
})
function halo(scene, color, points, size) {
  const mat = new T.SpriteMaterial({
    map: bloom,
    color,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    fog: true,
  })
  for (const point of points) {
    const ball = new T.Sprite(mat)
    ball.position.copy(point)
    ball.scale.setScalar(size)
    scene.add(ball)
  }
  return mat
}
function searchlight(scene, center) {
  // Tapered shaft with radial extinction. Restrict its sweep to the sea side.
  const mat = new T.ShaderMaterial({
    uniforms: { power: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.BackSide,
    vertexShader: `varying vec3 vN;varying vec3 vV;varying float along;
 void main(){
 vec4 v=modelViewMatrix*vec4(position,1.);
 vN=normalMatrix*normal;vV=-v.xyz;along=uv.y;gl_Position=projectionMatrix*v;
 }`,
    fragmentShader: `uniform float power;varying vec3 vN;varying vec3 vV;varying float along;
 void main(){
 float facing=abs(dot(normalize(vN),normalize(vV)));
 float s=pow(max(0.,1.-along),2.6);
 float glow=power*(.15+.85*pow(facing,1.9))*s;
 gl_FragColor=vec4(vec3(1.,.225,.079),glow);
 #include <colorspace_fragment>
 }`,
  })
  const cone = new T.Mesh(new T.CylinderGeometry(5.2, 0.53, 87, 48, 1, true).translate(0, 43.5, 0), mat)
  cone.position.copy(center)
  scene.add(cone)
  const up = V(0, 1, 0),
    dir = V()
  return (glow, phase) => {
    const angle = Math.sin(phase) * 1.32
    dir.set(-Math.cos(angle), 0.017, Math.sin(angle))
    cone.quaternion.setFromUnitVectors(up, dir.normalize())
    mat.uniforms.power.value = glow * (0.2 + 0.22 * air.haze.value + 0.1 * air.rain.value)
    cone.visible = glow > 0.001
  }
}
const headlight = new T.SpriteMaterial({
  map: bloom,
  color: 0xffedb4,
  depthWrite: false,
  blending: T.AdditiveBlending,
  transparent: true,
})
const tailLight = headlight.clone()
tailLight.color.set(0xff3514)
const headPool = new T.MeshBasicMaterial({
  map: bloom,
  color: 0xffd484,
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
})
const patch = new T.PlaneGeometry(4.6, 8).rotateX(-Math.PI / 2)
export function carLights(body) {
  const group = new T.Group()
  for (let side of [-1, 1]) {
    for (let sign of [-1, 1]) {
      const lamp = new T.Sprite(sign === 1 ? headlight : tailLight)
      lamp.position.set(side * 0.564, 0.634, sign * 1.912)
      lamp.scale.setScalar(sign === 1 ? 0.96 : 0.63)
      group.add(lamp)
    }
  }
  const pool = new T.Mesh(patch, headPool)
  pool.position.set(0, 0.038, 4.14)
  group.add(pool)
  body.add(group)
  return () => (group.visible = air.lamps.value > 0.003)
}
export function illumination(scene, camera, { lens, rings, slit }) {
  const center = V(0, 14.06 + towerExtension, 0),
    lampHalos = halo(scene, 0xffbc62, [...posts, ...quayLights], 3.8)
  const beacon = halo(scene, 0xff491b, [center], 7.8)
  // Place the glow on the seaward panes. Keep depth testing so the cornice
  // masks the light when the observer walks right under the gallery.
  const panes = Array.from({ length: 5 }, (_, i) => {
    const angle = (i * tau) / 5 - (mapped ? 0.45 : 0.19)
    const radius = mapped ? 2.08 : 1.45
    return center.clone().add(V(Math.sin(angle) * radius, 0.29, Math.cos(angle) * radius))
  })
  const reflections = halo(scene, 0xff3514, panes, mapped ? 3.2 : 2.46)
  const warm = new T.Color(0xffc375)
  const sweep = searchlight(scene, center)
  const nearLights = Array.from({ length: 3 }, () => new T.PointLight(0xffaf58, 0, 10, 1.85))
  const lantern = new T.PointLight(0xff4416, 0, 5.1, 1.64)
  lantern.position.copy(center)
  scene.add(...nearLights, lantern)
  const closest = [...posts, ...quayLights]
  const porch = mapped
    ? [-2.75, 2.75].map((u) => {
        const [x, z] = world(u, 1.66)
        return V(x, 4.52, z)
      })
    : []
  closest.push(...porch)
  const dist = (p) => p.distanceToSquared(camera.position)
  return (t) => {
    const power = air.lamps.value
    const phase = (t * tau) / 12
    const pulse = 0.44 + 0.56 * Math.pow(0.5 + 0.5 * Math.cos((t * tau) / 4), 4)
    const glow = power * (0.54 + 0.46 * pulse)
    globe.emissive.set(0xffe6c6).lerp(warm, power)
    globe.emissiveIntensity = 0.39 + 1.55 * power
    lampHalos.opacity = power * 0.58
    lens.emissiveIntensity = 0.79 + glow * 4.8
    rings.emissiveIntensity = 0.48 + glow * 3.4
    slit.emissiveIntensity = 0.23 + power * 0.87
    headlight.opacity = power
    tailLight.opacity = power
    headPool.opacity = 0.44 * power
    beacon.opacity = 0.41 + glow * 1.11
    reflections.opacity = 0.42 + glow * 0.39
    lantern.intensity = glow * 8.6
    sweep(glow, phase)
    const priority = (p) => dist(p) * (porch.includes(p) ? 0.24 : 1)
    closest.sort((a, b) => priority(a) - priority(b))
    nearLights.forEach((lamp, i) => {
      const p = closest[i]
      lamp.position.copy(p)
      lamp.intensity = porch.includes(p)
        ? power * 19 * (1 - T.MathUtils.smoothstep(Math.sqrt(dist(p)), 19, 31))
        : power * 0.98 * 18 * (1 - T.MathUtils.smoothstep(Math.sqrt(dist(p)), 7, 14))
    })
  }
}
