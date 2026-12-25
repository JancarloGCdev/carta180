import * as THREE from 'three';
import { MESAS, ALAS, M } from './local.js';
import { crearVista } from './vista.js';
import { crearDecor, lugares, ITEMS, PALETAS, OCASIONES } from './decor.js';
import { CONFIG, ocupadas } from './config.js';

const $ = id => document.getElementById(id), rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const est = { paso: 0, dim: 3, noche: true, mesa: 0, puesto: new Map(), paleta: 'rosa', texto: 'Feliz cumpleaños', ocasion: '', personas: 4, item: '', moviendo: '' };
const mesaDe = n => MESAS.find(m => m.n === n), ISO = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), hora = () => est.noche ? 'noche' : 'dia';
const W = () => innerWidth, H = () => innerHeight, v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- portada: foto del lugar, de día o de noche ---------- */
function portada() { const f = `img/${hora()}_fachada${W() < H() ? 'V' : 'H'}.webp`, p = $('port'); if (p.lastChild?.dataset.f === f || (est.noche && p.querySelector('picture') && p.children.length === 1)) return; const i = new Image(); i.dataset.f = f; i.alt = 'Entrada de 180°'; i.style.opacity = p.children.length ? 0 : 1; i.onload = () => { p.append(i); i.offsetWidth; i.style.opacity = 1; setTimeout(() => { while (p.children.length > 1 && p.firstChild !== i) p.firstChild.remove(); }, 950); }; i.src = f; }

/* ---------- maqueta del plano 3D: se gira arrastrando ---------- */
const GIROS = [-36, -24, -12, 0, 12, 24, 36], FOV = 28, maq = { g: 3, x: 0, y: 0, s: 1, ims: {} };
const camMaq = g => { const c = new THREE.PerspectiveCamera(FOV, 1, 1, 100), a = (45 + g) * Math.PI / 180, e = 50 * Math.PI / 180, o = v3(7.7, .4, 6); c.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(41).add(o); c.lookAt(o); c.updateMatrixWorld(); return c; };
const camsM = GIROS.map(camMaq), enMaq = (x, y, z, g = maq.g) => { const p = v3(x, y, z).project(camsM[g]); return [(p.x + 1) / 2, (1 - p.y) / 2]; };
function cuadroMaq(g) { const k = `${hora()}_maqueta_${GIROS[g] > 0 ? GIROS[g] : GIROS[g] || 0}`; let i = maq.ims[k]; if (!i) { i = maq.ims[k] = new Image(); i.alt = ''; i.src = `img/${k}.webp`; } return i; }
function pintaMaq() { const i = cuadroMaq(maq.g), l = $('lam'); $('maq').classList.toggle('dia', !est.noche); const pon = () => { if (cuadroMaq(maq.g) !== i) return; l.querySelectorAll('img').forEach(x => x !== i && x.remove()); if (i.parentNode !== l) l.prepend(i); }; i.complete && i.naturalWidth ? pon() : i.decode().then(pon, () => {}); l.querySelectorAll('.mesa').forEach(b => { const m = mesaDe(+b.dataset.n), [x, y] = enMaq(m.x, .8, m.z); b.style.left = x * 100 + '%'; b.style.top = y * 100 + '%'; }); }
function marcaMesas() { const l = $('lam'), oc = ocup(); l.querySelectorAll('.mesa').forEach(b => b.remove()); MESAS.forEach(m => { const b = document.createElement('button'); b.className = 'mk mesa'; b.dataset.n = m.n; b.textContent = m.n; b.disabled = oc.includes(m.n); b.setAttribute('aria-label', `Mesa ${m.n}, ${b.disabled ? 'ocupada' : 'libre'}`); b.onclick = () => maq.mov || sienta(m.n); l.append(b); }); pintaMaq(); }
function tallaMaq() { const top = 62, alto = H() - altoPanelC - top, s = Math.min((W() - lat) * 1.2, alto * 1.12, 1000), l = $('lam'); l.style.width = l.style.height = s + 'px'; l.style.left = (W() - lat - s) / 2 + 'px'; l.style.top = top + (alto - s) / 2 + 'px'; $('gira') && ($('gira').style.top = top + alto - 44 + 'px', $('gira').style.left = (W() - lat) / 2 + 'px'); }
{ let a = null; const m = $('maq'); m.addEventListener('pointerdown', e => { a = { x: e.clientX, g: maq.g }; maq.mov = false; }); addEventListener('pointermove', e => { if (!a) return; const d = e.clientX - a.x; if (Math.abs(d) > 8) { maq.mov = true; $('gira')?.remove(); } const g = Math.max(0, Math.min(GIROS.length - 1, a.g - Math.round(d / 42))); if (g !== maq.g) { maq.g = g; pintaMaq(); } }); addEventListener('pointerup', () => { a = null; setTimeout(() => { maq.mov = false; }, 0); }); addEventListener('pointercancel', () => { a = null; }); }
const previos = () => { let i = 0; const q = GIROS.map((_, g) => g).sort((a, b) => Math.abs(a - maq.g) - Math.abs(b - maq.g)), sig = () => { if (i < q.length && est.paso === 1) { const im = cuadroMaq(q[i++]); im.complete ? sig() : (im.onload = im.onerror = sig); } }; sig(); };

