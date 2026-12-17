/* Carta interactiva · núcleo compartido (datos de ejemplo + platos SVG por capas + ficha + visor 3D) */
(function () {
  const cats = window.MENU_CATS || [
    { id: 'entradas', n: 'Entradas' },
    { id: 'fuertes', n: 'Platos fuertes' },
    { id: 'postres', n: 'Postres' },
    { id: 'bebidas', n: 'Bebidas' }
  ];

  const platos = window.MENU_PLATOS || [
    { id: 'arepa', cat: 'entradas', n: 'Arepa de choclo', w: 'AREPA', p: 16000, col: '#e8a317', col2: '#fff3c9',
      d: 'Choclo dulce a la plancha, queso campesino que se derrite y mantequilla de la casa.',
      tags: ['Vegetariano'], al: ['Lácteos'], st: [3, 0, 2, 4], gap: 70,
      L: [{ t: 'disc', c: '#f2c14e', r: 120, h: 22, l: 'Arepa de choclo', k: 260 },
          { t: 'sc', it: 'seed', c: '#d99a1e', n: 34, s: 6, r: 110, l: 'Granos de choclo', k: 20 },
          { t: 'sq', c: '#fff3d1', r: 92, h: 4, l: 'Queso campesino', k: 150 },
          { t: 'sc', it: 'cube', c: '#ffe08a', n: 1, s: 20, r: 1, l: 'Mantequilla', k: 70 }] },
    { id: 'pizza', cat: 'fuertes', n: 'Pizza Diavola', w: 'DIAVOLA', p: 42000, col: '#c8341f', col2: '#ffd9c7', glb: 'pizza.glb',
      d: 'Masa madre de 48 horas, pomodoro, mozzarella fior di latte, pepperoni picante y albahaca.',
      tags: ['Picante', 'Favorito'], al: ['Gluten', 'Lácteos'], st: [5, 4, 4, 5], gap: 56,
      L: [{ t: 'disc', c: '#e0a35c', r: 150, h: 14, l: 'Masa madre 48 h', k: 410 },
          { t: 'disc', c: '#b8321f', r: 137, h: 4, l: 'Salsa pomodoro', k: 45 },
          { t: 'wave', c: '#f6dc8a', r: 131, h: 5, l: 'Mozzarella', k: 240 },
          { t: 'sc', it: 'circ', c: '#a92a22', n: 11, s: 18, r: 112, l: 'Pepperoni', k: 150 },
          { t: 'sc', it: 'leaf', c: '#3f8f3a', n: 7, s: 14, r: 100, l: 'Albahaca', k: 2 }] },
    { id: 'burger', cat: 'fuertes', n: 'Hamburguesa Fogón', w: 'FOGÓN', p: 38000, col: '#d9822b', col2: '#ffe6c4', glb: 'hamburguesa.glb',
      d: 'Carne madurada de 180 g a la brasa, cheddar fundido, tomate, lechuga y pan brioche.',
      tags: ['Favorito'], al: ['Gluten', 'Lácteos', 'Ajonjolí'], st: [4, 1, 5, 2], gap: 44,
      L: [{ t: 'disc', c: '#d99a4e', r: 104, h: 26, l: 'Pan brioche', k: 180 },
          { t: 'wave', c: '#5a3322', r: 112, h: 24, l: 'Carne 180 g', k: 390, wv: .03 },
          { t: 'sq', c: '#f7b928', r: 118, h: 4, l: 'Cheddar', k: 110 },
          { t: 'disc', c: '#d63a30', r: 96, h: 8, l: 'Tomate', k: 5 },
          { t: 'wave', c: '#79b84a', r: 120, h: 5, l: 'Lechuga', k: 3, wv: .08 },
          { t: 'dome', c: '#de9440', r: 108, h: 0, dh: 74, l: 'Pan brioche', k: 180 }] },
    { id: 'pasta', cat: 'fuertes', n: 'Spaghetti pomodoro', w: 'PASTA', p: 34000, col: '#d1452c', col2: '#fff0d6',
      d: 'Spaghetti al dente, salsa de tomate asado, parmesano de 24 meses y albahaca.',
      tags: ['Vegetariano'], al: ['Gluten', 'Lácteos'], st: [3, 1, 4, 3], gap: 56,
      L: [{ t: 'disc', c: '#f4f1ea', r: 160, h: 8, l: '', k: 0 },
          { t: 'nest', c: '#f1c867', r: 118, h: 16, l: 'Spaghetti', k: 380 },
          { t: 'wave', c: '#c93b25', r: 78, h: 7, l: 'Pomodoro asado', k: 70, wv: .1 },
          { t: 'sc', it: 'flake', c: '#fff5d6', n: 24, s: 6, r: 70, l: 'Parmesano', k: 60 },
          { t: 'sc', it: 'leaf', c: '#3f8f3a', n: 3, s: 17, r: 26, l: 'Albahaca', k: 1 }] },
    { id: 'bowl', cat: 'fuertes', n: 'Bowl Pacífico', w: 'PACÍFICO', p: 36000, col: '#1f7a8c', col2: '#d6f3ee',
      d: 'Arroz de coco, salmón curado en panela, aguacate, mango y ajonjolí negro.',
      tags: ['Sin gluten'], al: ['Pescado', 'Ajonjolí'], st: [3, 1, 3, 2], gap: 50,
      L: [{ t: 'bowl', c: '#f2efe8', r: 140, h: 0, l: '', k: 0 },
          { t: 'wave', c: '#fbf7ec', r: 124, h: 8, l: 'Arroz de coco', k: 260, wv: .05 },
          { t: 'sc', it: 'cube', c: '#f08a5d', n: 9, s: 17, r: 78, l: 'Salmón curado', k: 210 },
          { t: 'sc', it: 'slice', c: '#8cbf3f', n: 6, s: 22, r: 96, l: 'Aguacate', k: 120 },
          { t: 'sc', it: 'cube', c: '#ffc23a', n: 7, s: 12, r: 100, l: 'Mango', k: 40 },
          { t: 'sc', it: 'seed', c: '#262626', n: 44, s: 4, r: 112, l: 'Ajonjolí negro', k: 20 }] },
    { id: 'torta', cat: 'postres', n: 'Torta de cacao', w: 'CACAO', p: 18000, col: '#5b2c1c', col2: '#f6dcd0',
      d: 'Bizcocho húmedo de cacao colombiano, ganache al 70 % y frutos rojos.',
      tags: ['Para compartir'], al: ['Gluten', 'Huevo', 'Lácteos'], st: [5, 0, 3, 5], gap: 48,
      L: [{ t: 'disc', c: '#f4f1ea', r: 140, h: 6, l: '', k: 0 },
          { t: 'disc', c: '#4a2a1c', r: 100, h: 34, l: 'Bizcocho de cacao', k: 220 },
          { t: 'disc', c: '#2c160e', r: 101, h: 10, l: 'Ganache 70 %', k: 160 },
          { t: 'disc', c: '#4a2a1c', r: 100, h: 34, l: 'Bizcocho de cacao', k: 220 },
          { t: 'wave', c: '#2c160e', r: 103, h: 8, l: 'Cobertura', k: 90, wv: .04 },
          { t: 'sc', it: 'berry', c: '#c2183b', n: 9, s: 13, r: 68, l: 'Frutos rojos', k: 15 }] },
    { id: 'limonada', cat: 'bebidas', n: 'Limonada de coco', w: 'COCO', p: 12000, col: '#2e9e6b', col2: '#e3f7ea',
      d: 'Limón mandarino, leche de coco y hierbabuena, bien fría.',
      tags: ['Vegano'], al: [], st: [2, 0, 3, 1], gap: 58,
      L: [{ t: 'glass', c: '#f3eedc', r: 78, h: 170, l: 'Limonada de coco', k: 210 },
          { t: 'sc', it: 'ice', c: '#e9f8ff', n: 5, s: 24, r: 50, l: 'Hielo', k: 0 },
          { t: 'sc', it: 'slice', c: '#9ccc3c', n: 1, s: 40, r: 1, l: 'Limón', k: 2 },
          { t: 'sc', it: 'leaf', c: '#2f8f4e', n: 4, s: 15, r: 30, l: 'Hierbabuena', k: 0 }] }
  ];
  platos.forEach(p => p.kcal = p.kcal || (p.L || []).reduce((a, l) => a + (l.k || 0), 0));
  const statN = ['Sabor', 'Picante', 'Porción', 'Antojo'];

  const fmt = v => '$' + v.toLocaleString('es-CO');
  const K = 0.42, W = 440, H = 440, CX = 220;

  function shade(hex, f) {
    let n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
  }
  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const E = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ex}/>`;
  function wavy(y, r, a, n, f) {
    let d = '';
    for (let i = 0; i <= 72; i++) { const t = i / 72 * Math.PI * 2, rr = r * (1 + a * Math.sin(t * n)); d += (i ? 'L' : 'M') + (CX + rr * Math.cos(t)).toFixed(1) + ',' + (y + rr * K * Math.sin(t)).toFixed(1); }
    return `<path d="${d}Z" fill="${f}"/>`;
  }
  function body(y, r, h, c) { // lateral de un disco
    return `<path d="M${CX - r},${y} L${CX - r},${y + h} A${r},${r * K} 0 0 0 ${CX + r},${y + h} L${CX + r},${y} Z" fill="${shade(c, -.28)}"/>`;
  }
  function item(it, x, y, s, c, R) {
    const a = (R() * 360) | 0;
    switch (it) {
      case 'circ': return E(x, y, s, s * K * 1.6, c) + E(x - s * .25, y - s * .15, s * .35, s * .18, shade(c, .3), 'opacity=".6"');
      case 'leaf': return `<path transform="translate(${x},${y}) rotate(${a}) scale(1,.6)" d="M${-s},0 Q0,${-s * .9} ${s},0 Q0,${s * .9} ${-s},0Z" fill="${c}"/><path transform="translate(${x},${y}) rotate(${a}) scale(1,.6)" d="M${-s * .8},0 L${s * .8},0" stroke="${shade(c, .35)}" stroke-width="1.2"/>`;
      case 'seed': return E(x, y, s * .9, s * .45, c);
      case 'flake': return `<rect x="${x}" y="${y}" width="${s * 1.6}" height="${s * .6}" rx="1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
      case 'cube': return `<g transform="translate(${x},${y})"><path d="M${-s},0 L0,${-s * .5} L${s},0 L0,${s * .5}Z" fill="${shade(c, .15)}"/><path d="M${-s},0 L0,${s * .5} L0,${s * 1.2} L${-s},${s * .7}Z" fill="${shade(c, -.12)}"/><path d="M${s},0 L0,${s * .5} L0,${s * 1.2} L${s},${s * .7}Z" fill="${shade(c, -.25)}"/></g>`;
      case 'slice': return `<g transform="translate(${x},${y}) rotate(${a % 60 - 30}) scale(1,.55)"><circle r="${s}" fill="${shade(c, -.15)}"/><circle r="${s * .82}" fill="${shade(c, .45)}"/>${it === 'slice' && s > 30 ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M0,0 L${s * .75 * Math.cos(i * .785)},${s * .75 * Math.sin(i * .785)}" stroke="${shade(c, .1)}" stroke-width="3"/>`).join('') : `<circle r="${s * .35}" fill="#7a4b22"/>`}</g>`;
      case 'berry': return `<circle cx="${x}" cy="${y - s * .5}" r="${s}" fill="${c}"/><circle cx="${x - s * .3}" cy="${y - s * .85}" r="${s * .3}" fill="#fff" opacity=".35"/>`;
      case 'drop': return `<path transform="translate(${x},${y})" d="M${-s},0 C${-s},${-s} ${s},${-s} ${s},0 C${s},${s * .5} ${-s},${s * .5} ${-s},0Z" fill="${c}"/><ellipse cx="${x - s * .3}" cy="${y - s * .3}" rx="${s * .35}" ry="${s * .15}" fill="#fff" opacity=".6"/>`;
      case 'ice': return `<g transform="translate(${x},${y - s})" opacity=".85"><path d="M${-s * .7},0 L0,${-s * .4} L${s * .7},0 L0,${s * .4}Z" fill="#ffffff"/><path d="M${-s * .7},0 L0,${s * .4} L0,${s * 1.1} L${-s * .7},${s * .7}Z" fill="#d3eef9"/><path d="M${s * .7},0 L0,${s * .4} L0,${s * 1.1} L${s * .7},${s * .7}Z" fill="#b9e1f2"/></g>`;
    }
    return '';
  }
  function layerSVG(l, y, i, pid) {
    const R = rng(i * 97 + pid.length * 13 + 5);
    const { t, c, r, h } = l;
    switch (t) {
      case 'disc': return body(y, r, h, c) + E(CX, y, r, r * K, c) + E(CX - r * .2, y - r * K * .3, r * .55, r * K * .35, '#fff', 'opacity=".12"');
      case 'wave': return body(y, r * .97, h, c) + wavy(y, r, l.wv || .05, 9, c) + E(CX - r * .2, y - r * K * .25, r * .5, r * K * .3, '#fff', 'opacity=".18"');
      case 'sq': { const s = r; let d = `<path d="M${CX - s},${y} L${CX},${y - s * K} L${CX + s},${y} L${CX},${y + s * K}Z" fill="${c}"/>`;
        d += `<path d="M${CX - 18},${y + s * K - 18} q4,30 10,28 q6,-2 6,-26Z" fill="${shade(c, -.08)}"/><path d="M${CX + 40},${y + s * K * .62} q3,22 8,20 q5,-2 4,-22Z" fill="${shade(c, -.08)}"/>`; return d; }
      case 'dome': { const dh = l.dh; let d = `<path d="M${CX - r},${y} A${r},${dh} 0 0 1 ${CX + r},${y} A${r},${r * K} 0 0 1 ${CX - r},${y}Z" fill="${c}"/>`;
        d += `<path d="M${CX - r * .55},${y - dh * .55} A${r * .55},${dh * .35} 0 0 1 ${CX + r * .1},${y - dh * .9}" stroke="#fff" stroke-opacity=".3" stroke-width="10" fill="none" stroke-linecap="round"/>`;
        for (let k = 0; k < 26; k++) { const u = R() * 2 - 1, v = R(); const x = CX + u * r * .85, yy = y - dh * Math.sqrt(Math.max(0, 1 - u * u)) * (.25 + v * .7); d += `<ellipse cx="${x}" cy="${yy}" rx="4" ry="2" fill="#fbf1d8" transform="rotate(${(R() * 60 - 30) | 0} ${x} ${yy})"/>`; }
        return d; }
      case 'bowl': return `<path d="M${CX - r},${y} A${r},${r * .72} 0 0 0 ${CX + r},${y}Z" fill="${shade(c, -.12)}"/>` + E(CX, y + r * .74, r * .38, r * K * .3, shade(c, -.3)) + `<path d="M${CX - r},${y} A${r},${r * .72} 0 0 0 ${CX + r},${y}Z" fill="${c}" opacity=".0"/>` + E(CX, y, r, r * K, shade(c, .4)) + E(CX, y + 4, r * .93, r * K * .88, shade(c, -.22));
      case 'glass': return `<path d="M${CX - r * 1.12},${y - 18} L${CX - r},${y + h} A${r},${r * K} 0 0 0 ${CX + r},${y + h} L${CX + r * 1.12},${y - 18}Z" fill="#dff3f7" opacity=".55"/>` + body(y, r * 1.08, h, c) + E(CX, y, r * 1.08, r * 1.08 * K, shade(c, .3)) + E(CX, y - 18, r * 1.12, r * 1.12 * K, 'none', 'stroke="#ffffff" stroke-width="3" opacity=".8"') + `<path d="M${CX - r * .8},${y + 20} L${CX - r * .72},${y + h - 10}" stroke="#fff" stroke-width="7" opacity=".45" stroke-linecap="round"/>`;
      case 'nest': { let d = body(y, r * .9, h, c) + E(CX, y, r, r * K, shade(c, -.1));
        for (let k = 0; k < 34; k++) { const a = R() * 6.28, rr = R() * r * .85, x = CX + rr * Math.cos(a), yy = y + rr * K * Math.sin(a), q = R() * 6.28, L = 20 + R() * 30;
          d += `<path d="M${(x - L * Math.cos(q)).toFixed(1)},${(yy - L * K * Math.sin(q)).toFixed(1)} Q${(x + 15 * Math.sin(q)).toFixed(1)},${(yy + 8).toFixed(1)} ${(x + L * Math.cos(q)).toFixed(1)},${(yy + L * K * Math.sin(q)).toFixed(1)}" stroke="${k % 3 ? c : shade(c, .25)}" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
        return d; }
      case 'sc': { let d = '', pts = [];
        for (let k = 0; k < l.n; k++) { const a = k / l.n * 6.28 + R() * .8, rr = l.n === 1 ? 0 : Math.sqrt(R() * .85 + .15) * l.r; pts.push([CX + rr * Math.cos(a), y + rr * K * Math.sin(a)]); }
        pts.sort((a, b) => a[1] - b[1]).forEach(([x, yy]) => d += item(l.it, x, yy, l.s, c, R));
        return d; }
    }
    return '';
  }

  /* Devuelve SVG con capas .ly (data-dy = desplazamiento al explotar) y etiquetas .lb */
  function dishSVG(p, opt = {}) {
    const L = p.L, n = L.length;
    const ext = l => l.t === 'dome' ? l.dh : l.t === 'sc' ? l.s * 1.4 : 0;
    let tot = L.reduce((a, l) => a + (l.h || 0), 0) + ext(L[n - 1]);
    const base = l0 => l0.t === 'glass' || l0.t === 'bowl' ? 0 : l0.h;
    const gap = p.gap;
    const spread = (n - 1) * gap;
    let y0 = H / 2 + tot / 2 + (L[0].t === 'bowl' ? -50 : 0) + (L[0].t === 'glass' ? -L[0].h + 30 : 0);
    if (L[0].t === 'glass') y0 = H / 2 - 20;
    let y = y0, out = '', labels = '';
    const ys = [];
    L.forEach((l, i) => {
      if (i === 0) { y = y0 - (l.t === 'glass' ? 0 : l.h); }
      else if (l.t !== 'sc') y = y - l.h;
      else y = y - 2;
      ys.push(y);
    });
    // al explotar: capa i sube gap*i, todo baja spread/2 para centrar
    const lift = i => -i * gap + spread * .5 - (L[0].t === 'glass' ? spread * .4 : 0);
    const sh = E(CX, y0 + (L[0].t === 'bowl' ? L[0].r * .7 : L[0].t === 'glass' ? L[0].h : L[0].h) + 6, L[0].r * 1.05, L[0].r * K * 1.05, '#000', opt.lite ? 'class="sh" opacity=".1"' : 'class="sh" opacity=".18" filter="url(#bl' + p.id + ')"');
    L.forEach((l, i) => {
      out += `<g class="ly" data-dy="${lift(i).toFixed(1)}"><g class="br">${layerSVG(l, ys[i], i, p.id)}</g></g>`;
      if (l.l) {
        const right = i % 2 === 0, ly = ys[i] + lift(i) - (l.t === 'dome' ? l.dh * .5 : 0);
        const x1 = right ? CX + Math.min(l.r, 120) * .7 : CX - Math.min(l.r, 120) * .7, x2 = right ? W - 6 : 6;
        labels += `<g class="lb"><path d="M${x1},${ly} L${right ? x2 - 4 : x2 + 4},${ly}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 3" opacity=".7"/><circle cx="${x1}" cy="${ly}" r="3.5" fill="currentColor"/>` +
          `<text x="${x2}" y="${ly - 7}" text-anchor="${right ? 'end' : 'start'}" class="lbt">${l.l}</text>` + (l.k ? `<text x="${x2}" y="${ly + 17}" text-anchor="${right ? 'end' : 'start'}" class="lbk">${l.k} kcal</text>` : '') + '</g>';
      }
    });
    return `<svg class="dish" viewBox="0 0 ${W} ${H}" role="img" aria-label="${p.n}" overflow="visible"><defs><filter id="bl${p.id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter></defs>${sh}<g class="stack">${out}</g>${opt.labels === false ? '' : `<g class="lbs" opacity="0">${labels}</g>`}</svg>`;
  }

  function wave(y, amp, ph) { let pts = []; for (let i = 0; i <= 12; i++) { const x = i / 12 * 100; pts.push(`${x.toFixed(1)}% ${(y + Math.sin(i * 1.3 + ph) * amp).toFixed(2)}%`); } return pts; }
  function visual(p, opt = {}) {
    if (p.cut) {
      const sl = p.slices || [[0, 1]], n = sl.length, gap = opt.gap || 9;
      const lys = sl.map((s, i) => {
        const top = s[0] * 100, bot = s[1] * 100, w = 1.2;
        const poly = (i ? wave(top, w, i) : ['0% -10%', '100% -10%']).concat(i < n - 1 ? wave(bot, w, i + 1).reverse() : ['100% 110%', '0% 110%']);
        const dy = ((n - 1 - i) - (n - 1) / 2) * -gap;
        return `<div class="ly cl" data-dy="${dy * 1}" data-pct="1"><img src="${p.cut}" alt="" draggable="false" style="clip-path:polygon(${poly.join(',')})" loading="${opt.eager ? 'eager' : 'lazy'}" decoding="async"></div>`;
      }).join('');
      const lbs = sl.some(s => s[2]) ? `<div class="lbs hl" style="opacity:0">${sl.map((s, i) => s[2] ? `<span class="hlb ${i % 2 ? 'l' : 'r'}" style="top:${(((s[0] + s[1]) / 2) * 100).toFixed(1)}%" data-i="${i}"><b>${s[2]}</b>${s[3] ? `<small>${s[3]} kcal</small>` : ''}</span>` : '').join('')}</div>` : '';
      return `<div class="cutw dish" style="aspect-ratio:${p.ar}" role="img" aria-label="${p.n}"><div class="gsh"></div>${lys}${lbs}</div>`;
    }
    if (p.foto) return `<img class="dish foto" src="${p.foto}" alt="${p.n}" loading="${opt.eager ? 'eager' : 'lazy'}" decoding="async">`;
    if (p.img) return `<img class="ph" src="${p.img}" alt="${p.n}" loading="${opt.eager ? 'eager' : 'lazy'}" decoding="async">`;
    return dishSVG(p, opt);
  }
  function explode(svg, on, opt = {}) {
    const g = window.gsap; if (!g || !svg) return;
    const lys = svg.querySelectorAll('.ly');
    g.to(lys, { yPercent: i => on && lys[i].dataset.pct ? +lys[i].dataset.dy : 0, y: i => on && !lys[i].dataset.pct ? +lys[i].dataset.dy : 0, duration: opt.d || .9, ease: on ? 'expo.out' : 'power3.inOut', stagger: on ? .04 : -.03, overwrite: true });
    const lbs = svg.querySelector('.lbs');
    if (lbs) g.to(lbs, { opacity: on ? 1 : 0, duration: on ? .5 : .2, delay: on ? .35 : 0, overwrite: true });
  }
  /* timeline para scroll (scrub) */
  function explodeTL(svg) {
    const g = window.gsap, lys = svg.querySelectorAll('.ly'), tl = g.timeline();
    tl.to(lys, { y: i => +lys[i].dataset.dy, ease: 'none', stagger: .02, duration: 1 }, 0);
    const lb = svg.querySelectorAll('.lb');
    lb.forEach((b, i) => tl.fromTo(b, { opacity: 0, x: (i % 2 ? -12 : 12) }, { opacity: 1, x: 0, duration: .25 }, .55 + i * .07));
    const lbs = svg.querySelector('.lbs'); if (lbs) g.set(lbs, { opacity: 1 });
    return tl;
  }
  function popIn(svg, delay = 0) {
    const g = window.gsap; if (!g || !svg) return;
    const lys = svg.querySelectorAll('.ly');
    g.fromTo(lys, { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.7)', stagger: .07, delay, clearProps: 'opacity' });
    if (svg.querySelector('.sh')) g.fromTo(svg.querySelector('.sh'), { scale: .2, transformOrigin: '50% 50%', opacity: 0 }, { scale: 1, opacity: .18, duration: .6, delay: delay + .2 });
  }

  /* ---------- Ficha (modo selección) ---------- */
  let cur = -1, list = platos, fichaEl, onChange;
  function buildFicha() {
    fichaEl = document.createElement('div');
    fichaEl.className = 'ficha'; fichaEl.setAttribute('role', 'dialog'); fichaEl.setAttribute('aria-modal', 'true'); fichaEl.hidden = true;
    fichaEl.innerHTML = `<div class="f-bg"></div><div class="f-in">
      <div class="f-top"><button class="f-x" aria-label="Cerrar">✕</button><span class="f-num"></span></div>
      <div class="f-word" aria-hidden="true"></div>
      <div class="f-stage"><div class="f-ring"></div><div class="f-dish"></div>
        <button class="f-nav f-prev" aria-label="Plato anterior">‹</button><button class="f-nav f-next" aria-label="Plato siguiente">›</button></div>
      <div class="f-acts"><button class="f-btn f-exp" aria-pressed="false">Ver capas</button><button class="f-btn f-3d">Ver en 3D</button></div>
      <div class="f-card"><div class="f-head"><h2 class="f-n"></h2><b class="f-p"></b></div>
        <div class="f-tags"></div><p class="f-d"></p><div class="f-stats"></div>
        <p class="f-al"></p></div></div>`;
    document.body.appendChild(fichaEl);
    fichaEl.querySelector('.f-x').onclick = closeFicha;
    fichaEl.querySelector('.f-prev').onclick = () => go(-1);
    fichaEl.querySelector('.f-next').onclick = () => go(1);
    const ex = fichaEl.querySelector('.f-exp');
    ex.onclick = () => { const on = ex.getAttribute('aria-pressed') !== 'true'; ex.setAttribute('aria-pressed', on); ex.textContent = on ? 'Juntar capas' : 'Ver capas'; explode(fichaEl.querySelector('.dish'), on); };
    fichaEl.querySelector('.f-3d').onclick = () => open3D(list[cur]);
    document.addEventListener('keydown', e => { if (fichaEl.hidden) return; if (e.key === 'Escape') closeFicha(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    let sx = 0, sy = 0;
    const st = fichaEl.querySelector('.f-stage');
    st.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    st.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1); }, { passive: true });
  }
  function fill(p, dir = 0) {
    const g = window.gsap, f = fichaEl;
    f.style.setProperty('--dc', p.col); f.style.setProperty('--dc2', p.col2);
    f.querySelector('.f-num').textContent = String(list.indexOf(p) + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0');
    const fw = f.querySelector('.f-word'); fw.textContent = p.w; fw.style.fontSize = `min(${(96 / (p.w.length * .62)).toFixed(1)}vw, ${Math.round(540 / (p.w.length * .62))}px)`;
    f.querySelector('.f-dish').innerHTML = visual(p, { eager: true });
    f.querySelector('.f-exp').hidden = !(p.L || (p.slices && p.slices.length > 1));
    f.querySelector('.f-n').textContent = p.n;
    f.querySelector('.f-p').textContent = fmt(p.p);
    f.querySelector('.f-d').textContent = p.d;
    f.querySelector('.f-tags').innerHTML = [...p.tags, ...(p.kcal ? [p.kcal + ' kcal'] : [])].map(t => `<span>${t}</span>`).join('');
    f.querySelector('.f-stats').innerHTML = statN.map((s, i) => `<div class="f-st"><span>${s}</span><i><b style="width:${p.st[i] * 20}%"></b></i><em>${p.st[i]}</em></div>`).join('');
    f.querySelector('.f-al').textContent = p.al.length ? 'Contiene: ' + p.al.join(', ') : 'Sin alérgenos principales';
    f.querySelector('.f-3d').hidden = !p.glb;
    const ex = f.querySelector('.f-exp'); ex.setAttribute('aria-pressed', 'false'); ex.textContent = 'Ver capas';
    if (g) {
      g.fromTo(f.querySelector('.f-word'), { xPercent: dir * 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .8, ease: 'expo.out' });
      g.fromTo(f.querySelectorAll('.f-card > *'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .05, delay: .15, ease: 'power3.out' });
      g.from(f.querySelectorAll('.f-st b'), { width: 0, duration: .9, stagger: .08, delay: .35, ease: 'power3.out' });
      g.fromTo(f.querySelector('.f-ring'), { scale: .1, opacity: 1 }, { scale: 2.4, opacity: 0, duration: .9, ease: 'expo.out' });
      g.to(f.querySelector('.f-bg'), { backgroundColor: p.col, duration: .6 });
    }
    if (onChange) onChange(p);
  }
  function openFicha(id, fromEl, opts = {}) {
    if (!fichaEl) buildFicha();
    list = opts.list || platos; onChange = opts.onChange;
    cur = list.findIndex(p => p.id === id);
    const p = list[cur], g = window.gsap, f = fichaEl;
    f.hidden = false; document.documentElement.classList.add('f-open');
    fill(p);
    f.querySelector('.f-x').focus({ preventScroll: true });
    if (!g) return;
    g.fromTo(f.querySelector('.f-bg'), { opacity: 0 }, { opacity: 1, duration: .35 });
    const dish = f.querySelector('.dish, .ph');
    if (fromEl && fromEl.getBoundingClientRect().width) { // vuelo desde la tarjeta (FLIP)
      const a = fromEl.getBoundingClientRect(), b = dish.getBoundingClientRect();
      g.fromTo(dish, { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: a.width / b.width },
        { x: 0, y: 0, scale: 1, duration: .75, ease: 'expo.inOut' });
      g.fromTo(dish, { rotate: -25 }, { rotate: 0, duration: 1, ease: 'elastic.out(1,.6)', delay: .3 });
    } else if (dish.matches('.ph')) g.fromTo(dish, { scale: .4, rotate: -12, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: .6, ease: 'back.out(1.6)' });
    else popIn(dish);
  }
  function go(d) {
    cur = (cur + d + list.length) % list.length;
    const g = window.gsap, dish = fichaEl.querySelector('.dish, .ph');
    if (g && dish) g.to(dish, { xPercent: -d * 80, opacity: 0, rotate: -d * 20, duration: .25, ease: 'power2.in', onComplete: () => { fill(list[cur], d); const nd = fichaEl.querySelector('.dish, .ph'); g.fromTo(nd, { xPercent: d * 80, rotate: d * 25, opacity: 0 }, { xPercent: 0, rotate: 0, opacity: 1, duration: .7, ease: 'back.out(1.4)' }); } });
    else fill(list[cur], d);
  }
  function closeFicha() {
    const g = window.gsap, f = fichaEl;
    const done = () => { f.hidden = true; document.documentElement.classList.remove('f-open'); };
    if (!g) return done();
    g.to(f.querySelector('.f-in'), { y: 40, opacity: 0, duration: .25, onComplete: () => { g.set(f.querySelector('.f-in'), { clearProps: 'all' }); done(); } });
    g.to(f.querySelector('.f-bg'), { opacity: 0, duration: .3 });
  }

  /* ---------- Visor 3D / AR (model-viewer, carga diferida) ---------- */
  let mvLoaded = false, v3;
  function open3D(p) {
    if (!p || !p.glb) return;
    if (!v3) {
      v3 = document.createElement('div'); v3.className = 'v3'; v3.hidden = true; v3.setAttribute('role', 'dialog');
      v3.innerHTML = `<div class="v3-in"><div class="v3-top"><b class="v3-n"></b><button class="v3-x" aria-label="Cerrar 3D">✕</button></div><div class="v3-mv"><p class="v3-load">Cargando modelo 3D…</p></div><p class="v3-h">Arrastra para girar · pellizca para acercar. El botón AR pone el plato sobre tu mesa (necesita la página publicada en tu dominio; dentro de este visor puede estar bloqueado).</p></div>`;
      document.body.appendChild(v3);
      v3.querySelector('.v3-x').onclick = () => { v3.hidden = true; v3.querySelector('.v3-mv').innerHTML = ''; };
    }
    v3.hidden = false; v3.querySelector('.v3-n').textContent = p.n + ' · 3D';
    const box = v3.querySelector('.v3-mv');
    const mount = () => { box.innerHTML = `<model-viewer src="${(window.MODELOS || {})[p.glb] || p.glb}" alt="${p.n} en 3D" camera-controls auto-rotate auto-rotate-delay="0" rotation-per-second="25deg" shadow-intensity="1.2" shadow-softness=".8" exposure="1.1" camera-orbit="30deg 65deg 105%" ar ar-modes="webxr scene-viewer quick-look" interaction-prompt="none" style="width:100%;height:100%;background:transparent"><button slot="ar-button" class="v3-ar">Ver en tu mesa (AR)</button></model-viewer>`; };
    if (mvLoaded) return mount();
    const s = document.createElement('script'); s.type = 'module';
    s.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.2.0/dist/model-viewer.min.js';
    s.onload = () => { mvLoaded = true; mount(); };
    s.onerror = () => { box.innerHTML = '<p class="v3-load">No se pudo cargar el visor 3D.</p>'; };
    document.head.appendChild(s);
  }

  const wordSize = w => `min(${(96 / (w.length * .62)).toFixed(1)}vw, ${Math.round(540 / (w.length * .62))}px)`;
  window.Carta = { wordSize, visual, cats, platos, fmt, dishSVG, explode, explodeTL, popIn, openFicha, open3D, shade };
})();
