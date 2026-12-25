// Maqueta 3D del local, según el plano a mano y las fotos de la fachada.
// Medidas ESTIMADAS a partir de las proporciones del dibujo (en metros). Se cambian aquí.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const M = {
  W: 14.2, D: 11.4,        // esquina completa
  KX: 8.4, KZ: 6.5,        // cocina
  alto: 3.5, alero: 2.75,  // techo junto a la cocina y en el borde
};
// ala: 'd' = lado derecho, 'f' = frente
export const MESAS = [
  { n: 1, ala: 'd', x: 10.6, z: 1.65 },
  { n: 2, ala: 'd', x: 10.6, z: 3.95 },
  { n: 3, ala: 'd', x: 10.6, z: 6.2 },
  { n: 4, ala: 'f', x: 3.15, z: 8.9 },
  { n: 5, ala: 'f', x: 6.6, z: 8.9 },
];
// marco local de cada ala: +z sale de la pared de la cocina hacia la calle, x corre a lo largo
export const ALAS = {
  d: { rot: Math.PI / 2, pared: a => new THREE.Vector3(M.KX, 0, a), a: m => m.z },
  f: { rot: 0, pared: a => new THREE.Vector3(a, 0, M.KZ), a: m => m.x },
};

export function rng(seed) { let s = seed; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; }
export const junta = (...g) => mergeGeometries(g.map(x => { const n = x.index ? x.toNonIndexed() : x; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));
export const caja = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

export function lienzo(w, h, pinta, { rep, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.anisotropy = 8; return t;
}
export const texBrillo = lienzo(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });

function ruido(c, w, h, n, a, r) { for (let i = 0; i < n; i++) { const v = r() > .5 ? 255 : 0; c.fillStyle = `rgba(${v},${v},${v},${r(0, a)})`; const s = r(1, 4); c.fillRect(r(0, w), r(0, h), s, s); } }

export function crearLocal(scene) {
  const r = rng(77), fijo = new THREE.Group(), techo = new THREE.Group(); // techo: lo que se levanta en la vista de arriba
  scene.add(fijo, techo);
  const add = (geo, mat, { g = fijo, cast = true, rec = true } = {}) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = rec; g.add(m); return m; };

  /* ---------- materiales ---------- */
  const bRep = lienzo(512, 512, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); ruido(c, w, h, 16000, .22, r); }, { rep: [2, 2], srgb: false });
  const std = o => new THREE.MeshStandardMaterial(o);
  const mat = {
    repello: std({ name: 'repello', color: '#efe6d8', roughness: .95, bumpMap: bRep, bumpScale: 2.2 }),
    fachada: std({ name: 'fachada', color: '#dcdcda', roughness: .95, bumpMap: bRep, bumpScale: 2.6 }),
    vecino: std({ name: 'vecino', color: '#8b8985', roughness: 1, bumpMap: bRep, bumpScale: 2 }),
    blanco: std({ name: 'blanco', color: '#f1efe9', roughness: .5, metalness: .1 }),
    negro: std({ name: 'negro', color: '#17140f', roughness: .55 }),
    oxido: std({ name: 'oxido', color: '#7a3b28', roughness: .7 }),
    matera: std({ name: 'matera', color: '#7d2c20', roughness: .8 }),
    acero: std({ name: 'acero', color: '#b9bdc0', roughness: .32, metalness: .85 }),
    vidrio: std({ name: 'vidrio', color: '#dfeef0', roughness: .05, metalness: .1, transparent: true, opacity: .13, depthWrite: false }),
  };
  // tableta roja vino con franjas de granito (como en el video)
  mat.piso = std({ name: 'piso', roughness: .5, map: lienzo(1536, 1536, (c, w, h) => {
    const f = 150, n = 4, s = (w - f) / n; c.fillStyle = '#3d1f1c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = f + i * s, y = f + j * s; c.fillStyle = `hsl(${r(4, 10)},${r(33, 42)}%,${r(25, 32)}%)`; c.fillRect(x + 3, y + 3, s - 6, s - 6);
      for (let k = 0; k < 34; k++) { c.fillStyle = `hsla(8,30%,${r(18, 46)}%,.09)`; c.beginPath(); c.ellipse(x + r(40, s - 40), y + r(40, s - 40), r(8, 70), r(5, 36), r(0, 3), 0, 7); c.fill(); } }
    c.fillStyle = '#8d8b86'; c.fillRect(0, 0, w, f); c.fillRect(0, 0, f, h);
    for (let k = 0; k < 9000; k++) { const v = r() > .5, x = v ? r(0, f) : r(0, w), y = v ? r(0, h) : r(0, f); c.fillStyle = ['#2f2e2d', '#d8d5cd', '#6b6863', '#a8a39a'][Math.floor(r(0, 4))]; c.beginPath(); c.arc(x, y, r(2, 6), 0, 7); c.fill(); }
  }, { rep: [1 / 2.35, 1 / 2.35] }) });
  const texMadera = lienzo(512, 1024, (c, w, h) => {
    c.fillStyle = '#d9b98a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = r(0, w), a = r(2, 9); c.strokeStyle = `hsla(${r(28, 36)},${r(30, 48)}%,${r(48, 76)}%,${r(.12, .4)})`; c.lineWidth = r(.6, 3.4); c.beginPath(); for (let y = 0; y <= h; y += 32) c.lineTo(x + Math.sin(y / h * 3 + i) * a, y); c.stroke(); }
  });
  mat.madera = std({ name: 'madera', map: texMadera, roughness: .5 });

  /* ---------- suelo, andén y calle ---------- */
  const plano = (w, d, x, z, y, m) => { const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, z), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); return add(g, m, { cast: false }); };
  const asfalto = std({ name: 'asfalto', color: '#3a3b3d', roughness: 1, bumpMap: bRep, bumpScale: 1 });
  plano(90, 90, 8, 6, -.16, asfalto);
  const anden = std({ name: 'anden', roughness: .9, map: lienzo(512, 512, (c, w, h) => { c.fillStyle = '#8f8b84'; c.fillRect(0, 0, w, h); ruido(c, w, h, 7000, .13, r); c.strokeStyle = 'rgba(50,46,42,.55)'; c.lineWidth = 4; c.strokeRect(0, 0, w, h); }, { rep: [1 / 1.5, 1 / 1.5] }) });
  add(caja(19.2 + 8, .14, 16.4 + 6, 8.4 - 4 + .9, -.09, 8.2 - 3 - .1), anden, { cast: false });
  { const g = fijo.children.at(-1).geometry, p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i)); }
  plano(M.W + .1, M.D + .1, M.W / 2, M.D / 2, .005, mat.piso);

  /* ---------- locales vecinos (lo rayado del plano) ---------- */
  add(caja(4.5, 3.9, M.D + 6, -2.27, 1.95, M.D / 2 - 3), mat.vecino);
  add(caja(M.KX, 3.9, 5.9, M.KX / 2, 1.95, -3), mat.vecino);

  /* ---------- cocina ---------- */
  const { KX, KZ } = M, AL = 3.6;
  const pisoC = std({ name: 'pisoCocina', color: '#3b3734', roughness: .45 }); plano(KX, KZ, KX / 2, KZ / 2, .012, pisoC);
  add(caja(KX, AL, .12, KX / 2, AL / 2, .06), mat.repello); add(caja(.12, AL, KZ, .06, AL / 2, KZ / 2), mat.repello);
  // muros hacia las mesas: zócalo + viga + tramos cerrados, con ventanales
  const mur = [], T = .16;
  const zd = [0, 1.0, 3.55, 6.1], xf = [0, .8, 3.2, 5.6, 8.0];
  mur.push(caja(T, .5, KZ, KX, .25, KZ / 2), caja(T, .95, KZ, KX, 3.12, KZ / 2), caja(KX, .5, T, KX / 2, .25, KZ), caja(KX, .95, T, KX / 2, 3.12, KZ));
  mur.push(caja(T, 2.14, 1, KX, 1.572, .5), caja(.8, 2.14, T, .4, 1.572, KZ));
  add(junta(...mur), mat.repello);
  const mar = []; zd.slice(1).forEach(z => mar.push(caja(.09, 2.2, .07, KX, 1.58, z))); xf.slice(1).forEach(x => mar.push(caja(.07, 2.2, .09, x, 1.58, KZ)));
  mar.push(caja(.09, .06, 5.1, KX, .52, 3.55), caja(7.2, .06, .09, 4.4, .52, KZ)); add(junta(...mar), mat.negro);
  add(junta(caja(.02, 2.1, 5.1, KX, 1.6, 3.55), caja(7.2, 2.1, .02, 4.4, 1.6, KZ)), mat.vidrio, { cast: false, rec: false }).renderOrder = 2;
  // columna negra texturizada de la esquina
  const col = [caja(.5, AL, .5, KX, AL / 2, KZ)]; for (let y = 0; y < 26; y++) for (let k = 0; k < 4; k++) { const o = -.19 + k * .126, s = r(.02, .06), yy = .07 + y * .138; col.push(caja(s, .12, .115, KX + .25 + s / 2, yy, KZ + o), caja(.115, .12, s, KX + o, yy, KZ + .25 + s / 2)); }
  add(junta(...col), std({ name: 'columna', color: '#231c16', roughness: .65 }));
  // equipamiento
  const barra = junta(caja(5.6, 1.02, .55, 4.6, .51, 5.3), caja(.55, 1.02, 3.2, 7.1, .51, 3.4));
  add(barra, std({ name: 'barra', color: '#262a35', roughness: .6 }));
  add(junta(caja(5.8, .06, .7, 4.6, 1.05, 5.3), caja(.7, .06, 3.3, 7.1, 1.05, 3.4)), mat.blanco);
  // repisas de fondo iluminadas en dorado
  add(junta(caja(3.4, 1.9, .03, 6.4, 1.75, .14), caja(2.6, 1.9, .03, 2.8, 1.75, .14)), std({ name: 'repisaLuz', color: '#e8c877', roughness: .8, emissive: '#ffb231', emissiveIntensity: .35 }));
  // lámparas cónicas blancas de la barra
  const cono = []; [[2.8, 5.3], [4.6, 5.3], [6.3, 5.3], [7.1, 3.6]].forEach(([x, z]) => cono.push(new THREE.CylinderGeometry(.05, .24, .24, 24, 1, true).translate(x, 2.25, z))); add(junta(...cono), std({ name: 'cono', color: '#f3efe6', roughness: .5, side: THREE.DoubleSide, emissive: '#ffcf87', emissiveIntensity: .35 }), { g: techo, cast: false });
  add(junta(caja(3.4, .9, .7, 2.6, .45, .55), caja(.9, 2, .8, .65, 1, 1.9), caja(2.4, .5, .75, 2.6, 2.25, .5), caja(1.8, .9, .8, 3.4, .45, 2.9)), mat.acero);
  const est = [], cosas = []; for (let k = 0; k < 4; k++) { est.push(caja(3, .04, .3, 6.4, 1.1 + k * .42, .3)); for (let i = 0; i < 13; i++) { const h = r(.12, .28); cosas.push(new THREE.CylinderGeometry(.035, .045, h, 8).translate(5.05 + i * .225, 1.12 + k * .42 + h / 2, .3)); } }
  add(junta(...est), mat.madera); add(junta(...cosas), std({ name: 'frascos', color: '#7d8f5b', roughness: .3 }));
  // detrás de la barra: panel con repisas doradas y botellas, como se ve por el ventanal
  add(caja(5.4, 2.9, .1, 4.3, 1.45, 3.75), mat.repello, { cast: false });
  [2.55, 6.0].forEach(x => { add(caja(1.6, 1.75, .02, x, 1.85, 3.82), std({ name: 'repisaLuz', color: '#efcf80', roughness: .8, emissive: '#ffb231', emissiveIntensity: .55 }), { cast: false }); add(junta(...[1.02, 1.55, 2.08, 2.72].map(y => caja(1.66, .045, .26, x, y, 3.92)), caja(.045, 1.75, .26, x - .82, 1.87, 3.92), caja(.045, 1.75, .26, x + .82, 1.87, 3.92)), mat.negro, { cast: false }); });
  const bot = []; [2.55, 6.0].forEach(x => [1.045, 1.575, 2.105].forEach(y => { for (let i = 0; i < 9; i++) if (r() > .22) { const h = r(.17, .27), rd = r(.026, .036); bot.push(new THREE.LatheGeometry([[0, 0], [rd, 0], [rd, h * .62], [rd * .4, h * .78], [rd * .4, h], [0, h]].map(p => new THREE.Vector2(...p)), 10).translate(x - .68 + i * .17, y, 3.94)); } }));
  const nb = bot.length; [['#3e5a2c', 0], ['#7a2a1c', 1], ['#e6d9b8', 2]].forEach(([c, k]) => add(junta(...bot.filter((_, i) => i % 3 === k)), std({ name: 'botella' + k, color: c, roughness: .18 }), { cast: false }));
  add(caja(1.5, 1.9, .04, 4.28, 1.75, 3.83), mat.negro, { cast: false });
  add(new THREE.TorusGeometry(.5, .018, 8, 40, Math.PI).translate(4.28, 1.72, 3.86), new THREE.MeshBasicMaterial({ name: 'ledArco', color: '#ffd68f' }), { cast: false, rec: false });
  const l180 = lienzo(512, 256, (c, w, h) => { c.fillStyle = '#ffe0a3'; c.textAlign = 'center'; c.font = '700 170px Georgia, serif'; c.fillText('180°', w / 2 + 14, 190); }); add(new THREE.PlaneGeometry(.8, .4).translate(4.28, 1.83, 3.86), new THREE.MeshBasicMaterial({ name: 'cartel180', map: l180, transparent: true }), { cast: false, rec: false });
  const led = new THREE.MeshBasicMaterial({ name: 'led', color: '#ffd08a' });
  add(junta(caja(3, .02, .02, 6.4, 1.5, .16), caja(3, .02, .02, 6.4, 1.92, .16), caja(3, .02, .02, 6.4, 2.34, .16), caja(.02, .03, 5.1, KX - .1, 2.63, 3.55), caja(7.2, .03, .02, 4.4, 2.63, KZ - .1)), led, { cast: false, rec: false });
  add(caja(KX + .1, .12, KZ + .1, KX / 2, AL + .06, KZ / 2), mat.fachada, { g: techo, cast: false });

  /* ---------- techo de lámina de las dos alas ---------- */
  const lam = lienzo(256, 32, (c, w, h) => { for (let x = 0; x < w; x++) { const v = 205 + 40 * Math.sin(x / w * Math.PI * 2 * 4); c.fillStyle = `rgb(${v},${v - 3},${v - 10})`; c.fillRect(x, 0, 1, h); } }, { rep: [1, 1] });
  const lamina = std({ name: 'lamina', map: lam, roughness: .6, metalness: .25, side: THREE.DoubleSide });
  const hTecho = (d, ancho) => M.alto - (M.alto - M.alero) * d / ancho;
  const poli = (pts, uv) => { const p = [], u = []; for (let i = 1; i < pts.length - 1; i++) [pts[0], pts[i], pts[i + 1]].forEach(q => { p.push(...q); u.push(...uv(q)); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g; };
  const X1 = 14.4, Z1 = 11.6, aD = X1 - KX, aF = Z1 - KZ, corte = 23.67;
  const td = (corte - KX - KZ) / (aD + aF), e = [KX + aD * td, M.alto - (M.alto - M.alero) * td, KZ + aF * td];
  add(poli([[KX, M.alto, 0], [X1, M.alero, 0], [X1, M.alero, corte - X1], e, [KX, M.alto, KZ]], q => [q[2] * 1.1, q[0]]), lamina, { g: techo, cast: false });
  add(poli([[0, M.alto, KZ], [KX, M.alto, KZ], e, [corte - Z1, M.alero, Z1], [0, M.alero, Z1]], q => [q[0] * 1.1, q[2]]), lamina, { g: techo, cast: false });
  const corr = [], vig = [], foc = [];
  [1.4, 2.9, 4.4, 5.8].forEach(d => {
    const lz = KZ + aF * d / aD, x = KX + d, y = hTecho(d, aD) - .07, L = Math.min(lz, corte - x); corr.push(caja(.07, .1, L, x, y, L / 2)); for (let z = .9; z < L - .4; z += 2.2) foc.push([x, y - .06, z]);
    const d2 = d * aF / aD, z = KZ + d2, L2 = Math.min(KX + aD * d2 / aF, corte - z), y2 = hTecho(d2, aF) - .07; corr.push(caja(L2, .1, .07, L2 / 2, y2, z)); for (let xx = .9; xx < L2 - .4; xx += 2.2) foc.push([xx, y2 - .06, z]);
  });
  add(junta(...corr), mat.oxido, { g: techo, cast: false });
  const angD = Math.atan2(M.alto - M.alero, aD), angF = Math.atan2(M.alto - M.alero, aF);
  [.1, 2.8, 5.1, 8.3].forEach(z => vig.push(new THREE.BoxGeometry(aD, .09, .07).rotateZ(-angD).translate(KX + aD / 2, (M.alto + M.alero) / 2 - .16, z)));
  [.12, 4.9, 8.3].forEach(x => vig.push(new THREE.BoxGeometry(.07, .09, aF).rotateX(angF).translate(x, (M.alto + M.alero) / 2 - .16, KZ + aF / 2)));
  add(junta(...vig), mat.blanco, { g: techo, cast: false });
  const post = []; [.1, 2.8, 5.1, 8.3].forEach(z => post.push(caja(.1, M.alero, .1, 14.15, M.alero / 2, z))); [.12, 4.9, 8.3].forEach(x => post.push(caja(.1, M.alero, .1, x, M.alero / 2, 11.35)));
  add(junta(...post), mat.blanco);
  const focM = new THREE.MeshBasicMaterial({ name: 'foco', color: '#fff4df' }); add(junta(...foc.map(f => new THREE.CylinderGeometry(.045, .045, .02, 12).translate(...f))), focM, { g: techo, cast: false, rec: false });

  /* ---------- pórtico de entrada, en diagonal en la esquina ---------- */
  const por = new THREE.Group(), porA = new THREE.Group(); [por, porA].forEach(g => { g.position.set(12.6, 0, 9.8); g.rotation.y = Math.PI / 4; }); fijo.add(por); techo.add(porA);
  const zP = 1.1, bajo = 2.95;
  add(junta(caja(.78, bajo, .7, -2.15, bajo / 2, zP - .1), caja(.78, bajo, .7, 2.15, bajo / 2, zP - .1)), mat.repello, { g: por });
  const fr = new THREE.Shape(); fr.moveTo(-2.95, bajo); fr.lineTo(2.95, bajo); fr.lineTo(2.95, 5.25); fr.lineTo(0, 5.65); fr.lineTo(-2.95, 5.25);
  const frG = new THREE.ExtrudeGeometry(fr, { depth: .34, bevelEnabled: false }).translate(0, 0, zP + .02);
  add(frG, mat.fachada, { g: porA, cast: false });
  const rem = b => new THREE.BoxGeometry(2.99, .07, .46).rotateZ(b * -.1347).translate(b * 1.48, 5.48, zP + .19); add(junta(rem(1), rem(-1)), mat.blanco, { g: porA, cast: false });
  add(caja(5.9, .16, 2.4, 0, bajo + .08, zP - 1.15), mat.repello, { g: porA, cast: false });
  add(junta(caja(.2, 2.25, 2.4, -2.85, 4.1, zP - 1.15), caja(.2, 2.25, 2.4, 2.85, 4.1, zP - 1.15)), mat.fachada, { g: porA, cast: false });
  // rampa de acceso azul grisosa con bordes amarillos
  add(caja(2.0, .02, 4.2, 0, .012, zP + 2.5), std({ name: 'rampa', color: '#66787d', roughness: .95, bumpMap: bRep, bumpScale: 1.5 }), { g: por, cast: false });
  add(junta(caja(.12, .024, 4.2, -1.04, .014, zP + 2.5), caja(.12, .024, 4.2, 1.04, .014, zP + 2.5)), std({ name: 'amarillo', color: '#d9a62e', roughness: .9 }), { g: por, cast: false });
  // espejo en arco con marco dorado, junto a la columna negra
  const arco = (a, h) => { const f = new THREE.Shape(); f.moveTo(-a, 0); f.lineTo(a, 0); f.lineTo(a, h - a); f.absarc(0, h - a, a, 0, Math.PI); f.lineTo(-a, 0); return f; };
  const marco = arco(.42, 1.95); marco.holes.push(arco(.385, 1.915)); const pos = g => g.rotateX(-.05).translate(-1.15, .03, -3.6);
  add(pos(new THREE.ExtrudeGeometry(marco, { depth: .05, bevelEnabled: false, curveSegments: 28 })), std({ name: 'dorado', color: '#d8ac4c', metalness: .9, roughness: .25 }), { g: por });
  add(pos(new THREE.ShapeGeometry(arco(.39, 1.92), 28).translate(0, 0, .02)), std({ name: 'espejo', color: '#cfd8da', metalness: .75, roughness: .1, envMapIntensity: 3, emissive: '#5a4a34', emissiveIntensity: .5 }), { g: por });
  add(caja(3.1, .17, 1.15, 0, bajo - .16, zP + .35), mat.negro, { g: porA, cast: false });
  add(junta(caja(3.0, .03, .03, 0, bajo - .05, zP + .9), caja(.03, .03, 1, 1.5, bajo - .05, zP + .4), caja(.03, .03, 1, -1.5, bajo - .05, zP + .4)), new THREE.MeshBasicMaterial({ name: 'ledPortico', color: '#ffb431' }), { g: porA, cast: false, rec: false });
  // letrero 180° con halo
  const letrero = halo => lienzo(2048, 860, (c, w, h) => {
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineCap = 'butt';
    const pinta = () => {
      c.lineWidth = 34; c.beginPath(); c.arc(w / 2, 1010, 940, Math.PI * 1.155, Math.PI * 1.492); c.stroke(); c.beginPath(); c.arc(w / 2, 1010, 940, Math.PI * 1.508, Math.PI * 1.845); c.stroke();
      c.font = '700 520px "Bodoni Moda", Georgia, serif'; c.fillText('180', w / 2 - 20, 610); c.lineWidth = 20; c.beginPath(); c.arc(w / 2 + 500, 270, 44, 0, 7); c.stroke();
      c.font = '700 134px "Arial Black", Jost, Arial, sans-serif'; c.fillText('CAFÉ · COCINA · MOMENTOS', w / 2, 800, 1860);
    };
    if (halo) { c.shadowColor = '#fff'; c.fillStyle = c.strokeStyle = '#fff'; c.shadowBlur = 60; pinta(); c.shadowBlur = 26; pinta(); pinta(); } else { const g = c.createLinearGradient(0, 80, w, 780); [['#8a6420', 0], ['#f0cf74', .18], ['#c4952f', .34], ['#ffe9a8', .5], ['#b98a2b', .66], ['#f2d27a', .82], ['#8f6922', 1]].forEach(([k, o]) => g.addColorStop(o, k)); c.save(); c.translate(7, 9); c.fillStyle = c.strokeStyle = '#1c160d'; pinta(); c.restore(); c.fillStyle = c.strokeStyle = g; pinta(); }
  });
  const lG = new THREE.PlaneGeometry(4.9, 2.058).translate(0, 4.12, zP + .37);
  const haloM = new THREE.MeshBasicMaterial({ name: 'halo', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), letM = new THREE.MeshBasicMaterial({ name: 'letras', transparent: true, depthWrite: false });
  const p1 = add(lG, haloM, { g: porA, cast: false, rec: false }), p2 = add(lG.clone().translate(0, 0, .03), letM, { g: porA, cast: false, rec: false }); p1.renderOrder = 1; p2.renderOrder = 2;
  // frases con halo sobre los ventanales
  const frase = (lineas, luz) => lienzo(1600, 420, (c, w, h) => { c.textAlign = 'center'; c.lineJoin = 'round';
    const pinta = (f) => lineas.forEach(([t, x, y, s, fo]) => { c.font = `${s}px ${fo || 'Yesteryear'}, cursive`; f(t, x, y); });
    if (luz) { c.shadowColor = c.strokeStyle = '#ffb52e'; c.shadowBlur = 50; c.lineWidth = 40; for (let k = 0; k < 2; k++) pinta((t, x, y) => c.strokeText(t, x, y)); }
    else { c.strokeStyle = '#120f0c'; c.lineWidth = 26; pinta((t, x, y) => c.strokeText(t, x, y)); c.fillStyle = '#d9ab58'; pinta((t, x, y) => c.fillText(t, x, y)); } });
  const FR = [[['Un Giro', 370, 180, 150], ['de', 560, 300, 120], ['180°', 835, 285, 236, '"Bodoni Moda"'], ['Cambiará', 1330, 190, 128], ['tu Historia', 1335, 320, 118]], [['Un Pequeño', 340, 170, 122], ['Cambio', 380, 300, 122], ['Hoy', 740, 285, 240], ['Puede definir un', 1180, 165, 112], ['Gran Futuro', 1190, 300, 130]]];
  const fM = [0, 1].map(() => [true, false].map(() => new THREE.MeshBasicMaterial({ name: 'frase', transparent: true, depthWrite: false })));
  [0, 1].forEach(k => fM[k].forEach((m, q) => { const g = new THREE.PlaneGeometry(3.4, .8925).translate(0, 0, .09 + q * .02); if (k === 0) g.rotateY(Math.PI / 2).translate(KX, 3.02, 2.2); else g.translate(4.9, 3.02, KZ); add(g, m, { cast: false, rec: false }).renderOrder = 1 + q; }));
  const ponLetrero = () => { fM.forEach((par, k) => par.forEach((m, q) => { m.map = frase(FR[k], !q); m.needsUpdate = true; })); haloM.map = letrero(true); letM.map = letrero(false); haloM.needsUpdate = letM.needsUpdate = true; };
  // apliques arriba/abajo de las columnas
  const abanico = lienzo(256, 512, (c, w, h) => { [1, -1].forEach(d => { c.save(); c.translate(w / 2, h / 2); c.scale(1, d); const g = c.createLinearGradient(0, 0, 0, h / 2); g.addColorStop(0, 'rgba(255,200,90,.95)'); g.addColorStop(.35, 'rgba(255,170,60,.5)'); g.addColorStop(1, 'rgba(255,150,40,0)'); c.fillStyle = g; for (let k = -3; k <= 3; k++) { c.globalAlpha = .32; c.beginPath(); c.moveTo(-6 + k * 6, 14); c.quadraticCurveTo(k * 20 - 20, h * .2, k * 34 - 34, h / 2); c.lineTo(k * 34 + 34, h / 2); c.quadraticCurveTo(k * 20 + 20, h * .2, 6 + k * 6, 14); c.fill(); } c.restore(); }); });
  const abM = new THREE.MeshBasicMaterial({ name: 'abanico', map: abanico, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  [-2.15, 2.15].forEach(x => { add(new THREE.PlaneGeometry(.76, 1.9).translate(x, 1.75, zP + .256), abM, { g: por, cast: false, rec: false }); add(caja(.3, .11, .1, x, 1.75, zP + .3), mat.negro, { g: por }); });

  /* ---------- mesas, sillas y puestos ---------- */
  const mm = MESAS.map(m => new THREE.Matrix4().makeRotationY(ALAS[m.ala].rot).setPosition(m.x, 0, m.z));
  const inst = (geo, mat, mats, o) => { const i = new THREE.InstancedMesh(geo, mat, mats.length); mats.forEach((q, k) => i.setMatrixAt(k, q)); i.castShadow = i.receiveShadow = true; Object.assign(i, o); fijo.add(i); return i; };
  const local = (x, y, z, ry = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));
  inst(new RoundedBoxGeometry(.86, .045, 1.46, 3, .018).translate(0, .74, 0), mat.madera, mm);
  inst(junta(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => caja(.05, .72, .05, a * .36, .36, b * .64)), ...[.64, -.64].flatMap(z => [caja(.77, .05, .05, 0, .69, z), caja(.77, .05, .05, 0, .025, z)])), mat.negro, mm);
  const tubo = (pts, rad) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 26, rad, 7);
  const pat = (x, z) => new THREE.CylinderGeometry(.02, .014, .46, 8).rotateX(z * .1).rotateZ(-x * .1).translate(x * .205, .225, z * .205);
  const sill = [new RoundedBoxGeometry(.45, .035, .44, 3, .016).translate(0, .455, 0), pat(-1, -1), pat(1, -1), pat(-1, 1), pat(1, 1),
    tubo([[-.205, .45, -.17], [-.225, .64, -.235], [-.19, .8, -.265], [0, .86, -.29], [.19, .8, -.265], [.225, .64, -.235], [.205, .45, -.17]], .017)];
  for (let k = -3; k <= 3; k++) { const x = k * .052, h = .385 - Math.abs(k) * .012; sill.push(new THREE.BoxGeometry(.027, h, .014).translate(0, h / 2, 0).rotateX(-.24).translate(x, .46, -.185)); }
  const sillas = []; mm.forEach(q => [[-1, -.33], [-1, .33], [1, -.33], [1, .33]].forEach(([l, z]) => sillas.push(q.clone().multiply(local(l * .66, 0, z, -l * Math.PI / 2 + r(-.07, .07))))));
  const sM = inst(junta(...sill), std({ name: 'silla', color: '#ffffff', roughness: .55 }), sillas); sillas.forEach((_, i) => sM.setColorAt(i, new THREE.Color((i * 7 + (i >> 2)) % 4 < 2 ? '#565d66' : '#e6dcc2')));
  const plato = new THREE.LatheGeometry([[0, 0], [.075, 0], [.085, .006], [.125, .02], [.128, .023], [.12, .021], [.08, .01], [0, .009]].map(p => new THREE.Vector2(...p)), 32);
  const puestos = []; mm.forEach(q => [[-1, -.33], [-1, .33], [1, -.33], [1, .33]].forEach(([l, z]) => puestos.push(q.clone().multiply(local(l * .27, .765, z)))));
  const platos = inst(plato.translate(0, .013, 0), std({ name: 'plato', color: '#f7f4ee', roughness: .25 }), puestos);

  // lámparas tejidas sobre cada mesa
  const tej = lienzo(256, 128, (c, w, h) => { c.fillStyle = '#7d5526'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { c.fillStyle = `hsl(35,${r(48, 62)}%,${r(52, 70)}%)`; c.fillRect(x + (y / 8 % 2) * 8, y + 1, 13, 6); } }, { rep: [2, 1] });
  const lampG = new THREE.LatheGeometry([[.05, .32], [.12, .29], [.19, .2], [.225, .08], [.22, 0]].map(p => new THREE.Vector2(...p)), 28);
  const lampM = std({ name: 'lampara', map: tej, roughness: .9, side: THREE.DoubleSide, emissive: '#ffb050', emissiveMap: tej, emissiveIntensity: .7 });
  const fo = new THREE.MeshBasicMaterial({ name: 'bombillo', color: '#ffe2ae' }), brillos = [];
  const spr = (x, y, z, s, color, g, op = .6) => { const k = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrillo, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); k.position.set(x, y, z); k.scale.setScalar(s); k.userData.op = op; g.add(k); brillos.push(k); return k; };
  MESAS.forEach(m => { const g = new THREE.Group(); g.position.set(m.x, 2.58, m.z); techo.add(g); add(lampG, lampM, { g, cast: false }); add(new THREE.SphereGeometry(.055, 14, 10).translate(0, .1, 0), fo, { g, cast: false, rec: false }); add(new THREE.CylinderGeometry(.007, .007, .36, 5).translate(0, .48, 0), mat.negro, { g, cast: false }); spr(m.x, 2.64, m.z, 1.1, '#ffb867', techo, .45); });
  foc.forEach(f => spr(f[0], f[1] - .03, f[2], .34, '#fff0d8', techo, .5));

  /* ---------- palmas del borde ---------- */
  const hoja = lienzo(256, 512, (c, w, h) => { c.lineCap = 'round'; for (let i = 0; i < 44; i++) { const t = i / 44, y = h - 14 - t * (h - 40), L = (w * .47) * Math.sin(Math.PI * Math.min(1, t * .86 + .16)) + 5; [-1, 1].forEach(s => { c.strokeStyle = `hsl(${r(88, 118)},${r(34, 48)}%,${r(24, 40)}%)`; c.lineWidth = r(5, 8.5); c.beginPath(); c.moveTo(w / 2, y); c.quadraticCurveTo(w / 2 + s * L * .6, y - 18, w / 2 + s * L, y - 42 - 18 * t); c.stroke(); }); } c.strokeStyle = '#6f7f3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, h); c.lineTo(w / 2, 18); c.stroke(); });
  const frond = new THREE.PlaneGeometry(.46, 1.15, 4, 10).translate(0, .575, 0); { const p = frond.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i), t = y / 1.15; p.setXYZ(i, x, y * (1 - t * .22), t * t * .62 + Math.abs(x) * -.35); } frond.computeVertexNormals(); }
  const plantas = [[14.55, .75], [14.55, 2.8], [14.55, 5.1], [14.55, 7.3], [1.1, 11.75], [4.9, 11.75], [8.6, 11.75], [10.1, 11.75]], fr2 = [], mats = [];
  plantas.forEach(([x, z], i) => { const lado = i < 4; mats.push(caja(lado ? .46 : 1.25, .5, lado ? 1.25 : .46, x, .25, z)); [-.36, 0, .36].forEach(o => { const n = 13; for (let k = 0; k < n; k++) { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r(.05, .85), k / n * 6.283 + r(-.3, .3), 0, 'YXZ')), s = r(.62, 1.05); fr2.push(new THREE.Matrix4().compose(new THREE.Vector3(x + (lado ? 0 : o), .46, z + (lado ? o : 0)), q, new THREE.Vector3(s, s, s))); } }); });
  add(junta(...mats), mat.matera);
  inst(frond, std({ name: 'palma', map: hoja, alphaTest: .45, side: THREE.DoubleSide, roughness: .75 }), fr2);

  // edificio de ladrillo de enfrente
  const lad = std({ name: 'ladrillo', roughness: .95, map: lienzo(512, 512, (c, w, h) => { c.fillStyle = '#9c8878'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { c.fillStyle = `hsl(${r(9, 17)},${r(44, 56)}%,${r(33, 43)}%)`; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } }, { rep: [14, 3.4] }) });
  add(caja(1, 5, 26, 31, 2.4, -2), lad, { cast: false }); add(junta(caja(1.1, .7, 26, 31, 3.3, -2)), mat.blanco, { cast: false }); const ven = []; for (let k = 0; k < 6; k++) ven.push(caja(1.12, 1.1, 2.4, 31, 2.2, -12.5 + k * 4.2)); add(junta(...ven), std({ name: 'ventana', color: '#3c4246', roughness: .3 }), { cast: false });
  // muro verde junto a la columna negra y panel de madera con televisor
  add(caja(.08, 3.1, 2.15, KX + .12, 1.6, 5.1), std({ name: 'verdeFondo', color: '#16200f', roughness: 1 }), { cast: false });
  const hv = [], hq = new THREE.Quaternion(), hvG = new THREE.CircleGeometry(.5, 7).scale(.62, 1, 1); for (let i = 0; i < 1150; i++) { hq.setFromEuler(new THREE.Euler(r(.15, .9), Math.PI / 2 + r(-.7, .7), r(-.7, .7), 'YXZ')); const k = r(.07, .17); hv.push(new THREE.Matrix4().compose(new THREE.Vector3(KX + r(.17, .3), r(.12, 3.12), r(4.05, 6.15)), hq, new THREE.Vector3(k, k * 1.25, k))); }
  const mv = inst(hvG, std({ name: 'verdeHoja', roughness: .75, side: THREE.DoubleSide }), hv); hv.forEach((_, i) => mv.setColorAt(i, new THREE.Color().setHSL(r(.24, .33), r(.32, .5), r(.16, .32)))); mv.castShadow = false;
  const lis = []; for (let k = 0; k < 34; k++) lis.push(caja(.035, 2.7, .05, .15, 1.4, 7.05 + k * .085)); add(junta(...lis), std({ name: 'liston', color: '#5b2b20', roughness: .6 }));
  add(caja(.06, .82, 1.4, .22, 1.75, 8.45), mat.negro); add(caja(.01, .74, 1.32, .255, 1.75, 8.45), std({ name: 'pantalla', color: '#0b1016', roughness: .15 }), { cast: false });
  /* ---------- fondo: árboles y luces lejanas ---------- */
  const copa = [], tron = []; [[24, -4], [26, 4], [29, 13], [9, 27], [1, 24], [-5, 23], [22, -12], [11, -14]].forEach(([x, z]) => { const h = r(3, 4.4); tron.push(new THREE.CylinderGeometry(.13, .2, h, 7).translate(x, h / 2, z)); for (let k = 0; k < 9; k++) { const g = new THREE.IcosahedronGeometry(r(.8, 1.5), 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = 1 + .16 * Math.sin(p.getX(i) * 9 + k) * Math.cos(p.getY(i) * 8 + p.getZ(i) * 7); p.setXYZ(i, p.getX(i) * v, p.getY(i) * v * .8, p.getZ(i) * v); } g.computeVertexNormals(); copa.push(g.translate(x + r(-1.4, 1.4), h + r(-.2, 1.5), z + r(-1.4, 1.4))); } });
  add(junta(...tron), std({ name: 'tronco', color: '#4c3a2a', roughness: 1 }), { cast: false }); add(junta(...copa), std({ name: 'copa', color: '#3d5a30', roughness: 1 }), { cast: false });
  const bp = [], bc = [], cc = ['#ffd79a', '#ffd79a', '#ffe9c8', '#ff8a5a', '#9fe0a0', '#a9cfff']; for (let i = 0; i < 170; i++) { const t = r(-1.1, 2.6), R = r(23, 32), n = i % 17 / 16; bp.push(8 + Math.cos(t) * R, 1.5 + Math.abs(n - .5) * 1.4 + (i % 3) * .6, 6 + Math.sin(t) * R); const k = new THREE.Color(cc[Math.floor(r(0, cc.length))]); bc.push(k.r, k.g, k.b); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
  const lejos = new THREE.Points(bg, new THREE.PointsMaterial({ size: .85, map: texBrillo, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); fijo.add(lejos);

  /* ---------- luz ---------- */
  const cielo = new THREE.HemisphereLight(), sol = new THREE.DirectionalLight(); scene.add(cielo, sol, sol.target);
  sol.position.set(15, 17, 13); sol.target.position.set(8, 0, 6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .03; sol.shadow.radius = 5;
  Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 2, far: 40 });
  const luces = []; const pl = (x, y, z, i, d, c) => { const l = new THREE.PointLight(c, 0, d, 1.8); l.position.set(x, y, z); l.userData.i = i; scene.add(l); luces.push(l); };
  MESAS.forEach(m => pl(m.x, 2.05, m.z, 9, 6.5, '#ffbd78')); pl(4.4, 2.7, 3.6, 22, 9, '#ffb45e'); pl(13.1, 2.5, 10.3, 14, 7, '#ffb04c'); pl(16, 3.2, 13.2, 9, 8, '#cfdcff');
  const noc = lienzo(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1a3a'); g.addColorStop(.42, '#1f3f74'); g.addColorStop(.56, '#2c4468'); g.addColorStop(1, '#0c0d12'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const dia = lienzo(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6ea6d8'); g.addColorStop(.5, '#cfe3ee'); g.addColorStop(1, '#e9e4d8'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  function ambiente(noche) {
    scene.background = noche ? noc : dia; scene.fog = new THREE.Fog(noche ? '#1a2437' : '#d5e2e6', 34, 95); scene.environmentIntensity = noche ? .22 : .5;
    cielo.color.set(noche ? '#7f93c9' : '#ffffff'); cielo.groundColor.set(noche ? '#4a2f1c' : '#a98c6c'); cielo.intensity = noche ? .55 : 1.5;
    sol.color.set(noche ? '#ffd9ae' : '#fff1da'); sol.intensity = noche ? .55 : 2.7;
    luces.forEach(l => { l.intensity = noche ? l.userData.i : 0; }); brillos.forEach(s => { s.material.opacity = noche ? s.userData.op : s.userData.op * .15; });
    haloM.opacity = noche ? 1 : .2; fM.forEach(m => { m[0].opacity = noche ? 1 : .75; }); abM.opacity = noche ? 1 : .12; lejos.visible = noche; lampM.emissiveIntensity = noche ? .75 : .1;
  }
  return { fijo, techo, ambiente, ponLetrero, mats: mat, platos, mesasM: mm };
}