/* ---------- vista desde la mesa ---------- */
let vis = null, dec = null, ok3d = true; try { vis = crearVista($('esc')); dec = vis.dec; } catch (e) { console.error(e); ok3d = false; est.dim = 2; }
const ver = () => vis?.ver(); let entrando = false;
function cuadro(t) { requestAnimationFrame(cuadro); if (!document.hidden && $('esc').classList.contains('si')) vis.cuadro(t, rm); }

/* ---------- mirar alrededor y tocar ---------- */
let arr = null, dedos = new Map(), pz = 0;
if (ok3d) {
  const c = vis.ren.domElement, mira = vis.mira, cam = vis.cam;
  c.addEventListener('pointerdown', e => { if (est.paso !== 2) return; dedos.set(e.pointerId, e); c.setPointerCapture(e.pointerId); vis.tocando = true; arr = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mov: false }; mira.vy = mira.vp = 0; });
  c.addEventListener('pointermove', e => { if (!arr || !dedos.has(e.pointerId)) return; dedos.set(e.pointerId, e);
    if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pz) vis.zoom(pz / d); pz = d; arr.mov = true; return; }
    if (!arr.mov && Math.hypot(e.clientX - arr.x0, e.clientY - arr.y0) < 7) return; if (!arr.mov) { arr.mov = true; arr.x = e.clientX; arr.y = e.clientY; cierraMenu(); }
    const k = mira.fov * Math.PI / 180 / H() * 1.1; mira.vy = (e.clientX - arr.x) * k; mira.vp = (e.clientY - arr.y) * k; mira.yaw += mira.vy; mira.pitch += mira.vp; arr.x = e.clientX; arr.y = e.clientY; arr.t = performance.now(); ver(); });
  const fin = e => { const a = arr; dedos.delete(e.pointerId); pz = 0; if (dedos.size) return; arr = null; vis.tocando = false; if (a && (!a.t || performance.now() - a.t > 60)) mira.vy = mira.vp = 0; if (a && !a.mov && e.type === 'pointerup') toca(e.clientX, e.clientY); };
  c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin); c.addEventListener('wheel', e => { if (est.paso === 2) { e.preventDefault(); vis.zoom(e.deltaY > 0 ? 1.06 : .94); } }, { passive: false }); vis.alDibujar = ubica;
}
const ray = new THREE.Raycaster();
function toca(x, y) {
  if (est.item) { // encaja en el lugar compatible más cercano a donde se tocó
    let b = null; for (const m of mks) { if (!m.vis) continue; const d = Math.hypot(m.sx - x, m.sy - y); if (!b || d < b.d) b = { d, m }; }
    if (b && b.d < 190) pon(b.m.lugar); else aviso('Ahí no encaja. Toca uno de los puntos que brillan.'); return;
  }
  ray.setFromCamera(new THREE.Vector2(x / W() * 2 - 1, 1 - y / H() * 2), vis.cam); const hit = ray.intersectObjects([...dec.vivos.values()], true)[0]; if (!hit) return cierraMenu(); let g = hit.object; while (g && !g.userData.lugar) g = g.parent; if (g) abreMenu(g.userData.lugar, hit.point);
}

