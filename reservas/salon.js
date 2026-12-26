// El local en 3D en vivo. La luz viene calculada (render/hornea.py): aquí solo se le ponen materiales, mesas que se mueven y cámara.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { M, MESAS, ZONAS, GIRO, LAMPARAS, zonaDe, rng, lienzo, texBrillo } from './local.js';
import { crearDecor } from './decor.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), rad = Math.PI / 180, lim = (v, a, b) => Math.max(a, Math.min(b, v)), DS = THREE.DoubleSide, R = 'img/vivo/';
// mismo contraste que el render: AgX + un poco más de contraste
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { vec3 c = pow( max( AgXToneMapping( color ), 0. ), vec3( 1. / 2.2 ) ); c = .46 * pow( c / .46, vec3( 1.22 ) ); float l = dot( c, vec3( .2126, .7152, .0722 ) ); return pow( clamp( mix( vec3( l ), c, 1.1 ), 0., 1. ), vec3( 2.2 ) ); }');
const pideBin = f => fetch(R + f).then(r => { if (!r.ok) throw Error(f); return r.body; }).then(b => new Response(b.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());

/* ---------- acomodo de mesas ---------- */
export const LARGO = 1.46, ANCHO = .86;
const SILLA = { x: .38, z: .7 }; // centro de cada silla respecto a la mesa
export const giro0 = n => (ZONAS[MESAS.find(m => m.n === n).ala].q + GIRO) & 3; // en cuartos de vuelta
const giroDe = n => giro0(n) * Math.PI / 2;
// cada mesa del grupo respecto al centro del grupo. fila: una a continuación de la otra · bloque: lado a lado
export const enGrupo = (n, modo) => Array.from({ length: n }, (_, i) => modo === 'bloque' ? [0, (i - (n - 1) / 2) * ANCHO] : [(i - (n - 1) / 2) * LARGO, 0]);
export const huella = (n, modo) => modo === 'bloque' && n > 1 ? [LARGO / 2 + .56, n * ANCHO / 2 + .56] : [n * LARGO / 2 + .06, ANCHO / 2 + .56];
function puestos(i, n, modo) { // dónde va cada una de las 4 sillas: [x, z, giro] o null si no cabe
  const r = {}; let lib = [[LARGO / 2 + .28, 0], [-LARGO / 2 - .28, 0]];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const k = (sx > 0 ? '+' : '-') + (sz > 0 ? '+' : '-'), tapa = modo === 'bloque' && n > 1 && (sz < 0 ? i > 0 : i < n - 1); if (!tapa) { r[k] = [sx * SILLA.x, sz * SILLA.z, 0]; continue; } const e = lib.shift(); r[k] = e ? [e[0], e[1], Math.atan2(-Math.sign(e[0]), 0) - Math.atan2(0, -sz)] : null; }
  return r;
}

