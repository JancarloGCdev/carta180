// Decoraciones que el restaurante ya muestra en su Instagram. Cada una sabe en qué lugares encaja y se adapta a ellos.
import * as THREE from 'three';
import { ALAS, MESAS, M, rng, junta, caja, lienzo, texBrillo } from './local.js';

// c: colores de globos · bloques: por tramos (como la primera comunión) o mezclados
export const PALETAS = {
  rosa:   { n: 'Rosa, perla y dorado',  c: ['#e9b3b8', '#f1ece4', '#c9983a', '#dfa3a0'], fleco: '#c98a63' },
  rojo:   { n: 'Rojo y dorado',         c: ['#b3161c', '#c9983a', '#8c1018', '#d9ab4c'], fleco: '#c9983a' },
  salvia: { n: 'Salvia, dorado y blanco', c: ['#6f8c72', '#c99a35', '#f3f1ec', '#b9bcbd'], fleco: '#cfa556', bloques: 1 },
  blanco: { n: 'Blanco y caramelo',     c: ['#c68a45', '#f5f2ec', '#b8862f', '#f8f6f1'], fleco: '#d8b26a', bloques: 1 },
  negro:  { n: 'Negro y dorado',        c: ['#1b1a1c', '#c9983a', '#1b1a1c', '#e0b95f'], fleco: '#c9983a' },
};
// en: tipos de lugar donde encaja
export const ITEMS = {
  arco:      { n: 'Arco dorado',      en: ['fondo'] },
  globos:    { n: 'Globos',           en: ['arco:globos', 'piso'] },
  neon:      { n: 'Letrero de neón',  en: ['arco:neon'] },
  cortina:   { n: 'Cortina brillante', en: ['arco:cortina'] },
  mantel:    { n: 'Mantel blanco',    en: ['mesa'] },
  flores:    { n: 'Flores blancas',   en: ['puesto', 'piso'] },
  girasoles: { n: 'Girasoles',        en: ['puesto', 'piso'] },
  velas:     { n: 'Velas',            en: ['puesto'] },
  torta:     { n: 'Torta',            en: ['puesto', 'piso'] },
  aro:       { n: 'Aro 180° con postre', en: ['puesto'] },
  atril:     { n: 'Cuadro en atril',  en: ['piso'] },
};
export const OCASIONES = {
  cumple:   { n: 'Cumpleaños',       p: 'rosa',   t: 'Feliz cumpleaños',    d: { mesa: 'mantel', pared: 'arco', 'pared:globos': 'globos', 'pared:neon': 'neon', 'pared:cortina': 'cortina', m2: 'flores', m3: 'torta' } },
  grado:    { n: 'Grado',            p: 'rojo',   t: 'Felicitaciones',      d: { pared: 'arco', 'pared:globos': 'globos', 'pared:neon': 'neon', der: 'torta', izq: 'atril', m2: 'girasoles' } },
  comunion: { n: 'Primera comunión', p: 'salvia', t: 'Mi primera comunión', d: { mesa: 'mantel', pared: 'arco', 'pared:globos': 'globos', 'pared:neon': 'neon', der: 'torta', m2: 'aro' } },
  bautizo:  { n: 'Bautizo',          p: 'blanco', t: 'Mi bautizo',          d: { mesa: 'mantel', pared: 'arco', 'pared:globos': 'globos', 'pared:neon': 'neon', m1: 'velas', m2: 'flores', der: 'torta' } },
};