/* ---------- marcas sobre la imagen ---------- */
let mks = [], L = {}, altoPanelC = 0, lat = 0; const capa = $('marcas'), pv = v3(0, 0, 0);
function marcas() {
  capa.textContent = ''; mks = []; document.querySelectorAll('.mas').forEach(b => b.remove()); if (!ok3d || est.paso !== 2 || !est.item) return ver();
  destinos().forEach(l => { const b = document.createElement('button'); b.className = 'mk lug'; b.onclick = () => pon(l.id); b.setAttribute('aria-label', `Poner ${ITEMS[est.item].n} ${l.donde}`); capa.append(b); mks.push({ b, pos: l.punto, lugar: l.id }); }); ver();
}
const lado = p => p.clone().sub(vis.cam.position).applyQuaternion(vis.cam.quaternion.clone().invert()).x;
function ubica() {
  let i = 0, d = 0; const lim = H() - altoPanelC, cam = vis.cam;
  for (const m of mks) { pv.copy(m.pos).project(cam); m.sx = (pv.x + 1) / 2 * W(); m.sy = (1 - pv.y) / 2 * H(); m.vis = pv.z <= 1 && m.sx > 30 && m.sx < W() - lat - 30 && m.sy > 50 && m.sy < lim + 6; m.b.hidden = !m.vis; if (m.vis) m.b.style.transform = `translate(${m.sx.toFixed(1)}px,${m.sy.toFixed(1)}px)`; else lado(m.pos) < 0 ? i++ : d++; }
  if (est.paso === 2 && est.item) flechas(i, d);
  $('frente').hidden = est.paso !== 2 || Math.cos(vis.mira.yaw - vis.mira.y0) > .6;
  if (menuEn && !$('menu').hidden) { pv.copy(menuEn).project(cam); const mw = $('menu').offsetWidth / 2 + 8, x = Math.max(mw, Math.min(W() - lat - mw, (pv.x + 1) / 2 * W())), y = Math.max(170, Math.min(lim - 8, (1 - pv.y) / 2 * H() - 16)); $('menu').style.transform = `translate(${x}px,${y}px)`; if (pv.z > 1) cierraMenu(); }
}
function flechas(i, d) { [['i', i], ['d', d]].forEach(([k, n]) => { let b = document.querySelector('.mas.' + k); if (!n) return b && b.remove(); if (!b) { b = document.createElement('button'); b.className = 'mas ' + k; b.onclick = () => { const f = mks.find(m => !m.vis && (lado(m.pos) < 0) === (k === 'i')); if (f) vis.girarA(f.pos, rm); }; document.body.append(b); } const t = k === 'i' ? `‹ ${n} más` : `${n} más ›`; if (b.textContent !== t) { b.textContent = t; b.setAttribute('aria-label', `Girar para ver ${n} lugares más`); } }); }

/* ---------- poner, mover y quitar ---------- */
let menuEn = null, menuL = '';
function destinos() { // lugares donde encaja lo elegido; lo del arco sirve aunque el arco aún no esté
  const t = ITEMS[est.item].en, todos = Object.values(L).filter(l => t.includes(l.tipo)), hayArco = [...est.puesto].some(([, i]) => i === 'arco');
  let r = todos.filter(l => l.padre && hayArco ? est.puesto.has(l.padre) : true); const lib = r.filter(l => !est.puesto.has(l.id)); return lib.length ? lib : r;
}
function elige(id) {
  cierraMenu(); if (est.item === id) { suelta(); return; } est.item = id; est.moviendo = ''; apunta();
}
function apunta() { const ds = destinos(); pintaItems(); marcas(); aviso(`Toca dónde quieres: ${ITEMS[est.item].n.toLowerCase()}`, 1);
  vis.cam.updateMatrixWorld(); const frente = ds.some(l => { pv.copy(l.punto).project(vis.cam); return pv.z < 1 && Math.abs(pv.x) < .85 && Math.abs(pv.y) < .8; }); if (!frente && ds[0]) vis.girarA(ds[0].punto, rm); }
