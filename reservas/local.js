// Medidas y mesas del local, sacadas del video que mandó el restaurante. En metros y ESTIMADAS por perspectiva: se corrigen aquí.
// El modelo que se hornea está en render/modelo.js; si cambian los muros hay que hornear de nuevo. Mover una mesa no lo necesita.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// La cocina y la barra (x 0..KX, z K0..K1) quedan en el centro y la terraza las rodea en U: frente (z > K1), pasillo (x > KX) y atrás (z < K0)
export const M = { W: 12.8, D: 18.6, KX: 8.4, K0: 5.6, K1: 13, alto: 3.3 };
const PI = Math.PI;
// zonas: q = hacia dónde mira quien está sentado viendo el fondo, en cuartos de vuelta · base = distancia del fondo · pared = el fondo es un muro de la cocina
export const ZONAS = {
  fw: { q: 0, base: M.K1, pared: 1, luz: 'f' },   // frente, contra la pared
  fc: { q: 2, base: -M.D, luz: 'f' },             // frente, contra la calle
  d: { q: 3, base: -M.W, luz: 'd' },              // pasillo
  bw: { q: 2, base: -M.K0, pared: 1, luz: 'b' },  // atrás, contra la pared
  bc: { q: 0, base: 0, luz: 'b' },                // atrás, contra la calle
  dw: { q: 1, base: M.KX, pared: 1, luz: 'd' },   // pasillo, contra la pared (solo si alguien corre una mesa hasta ahí)
};
for (const z of Object.values(ZONAS)) z.rot = z.q * PI / 2;
export const zonaDe = (x, z) => x > M.KX && (z > M.K0 / 2 || x > M.KX + 1.6) || z > M.K0 && z < M.K1 ? (x < M.KX + 1.8 && z > M.K0 && z < M.K1 ? 'dw' : 'd') : z > M.K1 ? (z < M.K1 + 2.8 ? 'fw' : 'fc') : z > M.K0 / 2 ? 'bw' : 'bc';
// numeración y distribución del plano que mandó el restaurante; las distancias salen del video
export const MESAS = [
  [7.1, 17.1], [4.65, 17.1], [2.2, 17.1], [2.6, 14.5], [7.0, 14.5],                      // 1-3 frente a la calle, 4 el mural, 5 el ventanal
  [11.3, 10.6], [11.3, 8.35], [11.3, 6.1], [11.3, 3.85], [11.3, 1.6],                    // 6-10 pasillo, de la entrada hacia atrás
  [5.2, 4.1], [3.1, 4.1], [1.1, 4.1], [1.1, 1.5], [3.2, 1.5], [5.3, 1.5], [8.2, 1.5],    // 11-13 contra la pared de atrás, 14-17 contra la calle de atrás
].map(([x, z], i) => ({ n: i + 1, x, z, ala: zonaDe(x, z) }));
// lo que se puede hacer con un punto respecto al fondo de su zona: u a lo largo (derecha +), w hacia adentro
export const enZona = (x, z, k, x0, z0) => { const { rot, base } = ZONAS[k], s = Math.round(Math.sin(rot)), c = Math.round(Math.cos(rot)); return { u: (x - x0) * c - (z - z0) * s, w: x * s + z * c - base }; };
export const deZona = (u, w, k, x0, z0) => { const { rot, base } = ZONAS[k], s = Math.round(Math.sin(rot)), c = Math.round(Math.cos(rot)); return [c ? x0 + u * c : (w + base) * s, s ? z0 - u * s : (w + base) * c]; };
export const GIRO = 1; // todas van atravesadas: el lado largo sale de la pared hacia la calle
// lo que no se mueve: [x0, x1, z0, z1] (columnas, espejo, materas y pórtico)
export const FIJOS = [
  [8.1, 8.75, 12.65, 13.35], [7.62, 8.5, 13, 13.6], [8.1, 8.75, 9.05, 9.55], [8.1, 8.75, 5.25, 5.95], [4, 4.5, 13, 13.32], [3.35, 3.85, 5.28, 5.6],
  [4.58, 5.32, 13, 13.52], [7.02, 7.58, 13, 13.5], [1.92, 2.28, 5.1, 5.6], [.1, .58, 14.95, 15.85], [8.15, 8.96, 18, 18.8], [12.45, 13.3, 18, 18.8],
];
export const LAMPARAS = [[7.1, 17.1], [4.65, 17.1], [2.2, 17.1], [9.7, 14.3]];
export const PUERTAS = [[5.92, M.K1], [7.2, M.K0]]; // las dos entradas al salón de adentro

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