/* ---------- lugares de cada mesa ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z), T = .765;
const DIST = { d: 10.6 - M.KX, f: 8.9 - M.KZ };
// marca: dónde se dibuja el punto · donde: cómo se dice en el mensaje
export function lugares(m) {
  const w = -DIST[m.ala] + .55, L = {
    mesa: { tipo: 'mesa', p: V(0, 0, 0), marca: V(0, T, .1), donde: 'sobre toda la mesa' },
    m1: { tipo: 'puesto', p: V(0, T, -.46), donde: 'en la mesa' }, m2: { tipo: 'puesto', p: V(0, T, 0), donde: 'en el centro de la mesa' }, m3: { tipo: 'puesto', p: V(0, T, .44), donde: 'en la mesa' },
    izq: { tipo: 'piso', p: V(-1.32, 0, w + .42), donde: 'a la izquierda del fondo', giro: .3 }, der: { tipo: 'piso', p: V(1.32, 0, w + .42), donde: 'a la derecha del fondo', giro: -.3 },
    pared: { tipo: 'fondo', p: V(0, 0, w), marca: V(0, 1.1, w), donde: 'al fondo, junto a la pared' },
  };
  for (const f of ['pared']) { const z = L[f].p.z; [['globos', .62, 1.95], ['neon', 0, 1.42], ['cortina', -.3, .8]].forEach(([k, x, y]) => { L[f + ':' + k] = { ...L[f], tipo: 'arco:' + k, marca: V(x, y, z), padre: f }; }); }
  const mt = new THREE.Matrix4().makeRotationY(ALAS[m.ala].rot).setPosition(m.x, 0, m.z);
  for (const k in L) { const l = L[k]; l.id = k; l.mundo = l.p.clone().applyMatrix4(mt); l.punto = (l.marca || l.p.clone().add(V(0, l.tipo === 'piso' ? .5 : .06, 0))).clone().applyMatrix4(mt); l.rot = ALAS[m.ala].rot + (l.giro || 0); }
  return L;
}

/* ---------- piezas ---------- */
const std = o => new THREE.MeshStandardMaterial(o), DS = THREE.DoubleSide;
const oro = () => std({ color: '#c8963a', metalness: .85, roughness: .32 });
const globoG = (() => { const g = new THREE.SphereGeometry(1, 24, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 + y * .1; p.setXYZ(i, p.getX(i) * k, y * 1.14, p.getZ(i) * k); } } g.computeVertexNormals(); return junta(g, new THREE.ConeGeometry(.09, .12, 8).translate(0, -1.17, 0)); })();
const petG = (() => { const g = new THREE.CircleGeometry(1, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * .8, y, (x * x + y * y) * .32); } g.computeVertexNormals(); return g; })();
const rosaG = (() => { const q = [new THREE.SphereGeometry(.4, 10, 8)]; [[5, .36, .0], [6, .56, .35], [7, .72, .75]].forEach(([n, rad, ab], a) => { for (let k = 0; k < n; k++) q.push(petG.clone().scale(.6 + a * .12, .62 + a * .06, .7).translate(0, .42, 0).rotateX(ab).translate(0, -.25 - a * .1, rad * .75).rotateY(k / n * 6.283 + a * .5)); }); return junta(...q); })();
const girG = (() => { const q = []; for (let v = 0; v < 2; v++) for (let k = 0; k < 17; k++) q.push(new THREE.CircleGeometry(.5, 6).scale(.3, 1, 1).translate(0, .95, 0).rotateX(-1.2 + v * .28).rotateY((k + v * .5) / 17 * 6.283)); return junta(...q); })();
const girC = new THREE.SphereGeometry(.52, 16, 8, 0, 6.3, 0, 1.5).scale(1, .38, 1);
const hojaG = petG.clone().scale(.5, 1.1, 1), bolaG = new THREE.SphereGeometry(1, 10, 8);
const COMP = new Set([globoG, petG, rosaG, girG, girC, hojaG, bolaG]);
const rayos = new Map(); const rayo = (c, op) => { const k = c + op; if (!rayos.has(k)) rayos.set(k, new THREE.SpriteMaterial({ map: texBrillo, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); return rayos.get(k); };
const brillo = (g, x, y, z, s, c = '#ffb455', op = .8, llama = 1) => { const k = new THREE.Sprite(rayo(c, op)); k.position.set(x, y, z); k.scale.setScalar(s); if (llama) k.userData.llama = s; k.raycast = () => {}; g.add(k); };
function inst(g, geo, mat, L, C) { const m = new THREE.InstancedMesh(geo, mat, L.length), o = new THREE.Object3D(); L.forEach(([p, s, e], i) => { o.position.copy(p); typeof s === 'number' ? o.scale.setScalar(s) : o.scale.copy(s); o.rotation.set(...(e || [0, 0, 0])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (C) m.setColorAt(i, new THREE.Color(C[i])); }); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
const malla = (g, geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
const torno = (p, n = 32) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
const tubo = (a, b, r = .011) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return g.translate(...a.clone().add(b).multiplyScalar(.5)); };
// pedestal blanco: aparece solo cuando algo de mesa se pone en el piso
const pedestal = g => { malla(g, junta(new THREE.CylinderGeometry(.27, .27, .035, 40).translate(0, .87, 0)), std({ color: '#f4f1ea', roughness: .4 })); const q = [new THREE.TorusGeometry(.2, .008, 6, 40).rotateX(Math.PI / 2).translate(0, .012, 0), new THREE.TorusGeometry(.2, .008, 6, 40).rotateX(Math.PI / 2).translate(0, .85, 0)]; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, b = a + 1.5; q.push(tubo(V(Math.cos(a) * .2, .012, Math.sin(a) * .2), V(Math.cos(b) * .2, .85, Math.sin(b) * .2), .006)); } malla(g, junta(...q), oro()); const h = new THREE.Group(); h.position.y = .89; g.add(h); return h; };

const AW = .78, AH = 2.2, SY = AH - AW; // arco: medio ancho, alto y donde empieza la curva
const curva = t => { const a = Math.PI * (1 - t); return V(Math.cos(a) * AW, SY + Math.sin(a) * AW, 0); };
const HACER = {
  arco(g) {
    const borde = new THREE.CatmullRomCurve3([V(-AW, 0, 0), V(-AW, SY * .5, 0), ...Array.from({ length: 15 }, (_, i) => curva(i / 14)), V(AW, SY * .5, 0), V(AW, 0, 0)], false, 'catmullrom', .3), q = [new THREE.TubeGeometry(borde, 90, .017, 10)];
    const alto = x => SY + Math.sqrt(Math.max(0, AW * AW - x * x)), an = y => y <= SY ? AW : Math.sqrt(Math.max(0, AW * AW - (y - SY) ** 2));
    [-.39, 0, .39].forEach(x => q.push(tubo(V(x, .1, 0), V(x, alto(x), 0)))); [.1, .55, 1, 1.45, 1.85].forEach(y => q.push(tubo(V(-an(y), y, 0), V(an(y), y, 0)))); [-1, 1].forEach(s => q.push(tubo(V(s * AW, .02, -.22), V(s * AW, .02, .22), .015)));
    malla(g, junta(...q), oro());
  },
  cortina(g, P) {
    const r = rng(3), n = 120, q = []; for (let i = 0; i < n; i++) { const x = -.72 + i / (n - 1) * 1.44, top = Math.min(1.78, SY + Math.sqrt(Math.max(0, AW * AW - x * x)) - .03), w = 1.44 / n * 1.35, f = 5, largo = top - r(.03, .22); const s = new THREE.PlaneGeometry(w, largo, 1, f), p = s.attributes.position, ph = r(0, 6); for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getY(k) * 7 + ph) * .011 + Math.sin(i * .5) * .02); q.push(s.rotateY(r(-.8, .8)).translate(x, top - largo / 2, .035)); }
    const m = junta(...q); m.computeVertexNormals(); malla(g, m, std({ color: P.fleco, metalness: .85, roughness: .24, side: DS, emissive: P.fleco, emissiveIntensity: .08 }));
  },
  globos(g, P, l) { // en el piso: columna · en el arco: sube por la izquierda, cruza por arriba y baja hasta el piso por la derecha
    const r = rng(41), L = [], C = [], piso = l.tipo === 'piso', N = piso ? 52 : 104, tot = 1 + 1.15, pt = u => { const d = u * tot; if (d < 1) return curva(.12 + d * .88).add(V(0, .06, 0)); const b = (d - 1) / 1.15; return V(AW + .04 + Math.sin(b * 5) * .05, SY * (1 - b) + .12, .02); };
    for (let i = 0; i < N; i++) { const u = i / (N - 1), c = piso ? V(Math.sin(u * 9) * .03, .14 + u * 1.45, -.1) : pt(u), gr = piso ? .17 * (1 - u * .45) : .13 + .09 * Math.sin(Math.min(1, u * 1.25) * Math.PI), z = r(), s = z < .42 ? r(.125, .165) : z < .75 ? r(.085, .115) : r(.045, .065);
      c.add(V(r(-gr, gr), r(-gr, gr), .13 + r(-.05, .14) + (s < .07 ? .13 : 0))); c.y = Math.max(s * 1.16, c.y); L.push([c, s, [r(-.7, .7), r(0, 6), r(-.7, .7)]]);
      const k = P.bloques ? Math.min(3, Math.floor(u * 3.2 + r(-.18, .18))) : [0, 0, 0, 1, 1, 1, 3, 3, 2, 2][Math.floor(r(0, 10))]; C.push(s < .07 ? P.c[P.bloques && k === 2 ? 3 : r() < .65 ? 2 : 1] : P.c[Math.max(0, k)]); }
    racimo(g, L, C);
  },
  neon(g, P, l, txt) {
    const t = (txt || '').trim() || 'Feliz día', pal = t.split(/\s+/); let lin = [t];
    if (t.length > 9 && pal.length > 1) { let b = null; const corta = (a, n) => { if (n === 1) return [[a.join(' ')]]; const o = []; for (let i = 1; i <= a.length - n + 1; i++) corta(a.slice(i), n - 1).forEach(x => o.push([a.slice(0, i).join(' '), ...x])); return o; }; corta(pal, Math.min(pal.length, t.length > 16 ? 3 : 2)).forEach(a => { const m = Math.max(...a.map(x => x.length)); if (!b || m < b[0]) b = [m, a]; }); lin = b[1]; }
    const tex = lienzo(1024, 768, (c, w, h) => { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round'; let s = 330; do { s -= 6; c.font = `${s}px Sacramento, cursive`; } while (s > 60 && (Math.max(...lin.map(x => c.measureText(x).width)) > w - 110 || s * .8 * lin.length > h - 60));
      const y = k => h / 2 + (k - (lin.length - 1) / 2) * s * .8, tr = (col, lw, bl, sc) => { c.shadowColor = sc; c.shadowBlur = bl; c.strokeStyle = col; c.lineWidth = lw; lin.forEach((x, k) => c.strokeText(x, w / 2, y(k))); };
      tr('rgba(255,176,60,.35)', 22, 60, '#ffa12e'); tr('#ffc04d', 12, 26, '#ff9d2e'); tr('#fff2c9', 5.5, 0, 'transparent'); });
    const m = malla(g, new THREE.PlaneGeometry(1.32, .99).translate(-.06, 1.36, .075), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: DS }), false); m.renderOrder = 3; brillo(g, -.06, 1.36, -.02, 2.1, '#ff9a35', .22, 0);
  },
  mantel(g) {
    const a = .46, b = .76, R = .07, n = 240, per = [], p = [], u = [], idx = [];
    const borde = t => { const L = [2 * b, 2 * a, 2 * b, 2 * a]; let d = t * 4 * (a + b), k = 0; while (k < 3 && d > L[k]) d -= L[k++]; const q = [[a, -b + d], [a - d, b], [-a, b - d], [-a + d, -b]][k], x = Math.max(-a + R, Math.min(a - R, q[0])), z = Math.max(-b + R, Math.min(b - R, q[1])), v = V(q[0] - x, 0, q[1] - z); if (v.lengthSq()) v.setLength(R); return [x + v.x, z + v.z]; };
    for (let i = 0; i <= n; i++) per.push(borde((i % n) / n));
    for (let j = 0; j <= 6; j++) per.forEach(([x, z], i) => { const f = j / 6, o = f * (.025 + .024 * Math.sin(i * .52) + .014 * Math.sin(i * .21)), l = Math.hypot(x, z); p.push(x + x / l * o, T + .008 - f * .36 - (j ? .004 : 0), z + z / l * o); u.push(i / n, f); });
    const w = n + 1; for (let j = 0; j < 6; j++) for (let i = 0; i < n; i++) { const q = j * w + i; idx.push(q, q + w, q + 1, q + 1, q + w, q + w + 1); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); s.setIndex(idx); s.computeVertexNormals();
    const tela = std({ color: '#f6f3ed', roughness: .85, side: DS }); malla(g, s, tela); malla(g, new THREE.ShapeGeometry(new THREE.Shape(per.slice(0, -1).map(([x, z]) => new THREE.Vector2(x, z)))).rotateX(-Math.PI / 2).translate(0, T + .008, 0), tela, false);
  },
  flores(g, P, l) {
    const h = l.tipo === 'piso' ? pedestal(g) : g, r = rng(9); malla(h, torno([[0, .004], [.06, .004], [.075, .05], [.065, .11], [.05, .13]]), oro());
    const F = [], H = [], G = []; for (let i = 0; i < 24; i++) { const f = i / 23, a = i * 2.4, inc = Math.sqrt(f) * 1.4, R = .15; F.push([V(Math.sin(inc) * Math.cos(a) * R, .19 + Math.cos(inc) * R * .8, Math.sin(inc) * Math.sin(a) * R), r(.034, .052), [Math.sin(inc) * Math.sin(a) * 1.1, r(0, 6), -Math.sin(inc) * Math.cos(a) * 1.1]]); }
    for (let i = 0; i < 46; i++) { const a = r(0, 6.28), d = r(.1, .23); H.push([V(Math.cos(a) * d, r(.09, .27), Math.sin(a) * d), r(.04, .075), [r(-1.5, .2), r(0, 6), r(-1, 1)]]); }
    for (let i = 0; i < 90; i++) { const a = r(0, 6.28), i2 = r(0, 1.5), R = r(.17, .23); G.push([V(Math.sin(i2) * Math.cos(a) * R, .19 + Math.cos(i2) * R * .85, Math.sin(i2) * Math.sin(a) * R), r(.004, .008)]); }
    inst(h, rosaG, std({ roughness: .8, side: DS }), F, F.map((_, i) => ['#fbf8f1', '#f4ecdc', '#ffffff'][i % 3])); inst(h, hojaG, std({ color: '#3f5f3d', roughness: .75, side: DS }), H); inst(h, bolaG, std({ color: '#ffffff', roughness: .9 }), G);
  },
  girasoles(g, P, l) {
    const h = l.tipo === 'piso' ? pedestal(g) : g, r = rng(12); malla(h, torno([[0, .004], [.05, .004], [.07, .06], [.062, .13], [.075, .15]]), std({ color: '#e9e2d4', roughness: .35 }));
    const F = [], H = []; [[0, .27, 0, .066], [.1, .23, .03, .06], [-.09, .23, .05, .062], [.03, .22, .11, .058], [.03, .23, -.11, .06], [-.07, .22, -.08, .055], [-.02, .19, .15, .05]].forEach(([x, y, z, s]) => F.push([V(x, y, z), s, [z * 7, r(0, 6), -x * 7]])); for (let i = 0; i < 22; i++) { const a = r(0, 6.28); H.push([V(Math.cos(a) * r(.08, .17), r(.13, .22), Math.sin(a) * r(.08, .17)), r(.045, .07), [r(-1.4, 0), r(0, 6), r(-1, 1)]]); }
    inst(h, girG, std({ color: '#efa91c', roughness: .7, side: DS }), F); inst(h, girC, std({ color: '#2c1a0e', roughness: 1 }), F); inst(h, hojaG, std({ color: '#4d6d3a', roughness: .8, side: DS }), H);
  },
  velas(g) {
    const v = [[0, .02, .15], [.1, -.05, .1], [-.09, .07, .11]];
    malla(g, junta(...v.map(([x, z, h]) => new THREE.CylinderGeometry(.03, .03, h, 18).translate(x, .008 + h / 2, z))), std({ color: '#fff6e4', roughness: .6, emissive: '#ff9a3c', emissiveIntensity: .3 }));
    const m = malla(g, junta(...v.map(([x, z, h]) => new THREE.CylinderGeometry(.05, .046, h * .8, 22, 1, true).translate(x, .008 + h * .4, z))), std({ color: '#e0b25a', transparent: true, opacity: .32, roughness: .08, side: DS, depthWrite: false }), false); m.renderOrder = 2;
    inst(g, bolaG, new THREE.MeshBasicMaterial({ color: '#fff0b8' }), v.map(([x, z, h]) => [V(x, .034 + h, z), V(.007, .019, .007)])).castShadow = false; v.forEach(([x, z, h]) => brillo(g, x, .036 + h, z, .24));
  },
  torta(g, P, l) {
    const h = l.tipo === 'piso' ? pedestal(g) : g, y = .11, r = rng(8); malla(h, junta(torno([[0, 0], [.09, 0], [.085, .008], [.025, .03], [.02, .08], [.05, .096], [.19, .1], [.19, .112], [0, .112]], 44)), oro());
    malla(h, torno([[0, y], [.143, y], [.148, y + .012], [.148, y + .16], [.14, y + .172], [0, y + .174]], 56), std({ color: '#faf6ee', roughness: .65 }));
    const pr = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; pr.push([V(Math.cos(a) * .15, y + .01, Math.sin(a) * .15), .0095]); } for (let i = 0; i < 26; i++) { const a = r(0, 6.283); pr.push([V(Math.cos(a) * .148, y + r(.03, .15), Math.sin(a) * .148), r(.003, .006)]); } inst(h, bolaG, oro(), pr);
    inst(h, rosaG, std({ roughness: .75, side: DS }), [[V(-.05, y + .19, .06), .034, [.3, 0, .2]], [V(.01, y + .19, .085), .028, [.5, 1, 0]], [V(-.085, y + .188, .01), .027, [0, 2, .5]]], [P.c[0], P.c[1], P.c[3]]);
    malla(h, new THREE.CylinderGeometry(.0065, .0065, .12, 10).translate(.03, y + .23, -.02), oro()); brillo(h, .03, y + .31, -.02, .2, '#ffd489', .95);
  },
  aro(g) {
    const tex = lienzo(512, 512, (c, w) => { c.textAlign = 'center'; const p = () => { c.font = '700 150px "Bodoni Moda", serif'; c.lineWidth = 7; c.strokeText('180°', w / 2 + 6, 225); }; c.strokeStyle = '#ffc043'; c.shadowColor = '#ff9d1e'; c.shadowBlur = 30; p(); p(); c.shadowBlur = 0; c.strokeStyle = '#fff0bf'; c.lineWidth = 3; c.strokeText('180°', w / 2 + 6, 225); c.fillStyle = '#d2a24c'; c.font = '700 50px Jost, sans-serif'; ['MOMENTOS', 'COCINA', 'CAFÉ'].forEach((t, i) => c.fillText(t, w / 2, 300 + i * 52)); });
    const cy = .235; malla(g, new THREE.TorusGeometry(.19, .0075, 10, 72).translate(0, cy, -.06), new THREE.MeshBasicMaterial({ color: '#ffc64d' }), false);
    const m = malla(g, new THREE.PlaneGeometry(.37, .37).translate(0, cy, -.058), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: DS, depthWrite: false }), false); m.renderOrder = 3; malla(g, new THREE.CircleGeometry(.187, 48).translate(0, cy, -.06), std({ color: '#fff', transparent: true, opacity: .07, side: DS, depthWrite: false }), false).renderOrder = 2;
    malla(g, caja(.3, .035, .26, 0, .0255, .01), oro()); malla(g, torno([[0, .046], [.07, .046], [.11, .058], [.112, .062], [.07, .052], [0, .051]], 40).translate(0, 0, .02), std({ color: '#f8f5ef', roughness: .25 }));
    malla(g, caja(.05, .04, .05, 0, .071, .02), std({ color: '#2b160d', roughness: .7 })); malla(g, torno([[0, .115], [.012, .107], [.022, .094], [.02, .09], [0, .09]], 18).translate(0, 0, .02), std({ color: '#fffaf0', roughness: .6 })); malla(g, new THREE.CylinderGeometry(.004, .004, .07, 8).translate(.012, .14, .02), oro()); brillo(g, .012, .19, .02, .15, '#ffd489', .95); brillo(g, 0, cy, -.08, .75, '#ffa52e', .25, 0);
  },
  atril(g) {
    malla(g, junta(tubo(V(-.26, 0, .16), V(-.05, 1.62, -.03), .014), tubo(V(.26, 0, .16), V(.05, 1.62, -.03), .014), tubo(V(0, 0, -.42), V(0, 1.5, -.03), .014), caja(.62, .03, .05, 0, .72, .1)), std({ color: '#7b5230', roughness: .6 }));
    const tex = lienzo(512, 700, (c, w, h) => { c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c8963a'; c.lineWidth = 5; c.strokeRect(34, 34, w - 68, h - 68); c.lineWidth = 2; c.strokeRect(46, 46, w - 92, h - 92); c.fillStyle = '#8b6a35'; c.textAlign = 'center'; c.font = '86px Sacramento, cursive'; c.fillText('Tu foto', w / 2, 330); c.font = '30px Jost, sans-serif'; c.fillText('o tu mensaje', w / 2, 400); });
    const q = new THREE.Group(); q.position.set(0, 1.12, .085); q.rotation.x = -.115; g.add(q); malla(q, caja(.56, .76, .025), oro()); malla(q, new THREE.PlaneGeometry(.52, .72).translate(0, 0, .014), std({ map: tex, roughness: .7 }), false);
  },
};

// globos en una sola malla, cada vértice sabe cuánto lo tapan sus vecinos (sombra suave entre globos)
const DORADO = new Set(['#c9983a', '#d9ab4c', '#c99a35', '#b8862f', '#e0b95f', '#c68a45']);
function racimo(g, L, C) {
  const o = new THREE.Object3D(), nV = globoG.attributes.position.count, v = V(0, 0, 0), n = V(0, 0, 0), col = new THREE.Color(), D = [[], []];
  L.forEach((x, i) => D[DORADO.has(C[i]) ? 1 : 0].push(i));
  D.forEach((ids, met) => { if (!ids.length) return; const P = new Float32Array(ids.length * nV * 3), N = new Float32Array(P.length), K = new Float32Array(P.length); let q = 0;
    ids.forEach(i => { const [c, s, e] = L[i], cer = L.filter((x, j) => j !== i && x[0].distanceTo(c) < s + x[1] * 2.6); o.position.copy(c); o.scale.setScalar(s); o.rotation.set(...e); o.updateMatrix(); col.set(C[i]);
      for (let k = 0; k < nV; k++, q += 3) { v.fromBufferAttribute(globoG.attributes.position, k).applyMatrix4(o.matrix); n.fromBufferAttribute(globoG.attributes.normal, k).applyEuler(o.rotation); let ao = 1; for (const [c2, s2] of cer) { const dx = c2.x - v.x, dy = c2.y - v.y, dz = c2.z - v.z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2), cs = (dx * n.x + dy * n.y + dz * n.z) / d; if (cs > -.2) ao *= 1 - Math.min(.92, (cs + .2) / 1.2 * Math.min(1, s2 * s2 / d2)); } ao = .1 + .9 * ao; P[q] = v.x; P[q + 1] = v.y; P[q + 2] = v.z; N[q] = n.x; N[q + 1] = n.y; N[q + 2] = n.z; K[q] = col.r * ao; K[q + 1] = col.g * ao ** 1.12; K[q + 2] = col.b * ao ** 1.15; } });
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('color', new THREE.BufferAttribute(K, 3));
    malla(g, G, met ? std({ vertexColors: true, metalness: .92, roughness: .2 }) : std({ vertexColors: true, metalness: 0, roughness: .24 })); });
}
// sombra de contacto donde cada cosa se apoya
const texSombra = lienzo(128, 128, (c, w) => { const q = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(18,8,3,.85)'); q.addColorStop(.45, 'rgba(18,8,3,.5)'); q.addColorStop(1, 'rgba(18,8,3,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
const matSombra = new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false, opacity: .75, polygonOffset: true, polygonOffsetFactor: -2 }), sombraG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const APOYO = { flores: [.24, .24], girasoles: [.24, .24], velas: [.36, .32], torta: [.3, .3], aro: [.42, .38], atril: [.8, .8], arco: [1.9, .5], globos: [.8, .7] };
function apoyo(g, it, l) { const t = l.tipo === 'piso' && !['atril', 'globos'].includes(it) ? [.72, .72] : APOYO[it]; if (!t || l.tipo.startsWith('arco:')) return; const m = new THREE.Mesh(sombraG, matSombra); m.scale.set(t[0], 1, t[1]); m.position.y = l.tipo === 'puesto' ? .011 : .02; m.renderOrder = -3; m.raycast = () => {}; g.add(m); }

export function crearDecor(scene) {
  const vivos = new Map(); // lugar -> grupo
  const suelta = g => { scene.remove(g); g.traverse(o => { if (o.isSprite) return; if (o.isInstancedMesh) o.dispose(); if (o.geometry === sombraG) return; if (o.geometry && !COMP.has(o.geometry)) o.geometry.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); };
  // e: { mesa, puesto: Map(lugar -> item), paleta, texto }. Solo rehace lo que cambió.
  function pinta(e) {
    const L = e.mesa ? lugares(MESAS.find(m => m.n === e.mesa)) : {}, P = PALETAS[e.paleta], quiere = new Map();
    if (e.mesa) for (const [id, it] of e.puesto) quiere.set(id, [e.mesa, it, ['globos', 'cortina', 'torta'].includes(it) ? e.paleta : '', it === 'neon' ? e.texto : ''].join('|'));
    for (const [id, g] of vivos) if (quiere.get(id) !== g.userData.k) { g.userData.viejo = g.userData.k?.split('|').slice(0, 2).join('|'); suelta(g); vivos.delete(id); quiere.has(id) && (quiere.get(id).startsWith(g.userData.viejo + '|') && (quiere['_' + id] = 1)); }
    for (const [id, k] of quiere) if (!vivos.has(id)) { const g = new THREE.Group(), l = L[id], it = e.puesto.get(id); g.position.copy(l.mundo); g.rotation.y = l.rot; HACER[it](g, P, l, e.texto); apoyo(g, it, l); g.userData = { k, lugar: id }; if (!quiere['_' + id]) { g.userData.t0 = performance.now(); g.scale.setScalar(.001); } scene.add(g); vivos.set(id, g); }
  }
  function anima(t, quieto) {
    let act = false;
    for (const g of vivos.values()) {
      if (g.userData.t0) { const k = Math.min(1, (t - g.userData.t0) / 560); g.scale.setScalar(quieto ? 1 : Math.max(.001, 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2)); if (k >= 1) { g.scale.setScalar(1); g.userData.t0 = 0; } act = true; }
      if (!quieto) g.traverse(c => { if (c.userData.llama) { act = act || 'llama'; c.scale.setScalar(c.userData.llama * (1 + .1 * Math.sin(t * .011 + c.id * 2) + .06 * Math.sin(t * .027 + c.id))); } });
    }
    return act;
  }
  return { pinta, anima, vivos };
}