function suelta() { est.item = est.moviendo = ''; pintaItems(); marcas(); aviso(''); }
function pon(id) {
  const l = L[id], it = est.item; if (!l) return; let nuevoArco = false;
  if (est.moviendo) { const de = est.moviendo, hijos = [...est.puesto].filter(([k]) => k.startsWith(de + ':')); est.puesto.delete(de); if (it === 'arco') hijos.forEach(([k, v]) => { est.puesto.delete(k); est.puesto.set(k.replace(de, id), v); }); }
  if (l.padre && est.puesto.get(l.padre) !== 'arco') { est.puesto.set(l.padre, 'arco'); nuevoArco = true; }
  est.puesto.set(id, it); est.ocasion = ''; navigator.vibrate?.(12); est.item = est.moviendo = ''; aplica(); marcas();
  if (it === 'neon') return pideTexto(); aviso(nuevoArco ? 'Listo. Le pusimos el arco para que se sostenga.' : `${ITEMS[it].n}: ¡quedó! Tócalo para moverlo o quitarlo.`);
}
function abreMenu(l, p) { menuL = l; menuEn = p.clone(); const it = est.puesto.get(l); $('menu').hidden = false; $('menu').querySelector('[data-a=texto]').hidden = it !== 'neon'; $('menu').querySelector('[data-a=mover]').hidden = !Object.values(L).some(x => x.id !== l && ITEMS[it].en.includes(x.tipo) && (!x.padre || est.puesto.has(x.padre))); aviso(ITEMS[it].n); ver(); }
function cierraMenu() { if ($('menu').hidden) return; $('menu').hidden = true; menuEn = null; }
$('menu').onclick = e => { const a = e.target.dataset.a; if (!a) return; const l = menuL; cierraMenu(); if (a === 'texto') return pideTexto(); if (a === 'mover') { est.item = est.puesto.get(l); est.moviendo = l; return apunta(); } for (const k of [...est.puesto.keys()]) if (k === l || k.startsWith(l + ':')) est.puesto.delete(k); est.ocasion = ''; aplica(); aviso('Quitado'); };
function pideTexto() { const t = prompt('¿Qué dice el letrero? (máximo 24 letras)', est.texto); if (t !== null && t.trim()) { est.texto = t.trim().slice(0, 24); aplica(); } aviso('Toca el letrero para cambiar el texto.'); }
function aplica() { vis?.pinta(est); pintaItems(); guarda(); }