export function crearSalon(caja, avisa) {
  const ren = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); caja.append(ren.domElement);
  const DPR = Math.min(devicePixelRatio || 1, 2.5); let dpr = DPR; ren.setPixelRatio(dpr); ren.toneMapping = THREE.CustomToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .06, 140), dec = crearDecor(scene), otros = [], pm = new THREE.PMREMGenerator(ren), TL = new THREE.TextureLoader(), aniso = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const est = { noche: true, plano: 1, listo: false }; let sucio = 2; const ver = () => { sucio = 2; };
  const plan = { value: 1 }, fondo = { value: new THREE.Color('#17140f') }, techo = new THREE.Group(), vecinos = new THREE.Group(), fijo = new THREE.Group(); scene.add(fijo, techo, vecinos);

  /* ---------- texturas repetibles ---------- */
  const r = rng(77), rep = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t; };
  const grano = (fuerza, tam) => rep(lienzo(256, 256, (c, w) => { const a = Array.from({ length: w * w }, () => 0), pon = (x, y, v) => { a[((y + w) % w) * w + (x + w) % w] += v; }; for (let i = 0; i < 2600; i++) { const x = r(0, w) | 0, y = r(0, w) | 0, s = r(1.5, tam), n = Math.ceil(s); for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) { const d = Math.hypot(j, k); if (d < s) pon(x + k, y + j, 1 - d / s); } } const im = c.createImageData(w, w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = y * w + x, dx = a[y * w + (x + 1) % w] - a[i], dy = a[((y + 1) % w) * w + x] - a[i], v = lim(236 + (dy + dx * .5) * fuerza, 150, 255); im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); }));
  const T = { repello: grano(26, 5), fachada: grano(34, 6), lamina: rep(lienzo(64, 4, (c, w) => { for (let x = 0; x < w; x++) { const v = 214 + 34 * Math.sin(x / w * 6.283); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, 0, 1, 4); } })), anden: rep(lienzo(512, 512, (c, w) => { c.fillStyle = '#e6e2da'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { const v = r() > .5 ? 255 : 60; c.fillStyle = `rgba(${v},${v},${v},${r(0, .12)})`; c.fillRect(r(0, w), r(0, w), r(1, 4), r(1, 4)); } c.strokeStyle = 'rgba(50,46,42,.6)'; c.lineWidth = 5; c.strokeRect(0, 0, w, w); })),
    marmol: rep(lienzo(512, 512, (c, w) => { c.fillStyle = '#c9cfcf'; c.fillRect(0, 0, w, w); c.filter = 'blur(9px)'; for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${r() > .5 ? '88,106,114' : '236,240,238'},${r(.1, .3)})`; c.beginPath(); c.ellipse(r(0, w), r(0, w), r(14, 80), r(8, 36), r(0, 3), 0, 7); c.fill(); } for (const [n, b, g] of [[70, 2.5, 5], [150, .7, 1.5]]) { c.filter = `blur(${b}px)`; c.lineWidth = g; for (let i = 0; i < n; i++) { let x = r(0, w), y = r(0, w), a = r(0, 6.28); c.strokeStyle = `rgba(${r() > .35 ? '70,88,98' : '246,248,246'},${r(.2, .5)})`; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) { a += r(-.9, .9); x += Math.cos(a) * r(6, 20); y += Math.sin(a) * r(6, 20); c.lineTo(x, y); } c.stroke(); } } c.filter = 'none'; })),
    tejido: rep(lienzo(64, 64, (c, w) => { c.fillStyle = '#2a190c'; c.fillRect(0, 0, w, w); [[2, 3, 0], [-30, 35, 1], [34, 35, 2]].forEach(([x, y, k]) => { c.fillStyle = ['#ffe9c8', '#f3d3a2', '#ffdfb4'][k]; c.fillRect(x, y, 60, 26); }); })) };
  const foto = (f, srgb = true) => TL.loadAsync(R + f + '.webp').then(t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; });

  /* ---------- materiales con luz horneada ---------- */
  const luzM = {}, mats = []; // luzM: texturas de luz por hora
  const parche = (m, o) => { m.onBeforeCompile = s => { s.uniforms.plan = plan; s.uniforms.fondo = fondo; m.userData.s = s;
      s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#if defined( USE_COLOR ) && ! defined( USE_INSTANCING_COLOR )\n vColor.rgb = pow( vColor.rgb, vec3( 2.2 ) );\n#endif');
      if (m.isMeshStandardMaterial) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n reflectedLight.directDiffuse = reflectedLight.directSpecular = vec3( 0. );').replace('#include <lights_fragment_maps>', `
#ifdef USE_LIGHTMAP
 irradiance = texture2D( lightMap, vLightMapUv ).rgb * lightMapIntensity;
#else
 irradiance = vec3( PI );
#endif
 float claro = dot( irradiance, vec3( .3, .6, .1 ) ) / PI;
#ifdef USE_COLOR
 claro *= dot( vColor, vec3( .3, .6, .1 ) );
#endif
#ifdef USE_ENVMAP
 radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * clamp( .12 + claro * 2.2, 0., 1. );
#endif`);
      if (o?.borde) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMun;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMun = position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMun; uniform float plan; uniform vec3 fondo;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.rgb = mix( gl_FragColor.rgb, fondo, plan * smoothstep( .97, 1.09, pow( dot( pow( abs( vMun - vec2( 6.4, 10.1 ) ) / vec2( 8.9, 11.9 ), vec2( 4. ) ), vec2( 1. ) ), .25 ) ) );'); } }; m.customProgramCacheKey = () => m.type + (o?.borde ? 'b' : ''); mats.push(m); return m; };
  // nombre: [color, rugosidad, metal] — sin rugosidad no refleja (más liviano)
  const PINTA = { rojo: ['#74222a'], ocre: ['#a8691c'], mimbre: ['#a87d4a'], tubos: ['#c2c1c4', .35], mural: ['#c3cccc', .4], repello: ['#e4d9c3'], fachada: ['#bdbdb9'], vecino: ['#97938b'], lamina: ['#dad5ca'], anden: ['#827d73'], piso: ['#dcd6d0', .36], pisoCocina: ['#57463a', .4], acero: ['#b9bcbe', .3, .75], amarillo: ['#b98b1c'], barra: ['#1f222b', .45], blanco: ['#dedcd6'], botella0: ['#2f4a1e', .1], botella1: ['#5a1a10', .1], botella2: ['#d9cba6', .1], columna: ['#2b292d', .55], cono: ['#f3efe6'], dorado: ['#c9973a', .24, .9], frascos: ['#6f8250', .2], fraseOro: ['#e3b45c'], letraNegra: ['#0e0c0a', .35], letraOro: ['#e0b055', .28, .7], liston: ['#55281c', .5], madera: ['#ffffff', .38], matera: ['#74271c'], negro: ['#14120f', .45], oxido: ['#6d3524'], pantalla: ['#07090c', .1], rampa: ['#5b6a70'], repisaLuz: ['#d9b56a'], tierra: ['#2a1d14'], verdeFondo: ['#141c0d'], s: ['#66727f', .5], c: ['#cfc4a6', .5], jm: ['#ffffff', .34], jn: ['#14120f', .45] };
  const material = (n, extra = {}, o) => { const [color, rug, met] = PINTA[n], q = { color, ...extra }; return parche(rug === undefined ? new THREE.MeshBasicMaterial(q) : new THREE.MeshStandardMaterial({ ...q, roughness: rug, metalness: met || 0, envMapIntensity: n === 'piso' ? .8 : .7 }), o); };
  const BRILLA = { led: [1, .62, .29, 22], ledArco: [1, .62, .29, 9], ledPortico: [1, .46, .1, 30], foco: [1, .84, .62, 40], bombillo: [1, .7, .4, 40], halo: [.86, .93, 1, 26], haloC: [1, .56, .16, 12] }, brillan = [];

  /* ---------- montar la geometría ---------- */
  let cab = null; const conLuz = [], juego = {}, planos = {};
  function monta(buf) {
    const n = new DataView(buf).getUint32(0, true); cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); const B0 = 4 + n;
    for (const d of cab.piezas) {
      const g = new THREE.BufferGeometry(), q = new Uint16Array(buf, B0 + d.p, d.v * 4), p = new Float32Array(d.v * 3); for (let i = 0; i < d.v; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = q[i * 4 + k] / 65535 * d.e[k] + d.a[k];
      const nor = new Int8Array(buf, B0 + d.m, d.v * 4); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, B0 + d.x, d.i), 1));
      const u = d.u !== undefined ? new Uint16Array(buf, B0 + d.u, d.v * 2) : null, mapa = d.g === 'mapa' || d.g === 'anden'; if (u && mapa) g.setAttribute('uv1', new THREE.BufferAttribute(u, 2, true));
      const pared = (n, e) => { const w = new Float32Array(d.v * 2); for (let i = 0; i < d.v; i++) { const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], a = Math.abs(nor[i * 4]), b = Math.abs(nor[i * 4 + 1]), c = Math.abs(nor[i * 4 + 2]); w[i * 2] = (b > a && b > c ? x : a > c ? z : x) / e; w[i * 2 + 1] = (b > a && b > c ? z : y) / e; } g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); };
      let m, nom = d.n;
      if (nom === 'piso' || nom === 'anden') { const e = nom === 'piso' ? 4.7 : 1.5, w = new Float32Array(d.v * 2); for (let i = 0; i < d.v; i++) { w[i * 2] = p[i * 3] / e; w[i * 2 + 1] = p[i * 3 + 2] / e; } g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); m = material(nom, nom === 'anden' ? { map: T.anden } : {}, nom === 'anden' ? { borde: 1 } : null); if (nom === 'piso') foto('piso').then(t => { m.map = rep(t); m.needsUpdate = true; ver(); }); }
      else if (nom === 'repello' || nom === 'fachada' || nom === 'vecino' || nom === 'rojo') { pared(nom, nom === 'repello' ? .8 : 1); m = material(nom, { map: nom === 'repello' || nom === 'rojo' ? T.repello : T.fachada }); }
      else if (nom === 'lamina') { const w = new Float32Array(d.v * 2); for (let i = 0; i < d.v; i++) { const x = p[i * 3], z = p[i * 3 + 2]; w[i * 2] = (Math.abs(nor[i * 4]) > Math.abs(nor[i * 4 + 2]) ? z : x) / .152; } g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); m = material(nom, { map: T.lamina }); }
      else if (d.g === 'brilla') { const [a, b, c, f] = BRILLA[nom]; m = new THREE.MeshBasicMaterial({ color: new THREE.Color(a, b, c) }); m.userData.f = f; m.userData.c = m.color.clone(); brillan.push(m); }
      else if (nom === 'vidrio') m = new THREE.MeshBasicMaterial({ color: '#dfeef0', transparent: true, opacity: .05, depthWrite: false });
      else if (nom === 'espejo') m = new THREE.MeshStandardMaterial({ color: '#eef0f0', metalness: 1, roughness: .02 });
      else if (d.g === 'todo') { if (nom === 'lampara') { const w = new Float32Array(d.v * 2); for (let i = 0; i < d.v * 2; i++) w[i] = u[i] / 65535 * d.um * (i % 2 ? 7.5 : 17); g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); } m = parche(new THREE.MeshBasicMaterial({ side: DS, vertexColors: true, map: nom === 'lampara' ? T.tejido : null })); }
      else if (nom.startsWith('j_') || /^[sc][+-][+-]$/.test(nom)) { m = material(nom === 'j_madera' ? 'jm' : nom === 'j_negro' ? 'jn' : nom[0], { vertexColors: true }); }
      else if (nom === 'mural') { pared(nom, 1.3); m = material(nom, { vertexColors: true, map: T.marmol }); }
      else m = material(nom, { vertexColors: !mapa });
      if (nom === 'madera' || nom === 'j_madera') { pared(nom, 1.5); if (nom === 'j_madera') { const w = new Float32Array(d.v * 2); for (let i = 0; i < d.v; i++) { w[i * 2] = p[i * 3 + 2] / .9 + .5; w[i * 2 + 1] = p[i * 3] / 1.6 + .5; } g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); } (planos.madera ||= foto('madera').then(rep)).then(t => { m.map = t; m.needsUpdate = true; ver(); }); }
      if (d.l) { g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(d.v * 3), 3, true)); conLuz.push({ d, g, m, base: m.color.clone() }); } if (mapa) conLuz.push({ d, m, mapa: d.g });
      if (nom.startsWith('j_') || /^[sc][+-][+-]$/.test(nom)) { if (nom[0] !== 'j') g.translate(-(nom[1] === '+' ? 1 : -1) * SILLA.x, 0, -(nom[2] === '+' ? 1 : -1) * SILLA.z); const i = new THREE.InstancedMesh(g, m, MESAS.length); i.frustumCulled = false; i.raycast = () => {}; juego[nom] = i; scene.add(i); continue; }
      const o = new THREE.Mesh(g, m); o.raycast = () => {}; o.name = nom; if (nom === 'vidrio') o.renderOrder = 2; (nom === 'vecino' ? vecinos : d.t ? techo : fijo).add(o);
    }
  }
  // fondo oscuro detrás de la enredadera · lo que se tapa solo cuando se mira desde arriba: el local vecino y la punta de las columnas de la entrada
  const plano = (a, b, m, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(a, b), m); o.position.set(x, y, z); o.raycast = () => {}; return o; }, follaje = new THREE.MeshBasicMaterial({ color: '#0d1408' }), tapaM = new THREE.MeshBasicMaterial({ color: '#d8d0c0' }), tapas = new THREE.Group(); scene.add(tapas);
  fijo.add(plano(2.36, 3, follaje, 5.1, 1.55, M.K0 - .125).rotateY(Math.PI)); for (const x of [8.55, 12.85]) tapas.add(plano(.78, .7, tapaM, x, 2.96, 18.4).rotateX(-Math.PI / 2));
  tapas.add(plano(9, M.K1 - M.K0, new THREE.ShaderMaterial({ uniforms: { fondo }, toneMapped: false, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }', fragmentShader: 'uniform vec3 fondo; void main(){ gl_FragColor = vec4( fondo, 1. ); }' }), -4.5, .02, (M.K0 + M.K1) / 2).rotateX(-Math.PI / 2));
  /* ---------- cielo y alrededores ---------- */
  const CU = { a: { value: null }, b: { value: null }, k: { value: 0 }, plan, fondo }, cielo = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), new THREE.ShaderMaterial({ uniforms: CU, side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }',
    fragmentShader: `uniform sampler2D a, b; uniform float k, plan; uniform vec3 fondo; varying vec3 d;
    void main(){ vec3 n = normalize( d ); vec2 u = vec2( .5 + atan( n.x, -n.z ) / 6.2831853, .5 + asin( clamp( n.y, -1., 1. ) ) / 3.14159265 ); gl_FragColor = vec4( mix( texture2D( a, u ).rgb, texture2D( b, u ).rgb, k ), 1. );
#include <colorspace_fragment>
     gl_FragColor.rgb = mix( gl_FragColor.rgb, fondo, plan ); }` })); cielo.renderOrder = -10; cielo.frustumCulled = false; scene.add(cielo);
  // resplandor alrededor de las luces
  const brillos = [], spr = (x, y, z, s, color, op) => { const k = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrillo, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); k.position.set(x, y, z); k.scale.setScalar(s); k.raycast = () => {}; k.userData.op = op; techo.add(k); brillos.push(k); }; LAMPARAS.forEach(([x, z]) => spr(x, 2.3, z, 1.5, '#ffb867', .34));
  /* ---------- sombra de cada mesa y de la decoración ---------- */
  const somT = { value: null }, somM = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.MultiplyBlending }), somG = new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), somI = new THREE.InstancedMesh(somG, somM, MESAS.length); somI.renderOrder = 1; somI.frustumCulled = false; somI.raycast = () => {}; scene.add(somI);
  const som = new THREE.ShadowMaterial({ opacity: .42, color: '#1a0d06' }), pisoS = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), som); pisoS.receiveShadow = true; pisoS.raycast = () => {}; pisoS.renderOrder = 2; scene.add(pisoS);
  const tablas = new THREE.InstancedMesh(new THREE.PlaneGeometry(LARGO - .02, ANCHO - .02).rotateX(-Math.PI / 2), som, MESAS.length); tablas.receiveShadow = true; tablas.raycast = () => {}; tablas.frustumCulled = false; tablas.renderOrder = 2; scene.add(tablas);
  const platoG = new THREE.LatheGeometry([[0, .004], [.07, .004], [.078, .008], [.122, .019], [.128, .023], [.125, .026], [.116, .023], [.078, .013], [0, .011]].map(p => new THREE.Vector2(...p)), 48), platos = new THREE.InstancedMesh(platoG, new THREE.MeshStandardMaterial({ color: '#efece4', roughness: .2 }), MESAS.length * 4); platos.castShadow = platos.receiveShadow = true; platos.frustumCulled = false; platos.raycast = () => {}; scene.add(platos);
  const lam = new THREE.SpotLight('#ffbf80', 0, 9, 1.2, .7, 2), sol = new THREE.DirectionalLight('#ffffff', 0), neon = new THREE.PointLight('#ffa040', 0, 3.4, 1.8); scene.add(lam, lam.target, sol, sol.target, neon);
  for (const l of [lam, sol]) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 5; } Object.assign(sol.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: .5, far: 13 }); lam.shadow.camera.near = .3;
  // contorno dorado de lo que está elegido
  const aro = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd995', transparent: true, opacity: .95, depthWrite: false, toneMapped: false })); aro.visible = false; aro.renderOrder = 4; aro.raycast = () => {}; scene.add(aro);
  const marcoG = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffd995', transparent: true, opacity: .9, depthWrite: false, toneMapped: false, side: DS })); marcoG.visible = false; marcoG.renderOrder = 4; marcoG.raycast = () => {}; scene.add(marcoG);

  /* ---------- personas en las mesas ocupadas: figuras grises (render/personas.py) ---------- */
  const genteM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0 }), gente = []; let genteT = 0;
  pideBin('personas.bin').then(buf => { const n = new DataView(buf).getUint32(0, true), B = 4 + n; for (const d of JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)))) { const g = new THREE.BufferGeometry(), q = new Uint16Array(buf, B + d.p, d.v * 4), l = new Uint8Array(buf, B + d.c, d.v), p = new Float32Array(d.v * 3), c = new Float32Array(d.v * 3); for (let i = 0; i < d.v; i++) for (let k = 0; k < 3; k++) { p[i * 3 + k] = q[i * 4 + k] / 65535 * d.e[k] + d.a[k]; c[i * 3 + k] = (l[i] / 255) ** 2.2; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, B + d.x, d.i), 1)); const m = new THREE.InstancedMesh(g, genteM, MESAS.length); m.frustumCulled = false; m.raycast = () => {}; m.visible = false; gente.push(m); scene.add(m); } pintaMesas(); }).catch(() => {});

  /* ---------- mesas ---------- */
  let dist = [], animM = null; const Mm = new THREE.Matrix4(), M2 = new THREE.Matrix4(), M3 = new THREE.Matrix4(), CERO = new THREE.Matrix4().makeScale(0, 0, 0);
  // dist: [{ n, x, z, r, i, de, modo, tapado }] una por mesa, en metros del local
  const actual = MESAS.map(m => ({ x: m.x, z: m.z, r: giroDe(m.n) }));
  function pintaMesas() { if (!cab) return;
    dist.forEach((q, k) => { const a = actual[k]; Mm.makeRotationY(a.r).setPosition(a.x, 0, a.z); juego.j_madera.setMatrixAt(k, Mm); juego.j_negro.setMatrixAt(k, Mm); M2.copy(Mm).setPosition(a.x, .012, a.z); somI.setMatrixAt(k, M2); M2.copy(Mm).setPosition(a.x, .7652, a.z); tablas.setMatrixAt(k, q.mantel ? CERO : M2);
      const ps = puestos(q.i, q.de, q.modo); ['--', '-+', '+-', '++'].forEach((id, j) => { const p = ps[id], s = juego['s' + id] || juego['c' + id]; if (!p) { s.setMatrixAt(k, CERO); platos.setMatrixAt(k * 4 + j, CERO); return; } M2.makeRotationY(p[2]).setPosition(p[0], 0, p[1]).premultiply(Mm); s.setMatrixAt(k, M2); const lado = Math.abs(p[0]) > LARGO / 2; M3.makeTranslation(lado ? Math.sign(p[0]) * .56 : p[0] * .87, .762 + (q.mantel ? .0095 : 0), lado ? 0 : Math.sign(p[1]) * .27).premultiply(Mm); platos.setMatrixAt(k * 4 + j, q.sinPlatos ? CERO : M3); }); });
    let hay = false; dist.forEach((q, k) => gente.forEach((g, v) => { const id = ['--', '++', '+-', '-+'][(v + k) % 4], p = v < (q.oc || 0) && puestos(0, 1)[id]; if (!p) return g.setMatrixAt(k, CERO); hay = true; const a = actual[k]; M2.makeRotationY(id[1] === '+' ? Math.PI : 0).setPosition(p[0], 0, p[1]).premultiply(Mm.makeRotationY(a.r).setPosition(a.x, 0, a.z)); g.setMatrixAt(k, M2); })); gente.forEach(g => { g.visible = hay; g.instanceMatrix.needsUpdate = true; }); if (!hay) { genteM.opacity = 0; genteT = 0; } else if (!genteT) genteT = performance.now();
    for (const i of [...Object.values(juego), somI, tablas, platos]) i.instanceMatrix.needsUpdate = true; ren.shadowMap.needsUpdate = true; ver(); }
  function mesas(d, ya) { dist = d; const de = actual.map(a => ({ ...a })), a = d.map((q, k) => { let r = q.r; while (r - de[k].r > Math.PI) r -= 2 * Math.PI; while (r - de[k].r < -Math.PI) r += 2 * Math.PI; return { x: q.x, z: q.z, r }; }); if (ya) { a.forEach((q, k) => Object.assign(actual[k], q)); animM = null; pintaMesas(); } else animM = { t0: performance.now(), de, a }; ver(); }

  /* ---------- luz de día y de noche ---------- */
  const guar = {}, HL = new RGBELoader(); let env = {}, hdrAct = '', cielos = null;
  const trae = no => guar[no ? 'noche' : 'dia'] ||= (async () => { const h = no ? 'noche' : 'dia', [l, a, b, s, d, f, t2] = await Promise.all([pideBin(h + '_luz.bin'), foto(h + '_mapa'), foto(h + '_anden'), foto(h + '_sombra'), foto(h + '_cielo_d'), foto(h + '_cielo_f'), foto(h + '_cielo_b')]); for (const t of [a, b]) { t.channel = 1; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; } for (const t of [d, f, t2]) { t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.anisotropy = 1; } const v = new Uint8Array(l); if (!no) for (let i = 0; i < v.length; i += 3) { const g = v[i] * .3 + v[i + 1] * .6 + v[i + 2] * .1; for (let j = 0; j < 3; j++) v[i + j] += (g - v[i + j]) * (v[i + 2] > v[i] ? .88 : .45); } return { l: v, mapa: a, anden: b, s, d, f, b: t2 }; })().catch(e => { delete guar[no ? 'noche' : 'dia']; throw e; });
  // balance de blancos: de día el cielo tiñe de azul lo blanco y una cámara lo compensa
  const blancos = a => { const de = THREE.DataUtils.fromHalfFloat, a16 = THREE.DataUtils.toHalfFloat; for (let i = 0; i < a.length; i += 4) { const c = [de(a[i]), de(a[i + 1]), de(a[i + 2])], g = c[0] * .3 + c[1] * .6 + c[2] * .1; for (let j = 0; j < 3; j++) a[i + j] = a16(Math.min(60000, c[j] + (g - c[j]) * (c[2] > c[0] ? .88 : .3))); } };
  const reflejo = k => env[k] ||= HL.loadAsync(`img/${k}.hdr`).then(h => { if (k[0] === 'd') blancos(h.image.data); h.mapping = THREE.EquirectangularReflectionMapping; const e = pm.fromEquirectangular(h); h.dispose(); return e.texture; });
  async function luz(no, z = 'fc') { const h = no ? 'noche' : 'dia', q = await trae(no); if (!cab) await base; est.noche = no;
    for (const c of conLuz) { if (c.mapa) { c.m.lightMap = q[c.mapa]; c.m.lightMapIntensity = cab.mapas[h][c.mapa] * Math.PI; c.m.needsUpdate = true; } else { c.g.attributes.color.array.set(q.l.subarray(c.d.c * 3, (c.d.c + c.d.v) * 3)); c.g.attributes.color.needsUpdate = true; c.m.color.copy(c.base).multiplyScalar(c.d.l[h]); } }
    somM.map = q.s; somM.needsUpdate = true; CU.a.value = q.d; cielos = q; brillan.forEach(m => m.color.copy(m.userData.c).multiplyScalar(m.userData.f * (no ? 1 : .16))); brillos.forEach(s => { s.material.opacity = s.userData.op * (no ? 1 : .12); });
    follaje.color.set(no ? '#0b0f06' : '#1b2a10'); tapaM.color.set(no ? '#6b5a45' : '#b9b3a6'); genteM.color.set(no ? '#6d6560' : '#a9a9ab'); lam.visible = no; lam.intensity = no ? 5.5 : 0; sol.visible = !no; sol.intensity = no ? 0 : 1.1; som.opacity = no ? .46 : .3; scene.environmentIntensity = no ? 1 : 1.2; platos.material.emissive.set(no ? '#000000' : '#4a4844'); expo(); est.listo = true; pintaMesas(); refleja(z); ver(); }
  function refleja(z) { const k = `${est.noche ? 'noche' : 'dia'}_${ZONAS[z].luz}`; if (hdrAct === k) return; hdrAct = k; reflejo(k).then(e => { if (hdrAct !== k) return; scene.environment = e; scene.environmentRotation.set(0, Math.PI / 2, 0); ver(); }, () => { hdrAct = ''; }); }
  const expo = () => { ren.toneMappingExposure = 2 ** (est.noche ? .85 + .75 * plan.value : .25 - .3 * plan.value); };
  const base = pideBin('local.bin').then(b => { monta(b); mesas(MESAS.map(m => ({ n: m.n, x: m.x, z: m.z, r: giroDe(m.n), i: 0, de: 1 })), 1); });

  /* ---------- cámara: gira alrededor de un punto; todo llega suave ---------- */
  const C = { x: 6.4, y: .4, z: 9.6, az: 30 * rad, el: 50 * rad, d: 50, fov: 28, p: 1, al: 0, la: 0 }, G = { ...C }; let vuelo = null, vx = 0, vy = 0, tocando = false; const suave = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, CL = Object.keys(C);
  let zona = { x: 6.4, z: 9.6, r: 3, el: [20 * rad, 88 * rad], d: [12, 62] };
  const choca = (x, y, z) => y < 3.7 && ((x < M.KX + .36 && z > M.K0 - .36 && z < M.K1 + .36) || x < .3 || z < .1 || (y < 2.75 && (x > M.W - .05 || z > M.D - .05)));
  function lleva(q, ms = 1500) { while (q.az - C.az > Math.PI) q.az -= 2 * Math.PI; while (q.az - C.az < -Math.PI) q.az += 2 * Math.PI; Object.assign(G, q); vx = vy = 0; if (!ms) { Object.assign(C, G); vuelo = null; ver(); return Promise.resolve(); } return new Promise(ok => { vuelo?.ok(); vuelo = { t0: performance.now(), ms, de: { ...C }, ok }; ver(); }); }
  const dir = V(0, 0, 0), ojo = V(0, 0, 0), mir = V(0, 0, 0);
  function ponCam() { const ce = Math.cos(C.el); dir.set(Math.sin(C.az) * ce, Math.sin(C.el), Math.cos(C.az) * ce); let d = C.d; if (C.p < .5) { const n = 40; for (let i = 6; i <= n; i++) { const k = C.d * i / n; if (choca(C.x + dir.x * k, C.y + dir.y * k, C.z + dir.z * k)) { d = C.d * (i - 1) / n; break; } } corto = corto * .75 + d / C.d * .25; if (Math.abs(corto - d / C.d) > .002) ver(); d = C.d * corto; } else corto = 1; ojo.set(C.x, C.y, C.z).addScaledVector(dir, d); cam.position.copy(ojo); cam.lookAt(mir.set(C.x, C.y, C.z)); cam.near = C.d > 14 ? 2 : .06; plan.value = lim(C.p, 0, 1); cielo.position.copy(ojo); { const l = (ojo.x - M.KX) * 1.2, f = lim((ojo.z - M.K1 - l) / 3 + .5, 0, 1), a = lim((M.K0 - ojo.z - l) / 3 + .5, 0, 1); CU.k.value = Math.max(f, a); if (cielos) CU.b.value = f >= a ? cielos.f : cielos.b; }
    const f = C.fov, arriba = ojo.y > 3.3; techo.visible = !arriba; vecinos.visible = !arriba; tapas.visible = arriba; cam.fov = f; const w = innerWidth, h = innerHeight; cam.aspect = w / h; cam.setViewOffset(w, h, C.la / 2, C.al / 2, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); expo(); }
  let corto = 1, talX = 0, talY = 0; function talla() { if (talX === innerWidth && talY === innerHeight) return; talX = innerWidth; talY = innerHeight; ren.setSize(talX, talY); ver(); }
  function gira(dx, dy) { vuelo = null; G.az -= dx; G.el = lim(G.el + dy, ...zona.el); vx = dx; vy = dy; ver(); }
  /* mover y acercar anclado a los dedos: lo que está debajo del dedo se queda debajo del dedo. (x0,y0) → (x1,y1) en pantalla; cambia() ajusta distancia, lente o giro */
  const porPx = () => 2 * Math.tan(G.fov * rad / 2) * G.d / innerHeight;
  function bajo2(x, y) { // punto que toca el dedo, visto desde donde va a quedar la cámara: el piso (plano) o el plano de la mesa (vista)
    const k = porPx(), a = (x - (innerWidth - G.la) / 2) * k, b = (y - (innerHeight - G.al) / 2) * k, s = Math.sin(G.az), c = Math.cos(G.az), se = Math.sin(G.el), ce = Math.cos(G.el);
    const q = [a * c + b * s * se, -b * ce, -a * s + b * c * se]; if (G.p < .5) return q;
    const ex = s * ce * G.d, ey = se * G.d, ez = c * ce * G.d, t = ey / Math.max(.12 * G.d, ey - q[1]); return [ex + (q[0] - ex) * t, 0, ez + (q[2] - ez) * t]; }
  function ancla(x0, y0, x1, y1, cambia, ya) {
    vuelo = null; vx = vy = 0; const a = bajo2(x0, y0); cambia?.(G); const b = bajo2(x1, y1); let x = G.x + a[0] - b[0], y = G.y + a[1] - b[1], z = G.z + a[2] - b[2];
    // al alejarse del todo el lugar vuelve solo al centro; así nunca queda perdido
    const R = zona.r * (zona.base ? lim(1.15 - G.d / zona.base, .04, .9) : 1), q = Math.hypot(x - zona.x, z - zona.z); if (q > R) { x = zona.x + (x - zona.x) * R / q; z = zona.z + (z - zona.z) * R / q; }
    G.x = x; G.z = z; if (G.p < .5) G.y = lim(y, .35, 2.1); if (ya) Object.assign(C, { x: G.x, y: G.y, z: G.z, d: G.d, fov: G.fov, az: G.az, el: G.el }); ver(); }
  const frena = () => { vuelo?.ok(); vuelo = null; vx = vy = 0; Object.assign(G, { x: C.x, y: C.y, z: C.z, d: C.d, fov: C.fov, az: C.az, el: C.el, p: Math.round(C.p) }); };

  /* ---------- cuadro a cuadro: solo dibuja si algo cambió ---------- */
  let ult = 0, media = 12, quietoT = 0; 
  function cuadro(t, quieto) {
    const dt = Math.min(60, t - ult || 16); ult = t; if (!est.listo) return; let mov = false; talla();
    if (vuelo) { const k = quieto ? 1 : Math.min(1, (performance.now() - vuelo.t0) / vuelo.ms), e = suave(k), a = vuelo.de; for (const q of CL) C[q] = q === 'd' || q === 'fov' ? Math.exp(Math.log(a[q]) + (Math.log(G[q]) - Math.log(a[q])) * e) : a[q] + (G[q] - a[q]) * e; mov = true; if (k >= 1) { const o = vuelo.ok; vuelo = null; o(); } }
    else { if (!tocando && Math.abs(vx) + Math.abs(vy) > 2e-4) { const k = Math.exp(-dt / 220); G.az -= vx * dt / 16; G.el = lim(G.el + vy * dt / 16, ...zona.el); vx *= k; vy *= k; mov = true; } const k = quieto ? 1 : 1 - Math.exp(-dt / 55); for (const q of CL) { const f = G[q] - C[q]; if (Math.abs(f) > 1e-4) { C[q] += f * k; mov = true; } else C[q] = G[q]; } }
    if (animM) { const k = quieto ? 1 : Math.min(1, (performance.now() - animM.t0) / 520), e = suave(k); actual.forEach((q, i) => { for (const p of ['x', 'z', 'r']) q[p] = animM.de[i][p] + (animM.a[i][p] - animM.de[i][p]) * e; }); if (k >= 1) animM = null; pintaMesas(); }
    if (genteT && genteM.opacity < 1) { genteM.opacity = quieto ? 1 : Math.min(1, (performance.now() - genteT) / 500); genteM.transparent = genteM.opacity < 1; genteM.needsUpdate = !genteM.transparent; ver(); }
    const a = [dec, ...otros].reduce((s, d) => { const x = d.anima(t, quieto); return s === true || x === true ? true : s || x; }, false); if (a === true) { ren.shadowMap.needsUpdate = true; ver(); } else if (a && C.p < .5 && (t / 40 | 0) !== ((t - dt) / 40 | 0)) sucio = Math.max(sucio, 1);
    if (mov) ver();
    // si el celular no alcanza, baja un poco la resolución mientras se mueve y la recupera al quedar quieto
    if (mov) { media = media * .9 + dt * .1; quietoT = t; if (media > 27 && dpr > 1.1) { dpr = Math.max(1, dpr * .82); ren.setPixelRatio(dpr); media = 16; } } else if (dpr < DPR && t - quietoT > 260) { const v = dpr; dpr = DPR; ren.setPixelRatio(dpr); media = v < DPR ? 20 : 12; bajo = v; ver(); }
    if (mov && bajo && dpr === DPR) { dpr = bajo; bajo = 0; ren.setPixelRatio(dpr); }
    if (sucio > 0) { sucio--; ponCam(); ren.render(scene, cam); avisa(); }
  }
  let bajo = 0;
  const rayo = new THREE.Raycaster(), p2 = new THREE.Vector2(), apunta = (x, y) => { rayo.setFromCamera(p2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return rayo; };
  const pv = V(0, 0, 0), pantalla = p => { pv.copy(p).project(cam); return { x: (pv.x + 1) / 2 * innerWidth, y: (1 - pv.y) / 2 * innerHeight, ok: pv.z < 1 }; };
  return { mesaEn: k => actual[k], ren, scene, cam, dec, C, G, est, base, luz, trae, refleja, mesas, talla, lleva, gira, ancla, frena, cuadro, ver, apunta, pantalla, get volando() { return !!vuelo; }, set tocando(v) { tocando = v; if (v) { vx = vy = 0; } }, set zona(z) { zona = z; }, get zona() { return zona; },
    // montajes de las otras reservas: [{ piezas, marco, mesas, paleta, texto }]
    ajenos(l) { while (otros.length < l.length) otros.push(crearDecor(scene)); otros.forEach((d, i) => d.pinta(l[i] || { piezas: [], marco: { x: 0, z: 0, r: 0 }, mesas: [], paleta: 'rosa', texto: '' })); ver(); },
    fondo(c) { fondo.value.set(c).convertLinearToSRGB(); ver(); },
    decora(e) { dec.pinta(e); neon.intensity = 0; const l = dec.neon(); if (l) { neon.position.copy(l); neon.intensity = est.noche ? 1.5 : .35; } const o = e.marco, s = Math.sin(o.r), c = Math.cos(o.r), en = (x, y, z) => V(o.x + x * c + z * s, y, o.z - x * s + z * c); lam.position.copy(en(0, 2.62, 0)); lam.target.position.copy(en(0, 0, 0)); sol.position.set(o.x + 2.6, 5.2, o.z + 2.6); sol.target.position.set(o.x, .3, o.z); pisoS.position.set(o.x, .016, o.z); ren.shadowMap.needsUpdate = true; ver(); },
    elegido(p, radio) { aro.visible = !!p; if (p) { aro.position.copy(p); aro.scale.setScalar(radio); } ver(); },
    marco(q) { marcoG.visible = !!q; if (q) { const [a, b] = q.h, w = .035, s = new THREE.Shape([[-a, -b], [a, -b], [a, b], [-a, b]].map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path([[-a + w, -b + w], [-a + w, b - w], [a - w, b - w], [a - w, -b + w]].map(p => new THREE.Vector2(...p)))); marcoG.geometry.dispose(); marcoG.geometry = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); marcoG.position.set(q.x, .02, q.z); marcoG.rotation.y = q.r; marcoG.material.color.set(q.mal ? '#f08a6e' : '#ffd995'); } ver(); } };
}
