// Vista en primera persona: el lugar viene renderizado (luz real) y la decoración se dibuja en vivo encima, con la misma luz.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { ALAS } from './local.js';
import { crearDecor } from './decor.js';

export const OJO = new THREE.Vector3(.2, 1.56, 1.85); // dónde está la cámara respecto a la mesa (igual que en render/escena.py)
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), rad = Math.PI / 180;
// mismo contraste que el render: AgX + un poco más de contraste
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { vec3 c = pow( max( AgXToneMapping( color ), 0. ), vec3( 1. / 2.2 ) ); c = .46 * pow( c / .46, vec3( 1.22 ) ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); return pow( clamp( mix( vec3( l ), c, 1.1 ), 0., 1. ), vec3( 2.2 ) ); }');

export function crearVista(caja) {
  const ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); caja.append(ren.domElement);
  ren.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.75 : 2)); ren.toneMapping = THREE.CustomToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .05, 80), dec = crearDecor(scene), pm = new THREE.PMREMGenerator(ren);
  // foto del lugar: panorámica + un recorte nítido al frente; A y B para fundir entre día y noche
  const U = { pA: { value: null }, fA: { value: null }, pB: { value: null }, fB: { value: null }, k: { value: 0 }, nA: { value: 0 }, nB: { value: 0 }, F: { value: v3(0, 0, -1) }, R: { value: v3(1, 0, 0) } };
  const foto = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
    fragmentShader: `uniform sampler2D pA, fA, pB, fB; uniform float k, nA, nB; uniform vec3 F, R; varying vec3 d;
      vec3 lee( sampler2D p, sampler2D f, vec2 u, float n ){ vec2 q = ( u - vec2( 1. / 3., 40. / 180. ) ) / vec2( 1. / 3., .5 ); vec2 b = smoothstep( vec2( 0. ), vec2( .03 ), q ) * smoothstep( vec2( 0. ), vec2( .03 ), 1. - q ); return mix( texture2D( p, u ).rgb, texture2D( f, clamp( q, 0., 1. ) ).rgb, b.x * b.y * n ); }
      void main(){ vec3 n = normalize( d ); vec2 u = vec2( .5 + atan( dot( n, R ), dot( n, F ) ) / 6.2831853, .5 + asin( clamp( n.y, -1., 1. ) ) / 3.14159265 ); vec3 c = lee( pA, fA, u, nA ); if ( k > 0. ) c = mix( c, lee( pB, fB, u, nB ), k ); gl_FragColor = vec4( c, 1. );
#include <colorspace_fragment>
      }` })); foto.renderOrder = -10; foto.frustumCulled = false; scene.add(foto);
  // lo que puede tapar la decoración: misma geometría del render, invisible, solo escribe profundidad
  const tapa = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  new GLTFLoader().load('img/oclusor.glb', g => { g.scene.traverse(o => { if (o.isMesh) { o.material = tapa; o.renderOrder = -5; o.raycast = () => {}; } }); scene.add(g.scene); ver(); });
  // sombras de la decoración sobre la mesa y el piso
  const som = new THREE.ShadowMaterial({ opacity: .42, color: '#1a0d06' }), mesa = new THREE.Group(); scene.add(mesa);
  const recibe = (w, d, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), som); m.position.set(0, y, z); m.receiveShadow = true; m.renderOrder = -4; m.raycast = () => {}; mesa.add(m); return m; };
  const tabla = recibe(.86, 1.46, .7645, 0); recibe(4.6, 4.4, .014, -.4);
  const platoG = new THREE.LatheGeometry([[0, .004], [.07, .004], [.078, .008], [.122, .019], [.128, .023], [.125, .026], [.116, .023], [.078, .013], [0, .011]].map(p => new THREE.Vector2(...p)), 56), platos = new THREE.InstancedMesh(platoG, new THREE.MeshStandardMaterial({ color: '#efece4', roughness: .18 }), 4);
  [[-1, -.33], [-1, .33], [1, -.33], [1, .33]].forEach(([l, z], i) => platos.setMatrixAt(i, new THREE.Matrix4().setPosition(l * .27, .762, z))); platos.castShadow = platos.receiveShadow = true; platos.raycast = () => {}; mesa.add(platos);
  const lam = new THREE.SpotLight('#ffbf80', 0, 7, 1.15, .7, 2), sol = new THREE.DirectionalLight('#ffffff', 0), neon = new THREE.PointLight('#ffa040', 0, 3.4, 1.8); scene.add(lam, lam.target, sol, sol.target, neon);
  for (const l of [lam, sol]) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 7; l.shadow.blurSamples = 16; } Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: .5, far: 12 }); lam.shadow.camera.near = .3;

  let sucio = 2, marco = new THREE.Matrix4(), mundo = null, act = '', noche = true, fundido = null, giro = null, avisa = null, nitidez = 0; const ver = () => { sucio = 2; };
  const mira = { yaw: 0, pitch: -.12, vy: 0, vp: 0, fov: 60, y0: 0 };
  const TL = new THREE.TextureLoader(), HL = new RGBELoader(), guar = new Map();
  const tex = f => TL.loadAsync(`img/${f}.webp`).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = f.endsWith('_f') ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; ren.initTexture(t); return t; });
  const nitida = k => { const h = { t: null }; h.lista = tex(k + '_f').then(t => { h.t = t; }, () => {}); return h; }; // no se espera: entra cuando llega
  function trae(n, no) { // foto + luz de una mesa; guarda las dos últimas para no llenar la memoria del celular
    const k = `${no ? 'noche' : 'dia'}_mesa${n}`; if (!guar.has(k)) { guar.set(k, Promise.all([tex(k), nitida(k), HL.loadAsync(`img/${k}.hdr`).then(h => { h.mapping = THREE.EquirectangularReflectionMapping; const e = pm.fromEquirectangular(h); h.dispose(); return e; })]).catch(e => { guar.delete(k); throw e; })); if (guar.size > 3) { const [v, p] = guar.entries().next().value; guar.delete(v); p.then(a => { a[0].dispose(); a[1].t?.dispose(); a[2].dispose(); }).catch(() => {}); } }
    return guar.get(k);
  }
  function luces() { scene.environmentIntensity = noche ? 1.05 : 1; ren.toneMappingExposure = 2 ** (noche ? .85 : .25); lam.intensity = noche ? 5.5 : 0; lam.visible = noche; sol.visible = !noche; sol.intensity = noche ? 0 : 1.1; som.opacity = noche ? .5 : .3; ren.shadowMap.needsUpdate = true; }
  async function pon(m, no) { // m: mesa. Muestra su foto; si solo cambió la hora, funde de una a otra
    const k = m.n + '|' + no, igual = act.startsWith(m.n + '|'); act = k; const [p, f, e] = await trae(m.n, no); if (act !== k) return false; noche = no;
    const rot = ALAS[m.ala].rot; marco.makeRotationY(rot).setPosition(m.x, 0, m.z); mundo = m; mesa.position.set(m.x, 0, m.z); mesa.rotation.y = rot; U.F.value.set(0, 0, -1).applyAxisAngle(v3(0, 1, 0), rot); U.R.value.set(1, 0, 0).applyAxisAngle(v3(0, 1, 0), rot);
    if (igual && U.pA.value) { U.pB.value = p; U.fB.value = f.t; U.nB.value = f.t ? 1 : 0; U.k.value = 0; fundido = performance.now(); } else { U.pA.value = U.pB.value = p; U.fA.value = U.fB.value = f.t; U.nA.value = U.nB.value = f.t ? 1 : 0; U.k.value = 0; fundido = null; cam.position.copy(OJO).applyMatrix4(marco); foto.position.copy(cam.position); mira.y0 = rot; frente(); }
    scene.environment = e.texture; scene.environmentRotation.set(0, rot + Math.PI / 2, 0); lam.position.copy(v3(0, 2.62, 0).applyMatrix4(marco)); lam.target.position.copy(v3(0, 0, -.35).applyMatrix4(marco)); sol.position.copy(v3(1.2, 5, 3.4).applyMatrix4(marco)); sol.target.position.copy(v3(0, .4, -.6).applyMatrix4(marco)); neon.position.copy(v3(0, 1.4, -1.25).applyMatrix4(marco)); luces(); ver(); if (!f.t) f.lista.then(() => { if (act !== k || !f.t) return; (fundido ? [] : ['fA']).concat('fB').forEach(q => { U[q].value = f.t; }); nitidez = performance.now(); ver(); }); return true;
  }
  const frente = () => { giro = null; mira.yaw = mira.y0 + (innerWidth < innerHeight ? .045 : .06); mira.pitch = innerWidth < innerHeight ? -.07 : -.06; mira.vy = mira.vp = 0; mira.fov = innerWidth < innerHeight ? 73 : 54; ver(); };
  function pinta(e) { dec.pinta(e); const mantel = e.puesto.get('mesa') === 'mantel'; platos.position.y = mantel ? .0095 : 0; tabla.visible = !mantel; neon.intensity = [...e.puesto.values()].includes('neon') ? (noche ? 1.5 : .35) : 0; ren.shadowMap.needsUpdate = true; ver(); }
  function talla(alto, lat = 0) { ren.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.setViewOffset(innerWidth, innerHeight, lat / 2, alto / 2, innerWidth, innerHeight); ver(); }
  const dirA = p => { const d = p.clone().sub(cam.position); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
  function girarA(p, quieto) { let [y, x] = dirA(p), dy = (y - mira.yaw) % (2 * Math.PI); if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI; x = Math.max(-.5, Math.min(.15, x)); if (quieto) { mira.yaw += dy; mira.pitch = x; } else giro = { t0: performance.now(), y0: mira.yaw, p0: mira.pitch, dy, dp: x - mira.pitch }; ver(); }
  let ult = 0, tocando = false; const suave = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
  function cuadro(t, quieto) {
    const dt = Math.min(50, t - ult); ult = t; if (!U.pA.value) return;
    if (fundido) { const k = Math.min(1, (performance.now() - fundido) / (quieto ? 1 : 900)); U.k.value = suave(k); if (k >= 1) { U.pA.value = U.pB.value; U.fA.value = U.fB.value; U.nA.value = U.nB.value; U.k.value = 0; fundido = null; } ver(); }
    if (nitidez) { const k = Math.min(1, (performance.now() - nitidez) / 350); U.nB.value = k; if (!fundido) U.nA.value = k; if (k >= 1) nitidez = 0; ver(); }
    if (!tocando && Math.abs(mira.vy) + Math.abs(mira.vp) > 1e-4) { mira.yaw += mira.vy; mira.pitch += mira.vp; mira.vy *= .92; mira.vp *= .9; ver(); }
    if (giro) { const k = Math.min(1, (performance.now() - giro.t0) / 700), e = suave(k); mira.yaw = giro.y0 + giro.dy * e; mira.pitch = giro.p0 + giro.dp * e; if (k >= 1) giro = null; ver(); }
    mira.pitch = Math.max(-.85, Math.min(.36, mira.pitch)); cam.quaternion.setFromEuler(new THREE.Euler(mira.pitch, mira.yaw, 0, 'YXZ'));
    const a = dec.anima(t, quieto); if (a === true) { ren.shadowMap.needsUpdate = true; ver(); } else if (a && (t / 33 | 0) !== ((t - dt) / 33 | 0)) sucio = Math.max(sucio, 1);
    if (sucio > 0) { sucio--; if (cam.fov !== mira.fov) { cam.fov = mira.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); ren.render(scene, cam); avisa?.(); }
  }
  return { ren, scene, cam, dec, mira, pon, trae, pinta, talla, frente, girarA, cuadro, ver, get listo() { return !!U.pA.value; }, set alDibujar(f) { avisa = f; }, set tocando(v) { tocando = v; if (v) giro = null; },
    zoom: k => { mira.fov = Math.max(30, Math.min(74, mira.fov * k)); ver(); } };
}