/* ---------- paneles ---------- */
let avT = 0; function aviso(t, fijo) { const a = $('avi'); clearTimeout(avT); if (!t) { a.classList.add('no'); return; } a.textContent = t; a.classList.remove('no'); if (!fijo) avT = setTimeout(() => a.classList.add('no'), 3600); }
const ocup = () => ocupadas($('fecha').value, $('hora').value, MESAS.map(m => m.n));
const mide = () => { const pc = W() >= 1000; lat = pc && est.paso ? 418 : 0; document.documentElement.style.setProperty('--lat', lat + 'px'); altoPanelC = est.paso && !pc ? H() - ([...document.querySelectorAll('.pan')].find(p => !p.hidden)?.getBoundingClientRect().top ?? H()) : 0; document.documentElement.style.setProperty('--pan', altoPanelC + 'px'); };
function paso(n) {
  est.paso = n; if (est.item) suelta(); cierraMenu(); [0, 1, 2, 3].forEach(i => { $('p' + i).hidden = i !== n; }); $('atras').hidden = n === 0 || n === 3; $('atrasT').textContent = n === 1 ? 'Entrada' : 'Plano'; $('dim').hidden = n !== 1; $('frente').hidden = true; $('luz').hidden = n === 3 || (n === 1 && est.dim === 2);
  mide(); $('port').hidden = n !== 0; $('maq').hidden = !(n === 1 && est.dim === 3); $('plano2').hidden = !(n === 1 && est.dim === 2); $('esc').classList.toggle('si', n >= 2); aviso(''); marcas();
  if (n === 0) portada(); if (n === 1) { plano2(); tallaMaq(); marcaMesas(); $('lam').style.transform = ''; $('lam').style.opacity = ''; previos(); } if (n >= 2) vis?.talla(Math.min(H() * .62, n === 2 ? altoPanelC : 0), lat);
}
async function sienta(n) { // acercarse a la mesa mientras carga su foto, y quedar sentado ahí
  if (entrando || ocup().includes(n)) return; entrando = true; est.mesa = n; L = lugares(mesaDe(n)); const m = mesaDe(n), l = $('lam');
  if (ok3d) { if (est.paso === 1 && est.dim === 3 && !rm) { const [x, y] = enMaq(m.x, .8, m.z); l.style.transformOrigin = `${x * 100}% ${y * 100}%`; l.style.transform = 'scale(3.2)'; l.style.opacity = 0; } const t = setTimeout(() => aviso('Preparando tu mesa…', 1), 900); try { await Promise.all([vis.pon(m, est.noche), new Promise(r => setTimeout(r, rm || est.paso !== 1 ? 0 : 750))]); } catch { clearTimeout(t); entrando = false; l.style.transform = l.style.opacity = ''; return aviso('No cargó la vista. Revisa tu internet y toca la mesa otra vez.'); } clearTimeout(t); vis.pinta(est); }
  entrando = false; paso(2); vis?.frente(); guarda(); if (!est.item) aviso(ok3d ? 'Desliza para mirar el lugar' : 'Elige un montaje o una decoración');
}
function plano2() {
  const oc = ocup(), alto = altoPanelC; $('plano2').style.paddingBottom = alto + 14 + 'px'; $('plano2').style.paddingRight = lat + 12 + 'px'; const P = [];
  P.push(`<defs><pattern id="ry" width=".34" height=".34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".34" height=".34" fill="#3b2f2b"/><rect width=".16" height=".34" fill="#6e574f"/></pattern><pattern id="ps" width="1.175" height="1.175" patternUnits="userSpaceOnUse"><rect width="1.175" height="1.175" fill="#5a2c26"/><path d="M0 0H1.175M0 0V1.175" stroke="#7b4a40" stroke-width=".035"/></pattern></defs>`);
  P.push(`<path d="M${M.KX} 0H${M.W}V${M.D}H0V${M.KZ}H${M.KX}Z" fill="url(#ps)"/><rect width="${M.KX}" height="${M.KZ}" fill="#2a261f" stroke="#d9b26f" stroke-width=".07"/><text x="${M.KX / 2}" y="${M.KZ / 2}" font-size=".72" fill="#d9b26f">Cocina</text><rect x="${M.KX - .22}" y="${M.KZ - .22}" width=".5" height=".5" fill="#0d0b09" stroke="#d9b26f" stroke-width=".04"/><rect x="${M.KX + .05}" y="4.03" width=".24" height="2.15" rx=".1" fill="#4f7a45"/>`);
  P.push(`<path d="M${M.W} 0V8.2M0 ${M.D}H9.3" stroke="#d9b26f" stroke-width=".05" stroke-dasharray=".25 .22" fill="none"/>`);
  [[14.55, .75, 1], [14.55, 2.8, 1], [14.55, 5.1, 1], [14.55, 7.3, 1], [1.1, 11.75, 0], [4.9, 11.75, 0], [8.6, 11.75, 0]].forEach(([x, y, l]) => { const w = l ? .5 : 1.3, h = l ? 1.3 : .5; P.push(`<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx=".2" fill="#4f7a45"/>`); });
  P.push(`<g transform="translate(12.9 10.1) rotate(-45)"><rect x="-2.4" y="-1" width="4.8" height="2" rx=".12" fill="#17140f" stroke="#d9b26f" stroke-width=".07"/><text font-size=".62" y=".02">Entrada</text></g>`);
  MESAS.forEach(m => { const o = oc.includes(m.n), g = m.ala === 'd' ? 90 : 0; P.push(`<g class="m" data-n="${m.n}" role="button" tabindex="${o ? -1 : 0}" aria-disabled="${o}" aria-label="Mesa ${m.n}, ${o ? 'ocupada' : 'libre'}" transform="translate(${m.x} ${m.z})" ${o ? 'style="cursor:not-allowed"' : ''}><rect x="-1.2" y="-1.1" width="2.4" height="2.2" fill="transparent"/><g transform="rotate(${g})">${[[-1, -.38], [-1, .38], [1, -.38], [1, .38]].map(([a, b]) => `<rect x="${a * .72 - .2}" y="${b - .23}" width=".4" height=".46" rx=".13" fill="${o ? '#6e574f' : '#e6dcc2'}"/>`).join('')}<rect class="t" x="-.5" y="-.8" width="1" height="1.6" rx=".1" fill="${o ? 'url(#ry)' : '#8fc48a'}" stroke="${o ? '#8b766e' : '#dff2dc'}" stroke-width=".04"/></g><text font-size=".72" font-weight="700" style="fill:${o ? '#e0d2cb' : '#10200f'}">${m.n}</text></g>`); });
  $('plano2').innerHTML = `<svg viewBox="-.4 -.4 15.7 12.9" role="group" aria-label="Plano del lugar">${P.join('')}</svg>`;
}
$('plano2').onclick = e => { const g = e.target.closest('.m'); if (g) +g.dataset.n && sienta(+g.dataset.n); }; $('plano2').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { const g = e.target.closest('.m'); if (g) { e.preventDefault(); sienta(+g.dataset.n); } } };
function pintaItems() {
  document.querySelectorAll('.it').forEach(b => { b.setAttribute('aria-pressed', b.dataset.i === est.item); b.classList.toggle('ya', [...est.puesto.values()].includes(b.dataset.i)); });
  document.querySelectorAll('#ocas .chi').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === est.ocasion)); document.querySelectorAll('.pal').forEach(b => b.setAttribute('aria-checked', b.dataset.p === est.paleta)); $('limpiar').hidden = !est.puesto.size;
  $('reservar').textContent = est.puesto.size ? 'Reservar con esta decoración' : 'Reservar esta mesa';
}
const fondoPal = c => `conic-gradient(${c[0]} 0 40%,${c[1]} 0 75%,${c[2]} 0)`;
$('ocas').innerHTML = Object.entries(OCASIONES).map(([k, o]) => `<button class="chi" data-o="${k}">${o.n}</button>`).join('');
$('ocas').onclick = e => { const k = e.target.dataset.o, o = OCASIONES[k]; if (!o) return; if (est.item) suelta(); cierraMenu(); est.ocasion = k; est.paleta = o.p; est.texto = o.t; est.puesto = new Map(Object.entries(o.d)); aplica(); aviso(`Toca cualquier cosa para moverla o quitarla.`); };
$('pals').innerHTML = Object.entries(PALETAS).map(([k, p]) => `<button class="pal" role="radio" data-p="${k}" aria-label="${p.n}" title="${p.n}"><i style="background:${fondoPal(p.c)}"></i></button>`).join('');
$('pals').onclick = e => { const b = e.target.closest('.pal'); if (!b) return; est.paleta = b.dataset.p; aplica(); aviso(PALETAS[est.paleta].n); };
$('items').innerHTML = Object.entries(ITEMS).map(([k, i]) => `<button class="it" data-i="${k}" aria-pressed="false"><img alt="" width="62" height="56" src="img/mini_${k}.webp"><span>${i.n}</span></button>`).join('');
$('items').onclick = e => { const b = e.target.closest('.it'); if (b) ok3d ? elige(b.dataset.i) : (() => { const l = Object.values(L).find(x => ITEMS[b.dataset.i].en.includes(x.tipo) && !est.puesto.has(x.id)); if (l) { est.item = b.dataset.i; pon(l.id); } })(); };
$('limpiar').onclick = () => { if (est.item) suelta(); cierraMenu(); est.puesto.clear(); est.ocasion = ''; aplica(); aviso('Mesa sin decoración'); };
$('empezar').onclick = () => paso(1); $('atras').onclick = () => paso(est.paso === 1 ? 0 : 1); $('reservar').onclick = () => { resumen(); paso(3); $('p3').scrollTop = 0; }; $('cerrar').onclick = () => paso(2);
$('dim').onclick = e => { const d = +e.target.dataset.d; if (!d) return; est.dim = d; botonesDim(); paso(1); };
const botonesDim = () => $('dim').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === est.dim));
$('frente').onclick = () => { cierraMenu(); vis.girarA(L.pared.punto.clone().setY(1.2), rm); };
const SOL = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/></svg>', LUN = '<svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg>';
function luz() { $('luz').innerHTML = est.noche ? SOL : LUN; $('luz').setAttribute('aria-label', est.noche ? 'Ver de día' : 'Ver de noche'); $('luz').title = est.noche ? 'Ver de día' : 'Ver de noche'; if (est.paso === 0) portada(); if (est.paso === 1) { pintaMaq(); previos(); } if (est.paso >= 2 && vis) vis.pon(mesaDe(est.mesa), est.noche).then(() => vis.pinta(est), () => aviso('No cargó la vista. Revisa tu internet.')); }
$('luz').onclick = () => { est.noche = !est.noche; luz(); aviso(est.noche ? 'Así se ve de noche' : 'Así se ve de día'); };
const fechaL = () => new Date($('fecha').value + 'T12:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }), horaL = () => { const [h, m] = $('hora').value.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`; };
function cambioFecha() { if (!$('fecha').value) $('fecha').value = ISO(new Date()); const h = +$('hora').value.slice(0, 2); est.noche = h >= 18 || h < 6; if (est.paso === 1) { luz(); plano2(); marcaMesas(); } }
$('fecha').onchange = $('hora').onchange = cambioFecha;
const pers = d => { est.personas = Math.max(1, Math.min(40, est.personas + d)); $('pers').textContent = est.personas; if (est.personas > CONFIG.porMesa && d > 0) aviso('Elige tu mesa principal. El restaurante te confirma cómo juntar las demás.'); }; $('menos').onclick = () => pers(-1); $('masp').onclick = () => pers(1);
const lista = () => [...est.puesto].sort((a, b) => Object.keys(L).indexOf(a[0]) - Object.keys(L).indexOf(b[0])).map(([k, i]) => ITEMS[i].n + (i === 'neon' ? ` «${est.texto}»` : '') + (L[k].padre ? ' (en el arco)' : ` (${L[k].donde})`));
function resumen() { const r = $('resumen'); r.textContent = ''; const f = (a, b) => { const d = document.createElement('div'), s = document.createElement('b'); s.textContent = a + ' '; d.append(s, b); r.append(d); }; f('Mesa ' + est.mesa, `para ${est.personas} ${est.personas === 1 ? 'persona' : 'personas'}`); f('Cuándo', `${fechaL()}, ${horaL()}`); if (est.puesto.size) { f('Decoración', [...est.puesto.values()].map(i => ITEMS[i].n + (i === 'neon' ? ` «${est.texto}»` : '')).join(', ')); f('Colores', PALETAS[est.paleta].n); } else f('Decoración', 'ninguna'); $('err').hidden = true; }
$('enviar').onclick = () => {
  const n = $('nombre').value.trim(), err = t => { $('err').textContent = t; $('err').hidden = false; }; $('nombre').setAttribute('aria-invalid', !n); if (!n) { err('Escribe el nombre de la reserva.'); $('nombre').focus(); return; }
  if (new Date($('fecha').value + 'T' + $('hora').value) < new Date()) return err('Esa hora ya pasó. Vuelve al plano y elige otra.');
  const t = ['Hola, quiero hacer una reserva en 180°.', '', `*Nombre:* ${n}`, `*Día:* ${fechaL()}`, `*Hora:* ${horaL()}`, `*Personas:* ${est.personas}`, `*Mesa:* ${est.mesa}`]; if (est.ocasion) t.push(`*Ocasión:* ${OCASIONES[est.ocasion].n}`); if (est.puesto.size) { t.push('', '*Decoración:*', ...lista().map(x => '- ' + x), `*Colores:* ${PALETAS[est.paleta].n}`); } const no = $('nota').value.trim(); if (no) t.push('', `*Nota:* ${no}`); if (est.puesto.size && location.protocol === 'https:') t.push('', 'Así la imagino: ' + location.href);
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t.join('\n'))}`, '_blank', 'noopener');
};
// el diseño viaja en el enlace (sin datos personales)
function guarda() { const q = new URLSearchParams(); if (est.mesa) q.set('m', est.mesa); q.set('p', est.paleta); q.set('t', est.texto); if (est.ocasion) q.set('o', est.ocasion); if (est.puesto.size) q.set('d', [...est.puesto].map(([k, i]) => k + '~' + i).join(',')); history.replaceState(null, '', '#' + q); }
function lee() { const q = new URLSearchParams(location.hash.slice(1)), m = +q.get('m'); if (!mesaDe(m)) return false; est.mesa = m; L = lugares(mesaDe(m)); if (PALETAS[q.get('p')]) est.paleta = q.get('p'); if (q.get('t')) est.texto = q.get('t').slice(0, 24); if (OCASIONES[q.get('o')]) est.ocasion = q.get('o'); (q.get('d') || '').split(',').forEach(x => { const [k, i] = x.split('~'); if (L[k] && ITEMS[i]?.en.includes(L[k].tipo)) est.puesto.set(k, i); }); for (const k of [...est.puesto.keys()]) if (L[k].padre && est.puesto.get(L[k].padre) !== 'arco') est.puesto.delete(k); return est.puesto.size > 0; }

/* ---------- arranque ---------- */
{ const h = new Date(); $('fecha').min = ISO(h); if (h.getHours() >= 18) h.setDate(h.getDate() + 1); $('fecha').value = ISO(h); $('hora').innerHTML = Array.from({ length: 28 }, (_, i) => { const m = 480 + i * 30, a = m / 60 | 0, b = String(m % 60).padStart(2, '0'); return `<option value="${String(a).padStart(2, '0')}:${b}">${a % 12 || 12}:${b} ${a < 12 ? 'a. m.' : 'p. m.'}</option>`; }).join(''); $('hora').value = '19:00'; $('ej').hidden = !CONFIG.ejemplo; }
botonesDim(); luz(); const conDiseno = lee(); pintaItems(); if (!conDiseno) paso(0);
await Promise.race([Promise.all(['700 80px "Bodoni Moda"', '80px Sacramento', '700 40px Jost'].map(f => document.fonts.load(f, 'Aá180'))), new Promise(r => setTimeout(r, 4000))]);
if (ok3d) requestAnimationFrame(cuadro);
if (est.paso === 0) cuadroMaq(maq.g);
if (conDiseno) { await sienta(est.mesa); if (est.paso !== 2) paso(1); }
{ const g = document.createElement('div'); g.id = 'gira'; g.textContent = 'Arrastra para girar'; $('maq').append(g); }
addEventListener('resize', () => { mide(); if (est.paso === 0) portada(); if (est.paso === 1) { tallaMaq(); plano2(); } if (est.paso >= 2) vis?.talla(Math.min(H() * .62, est.paso === 2 ? altoPanelC : 0), lat); });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (est.item) suelta(); else if (est.paso === 3) paso(2); else cierraMenu(); } if (est.paso === 2 && vis && e.key.startsWith('Arrow') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { const m = vis.mira; m.yaw += e.key === 'ArrowLeft' ? .12 : e.key === 'ArrowRight' ? -.12 : 0; m.pitch += e.key === 'ArrowUp' ? .08 : e.key === 'ArrowDown' ? -.08 : 0; ver(); } if (est.paso === 1 && est.dim === 3 && !/INPUT|SELECT/.test(e.target.tagName) && /Arrow(Left|Right)/.test(e.key)) { maq.g = Math.max(0, Math.min(GIROS.length - 1, maq.g + (e.key === 'ArrowLeft' ? -1 : 1))); pintaMaq(); } });
if (/[?&]debug/.test(location.search)) window.__r = { est, vis, get mks() { return mks; }, get L() { return L; } };
