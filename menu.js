/* Carta de ejemplo 180° — productos, precios y descripciones de muestra (reemplazar por la carta real) */
(function () {
  const plate = (r = 150) => ({ t: 'disc', c: '#f6f3ee', r, h: 7, l: '', k: 0 });
  const taza = (coffee, top, lTop, extra = []) => [
    { t: 'disc', c: '#f6f3ee', r: 130, h: 6, l: '', k: 0 },
    { t: 'disc', c: '#fbfaf7', r: 82, h: 52, l: 'Taza', k: 0 },
    { t: 'disc', c: coffee, r: 70, h: 2, l: 'Café de origen', k: 5 },
    ...(top ? [{ t: 'wave', c: top, r: 46, h: 3, l: lTop, k: 60, wv: .06 }] : []), ...extra];
  const vaso = (liq, lab, k, gar = []) => [{ t: 'glass', c: liq, r: 74, h: 160, l: lab, k }, { t: 'sc', it: 'ice', c: '#e9f8ff', n: 4, s: 22, r: 44, l: 'Hielo', k: 0 }, ...gar];
  const burger = (dbl) => [
    { t: 'disc', c: '#d99a4e', r: 104, h: 24, l: 'Pan brioche', k: 180 },
    { t: 'wave', c: '#5a3322', r: 112, h: 24, l: 'Carne 150 g', k: 330, wv: .03 },
    { t: 'sq', c: '#f7b928', r: 116, h: 4, l: 'Queso cheddar', k: 110 },
    ...(dbl ? [{ t: 'wave', c: '#5a3322', r: 112, h: 24, l: 'Segunda carne', k: 330, wv: .03 }, { t: 'sq', c: '#f7b928', r: 116, h: 4, l: 'Más cheddar', k: 110 }] : []),
    { t: 'disc', c: '#d63a30', r: 94, h: 8, l: 'Tomate', k: 5 },
    { t: 'wave', c: '#79b84a', r: 118, h: 5, l: 'Lechuga', k: 3, wv: .08 },
    { t: 'dome', c: '#de9440', r: 106, h: 0, dh: 72, l: 'Pan brioche', k: 180 }];

  const cats = [
    { id: 'picar', n: 'Para picar', w: 'Picar' },
    { id: 'sanduches', n: 'Hamburguesas y sándwiches', w: 'Antojo' },
    { id: 'platos', n: 'Platos de la casa', w: 'Cocina' },
    { id: 'cafe', n: 'Café', w: 'Café' },
    { id: 'bebidas', n: 'Bebidas y cócteles', w: 'Brindis' },
    { id: 'postres', n: 'Postres', w: 'Dulce' }
  ];
  const P = [
    // Para picar
    { id: 'nachos', cat: 'picar', n: 'Nachos 180', p: 32000, top: 1, gap: 56, L: [plate(150), { t: 'sc', it: 'flake', c: '#e9b949', n: 30, s: 18, r: 110, l: 'Totopos crocantes', k: 420 }, { t: 'sc', it: 'cube', c: '#7a4128', n: 12, s: 9, r: 80, l: 'Carne desmechada', k: 260 }, { t: 'wave', c: '#f6c94c', r: 70, h: 4, l: 'Queso fundido', k: 180, wv: .12 }, { t: 'sc', it: 'drop', c: '#7fb446', n: 1, s: 26, r: 1, l: 'Guacamole', k: 90 }], d: 'Totopos crocantes, carne desmechada, queso fundido, parmesano y guacamole de la casa.', tags: ['Para compartir', 'Favorito de la casa'], al: ['Lácteos'], st: [5, 2, 5, 5] },
    { id: 'papas', cat: 'picar', n: 'Papas a la francesa', p: 12000, d: 'Papas crocantes con paprika y salsas de la casa.', tags: ['Vegetariano'], al: [], st: [3, 1, 3, 4], gap: 60,
      L: [plate(130), { t: 'sc', it: 'flake', c: '#f2c14e', n: 34, s: 14, r: 95, l: 'Papa criolla y pastusa', k: 380 }, { t: 'sc', it: 'seed', c: '#c0392b', n: 30, s: 3, r: 100, l: 'Paprika', k: 2 }] },
    { id: 'salchipapa', cat: 'picar', n: 'Salchipapa 180', p: 18000, d: 'Papas, salchicha ranchera, queso rallado y salsas.', tags: ['Para compartir'], al: ['Lácteos'], st: [4, 1, 4, 5], gap: 56,
      L: [plate(135), { t: 'sc', it: 'flake', c: '#f2c14e', n: 30, s: 14, r: 95, l: 'Papas', k: 380 }, { t: 'sc', it: 'circ', c: '#b5462e', n: 10, s: 12, r: 85, l: 'Salchicha ranchera', k: 220 }, { t: 'sc', it: 'seed', c: '#fff4cf', n: 40, s: 4, r: 90, l: 'Queso rallado', k: 80 }] },
    { id: 'empanadas', cat: 'picar', n: 'Empanadas x3', p: 9000, d: 'De maíz, rellenas de carne y papa, con ají casero.', tags: ['Tradicional'], al: [], st: [4, 2, 3, 4], gap: 60,
      L: [plate(130), { t: 'sc', it: 'drop', c: '#e09a2d', n: 3, s: 34, r: 60, l: 'Empanadas de maíz', k: 420 }, { t: 'sc', it: 'leaf', c: '#4f8f3a', n: 4, s: 10, r: 90, l: 'Ají de la casa', k: 10 }] },
    { id: 'alitas', cat: 'picar', n: 'Alitas BBQ', p: 26000, d: '8 alitas glaseadas en BBQ ahumada con apio y salsa ranch.', tags: ['Picante suave'], al: ['Lácteos'], st: [5, 3, 4, 5], gap: 60,
      L: [plate(140), { t: 'sc', it: 'drop', c: '#8e3b1e', n: 8, s: 22, r: 90, l: 'Alitas glaseadas', k: 620 }, { t: 'sc', it: 'flake', c: '#9ccc65', n: 5, s: 14, r: 40, l: 'Apio', k: 5 }] },
    { id: 'patacones', cat: 'picar', n: 'Patacones con hogao', p: 15000, d: 'Plátano verde crocante con hogao y queso costeño.', tags: ['Vegetariano'], al: ['Lácteos'], st: [4, 1, 3, 4], gap: 58,
      L: [plate(140), { t: 'sc', it: 'circ', c: '#e8b13c', n: 5, s: 30, r: 80, l: 'Patacones', k: 360 }, { t: 'sc', it: 'cube', c: '#d4482f', n: 10, s: 7, r: 80, l: 'Hogao', k: 30 }, { t: 'sc', it: 'seed', c: '#fffaf0', n: 26, s: 5, r: 80, l: 'Queso costeño', k: 90 }] },
    { id: 'deditos', cat: 'picar', n: 'Deditos de queso', p: 14000, d: '6 deditos de queso costeño en masa crocante con salsa de guayaba.', tags: ['Vegetariano'], al: ['Gluten', 'Lácteos'], st: [4, 0, 3, 4], gap: 60,
      L: [plate(130), { t: 'sc', it: 'flake', c: '#e0a24a', n: 6, s: 26, r: 70, l: 'Deditos de queso', k: 480 }, { t: 'sc', it: 'drop', c: '#b8263a', n: 1, s: 22, r: 1, l: 'Salsa de guayaba', k: 60 }] },
    // Hamburguesas y sándwiches
    { id: 'burger180', cat: 'sanduches', n: 'Hamburguesa 180', p: 32000, foto: 'img/platos/hamburguesa-real.webp', top: 1, d: 'Carne a la parrilla, cheddar fundido, tocineta crocante y lechuga en pan brioche con ajonjolí.', tags: ['Favorito de la casa'], al: ['Gluten', 'Lácteos', 'Ajonjolí'], st: [5, 1, 5, 5] },
    { id: 'clasica', cat: 'sanduches', n: 'Hamburguesa clásica', p: 26000, glb: 'hamburguesa.glb', d: 'Pan brioche, carne de 150 g, cheddar, tomate y lechuga.', tags: ['Clásica'], al: ['Gluten', 'Lácteos', 'Ajonjolí'], st: [4, 0, 4, 4], gap: 44, L: burger(false) },
    { id: 'doble', cat: 'sanduches', n: 'Hamburguesa doble', p: 34000, d: 'Doble carne, doble cheddar. Para el hambre seria.', tags: ['Porción grande'], al: ['Gluten', 'Lácteos', 'Ajonjolí'], st: [5, 0, 5, 4], gap: 38, L: burger(true) },
    { id: 'pollo', cat: 'sanduches', n: 'Sándwich de pollo', p: 24000, top: 1, d: 'Pan artesanal, pollo a la plancha, queso fundido, tomate, lechuga y salsa de la casa.', tags: ['Favorito'], al: ['Gluten', 'Lácteos'], st: [4, 0, 4, 4], gap: 42,
      L: [{ t: 'disc', c: '#d29a55', r: 108, h: 18, l: 'Pan artesanal', k: 170 }, { t: 'wave', c: '#e3b778', r: 110, h: 16, l: 'Pollo a la plancha', k: 260, wv: .05 }, { t: 'sq', c: '#f7c64a', r: 114, h: 4, l: 'Queso fundido', k: 110 }, { t: 'disc', c: '#d63a30', r: 92, h: 7, l: 'Tomate', k: 5 }, { t: 'wave', c: '#79b84a', r: 118, h: 5, l: 'Lechuga', k: 3, wv: .08 }, { t: 'dome', c: '#c98b47', r: 106, h: 0, dh: 62, l: 'Pan artesanal', k: 170 }] },
    { id: 'casa', cat: 'sanduches', n: 'Sándwich de la casa', p: 25000, gap: 40, L: [{ t: 'disc', c: '#d9a35a', r: 110, h: 18, l: 'Pan tostado', k: 170 }, { t: 'wave', c: '#6b3a22', r: 108, h: 14, l: 'Carne', k: 280, wv: .04 }, { t: 'sq', c: '#f7c64a', r: 112, h: 4, l: 'Queso', k: 110 }, { t: 'wave', c: '#79b84a', r: 116, h: 5, l: 'Vegetales frescos', k: 10, wv: .08 }, { t: 'disc', c: '#e0ab62', r: 110, h: 18, l: 'Pan tostado', k: 170 }], d: 'Pan tostado, carne, queso, vegetales frescos y papas con paprika.', tags: ['Con papas'], al: ['Gluten', 'Lácteos'], st: [4, 1, 5, 4] },
    // Platos
    { id: 'menudia', cat: 'platos', n: 'Menú del día', p: 18000, top: 1, d: 'Sopa, principio, proteína, papas y jugo natural. Cambia todos los días.', tags: ['Almuerzo', 'Incluye jugo'], al: [], st: [4, 0, 5, 4], gap: 54,
      L: [plate(155), { t: 'sc', it: 'seed', c: '#fbf6ea', n: 40, s: 5, r: 60, l: 'Arroz', k: 200 }, { t: 'wave', c: '#8a4a22', r: 58, h: 14, l: 'Proteína del día', k: 320, wv: .06 }, { t: 'sc', it: 'flake', c: '#f2c14e', n: 10, s: 13, r: 120, l: 'Papas', k: 180 }, { t: 'sc', it: 'leaf', c: '#5a9e44', n: 8, s: 11, r: 110, l: 'Ensalada', k: 20 }] },
    { id: 'churrasco', cat: 'platos', n: 'Churrasco 300 g', p: 42000, d: 'Corte jugoso a la parrilla con papas, ensalada y chimichurri.', tags: ['Parrilla'], al: [], st: [5, 1, 5, 5], gap: 56,
      L: [plate(155), { t: 'wave', c: '#6b3a22', r: 72, h: 18, l: 'Churrasco 300 g', k: 640, wv: .06 }, { t: 'sc', it: 'leaf', c: '#3f8f3a', n: 8, s: 9, r: 50, l: 'Chimichurri', k: 60 }, { t: 'sc', it: 'flake', c: '#f2c14e', n: 14, s: 13, r: 120, l: 'Papas', k: 300 }] },
    { id: 'pechuga', cat: 'platos', n: 'Pechuga gratinada', p: 30000, d: 'Pechuga a la plancha gratinada con queso, arroz y ensalada.', tags: ['Liviano'], al: ['Lácteos'], st: [4, 0, 4, 3], gap: 56,
      L: [plate(155), { t: 'wave', c: '#e9c27a', r: 76, h: 16, l: 'Pechuga de pollo', k: 320, wv: .05 }, { t: 'wave', c: '#fff1c4', r: 60, h: 4, l: 'Queso gratinado', k: 140, wv: .1 }, { t: 'sc', it: 'leaf', c: '#5aa04a', n: 6, s: 12, r: 120, l: 'Ensalada', k: 20 }] },
    { id: 'pasta', cat: 'platos', n: 'Pasta pomodoro', p: 27000, d: 'Spaghetti al dente, tomate asado, parmesano y albahaca.', tags: ['Vegetariano'], al: ['Gluten', 'Lácteos'], st: [3, 1, 4, 3], gap: 56,
      L: [plate(160), { t: 'nest', c: '#f1c867', r: 118, h: 16, l: 'Spaghetti', k: 380 }, { t: 'wave', c: '#c93b25', r: 78, h: 7, l: 'Pomodoro', k: 70, wv: .1 }, { t: 'sc', it: 'flake', c: '#fff5d6', n: 24, s: 6, r: 70, l: 'Parmesano', k: 60 }, { t: 'sc', it: 'leaf', c: '#3f8f3a', n: 3, s: 17, r: 26, l: 'Albahaca', k: 1 }] },
    { id: 'bowl', cat: 'platos', n: 'Bowl tropical', p: 29000, d: 'Arroz de coco, pollo teriyaki, aguacate, mango y ajonjolí.', tags: ['Sin gluten'], al: ['Ajonjolí'], st: [3, 1, 3, 3], gap: 50,
      L: [{ t: 'bowl', c: '#f2efe8', r: 140, h: 0, l: '', k: 0 }, { t: 'wave', c: '#fbf7ec', r: 124, h: 8, l: 'Arroz de coco', k: 260, wv: .05 }, { t: 'sc', it: 'cube', c: '#c97b3c', n: 9, s: 16, r: 78, l: 'Pollo teriyaki', k: 230 }, { t: 'sc', it: 'slice', c: '#8cbf3f', n: 6, s: 22, r: 96, l: 'Aguacate', k: 120 }, { t: 'sc', it: 'cube', c: '#ffc23a', n: 7, s: 12, r: 100, l: 'Mango', k: 40 }] },
    { id: 'arepa', cat: 'platos', n: 'Arepa de choclo', p: 14000, d: 'Choclo dulce a la plancha con queso campesino y mantequilla.', tags: ['Vegetariano'], al: ['Lácteos'], st: [3, 0, 2, 4], gap: 64,
      L: [{ t: 'disc', c: '#f2c14e', r: 120, h: 22, l: 'Arepa de choclo', k: 260 }, { t: 'sc', it: 'seed', c: '#d99a1e', n: 34, s: 6, r: 110, l: 'Granos de choclo', k: 20 }, { t: 'sq', c: '#fff3d1', r: 92, h: 4, l: 'Queso campesino', k: 150 }, { t: 'sc', it: 'cube', c: '#ffe08a', n: 1, s: 20, r: 1, l: 'Mantequilla', k: 70 }] },
    // Café
    { id: 'americano', cat: 'cafe', n: 'Americano', p: 5000, d: 'Café colombiano de origen, filtrado al momento.', tags: ['Caliente'], al: [], st: [4, 0, 2, 3], gap: 60, L: taza('#3b2416', null) },
    { id: 'capuchino', cat: 'cafe', n: 'Capuchino', p: 7500, d: 'Espresso doble con espuma de leche y cacao.', tags: ['Caliente'], al: ['Lácteos'], st: [4, 0, 2, 4], gap: 56, L: taza('#7a4a2a', '#f4e6d3', 'Espuma de leche', [{ t: 'sc', it: 'seed', c: '#5a3322', n: 20, s: 3, r: 30, l: 'Cacao', k: 5 }]) },
    { id: 'latte', cat: 'cafe', n: 'Latte', p: 8000, d: 'Espresso con leche vaporizada y arte latte.', tags: ['Caliente'], al: ['Lácteos'], st: [3, 0, 3, 4], gap: 58, L: taza('#9a6a43', '#f6ead8', 'Leche vaporizada') },
    { id: 'mocaccino', cat: 'cafe', n: 'Mocaccino', p: 9000, d: 'Espresso, chocolate, leche y crema batida.', tags: ['Dulce'], al: ['Lácteos'], st: [4, 0, 3, 5], gap: 56, L: taza('#5b3320', '#fff8ee', 'Crema batida', [{ t: 'sc', it: 'flake', c: '#3a1f12', n: 10, s: 5, r: 28, l: 'Chocolate', k: 40 }]) },
    { id: 'frappe', cat: 'cafe', n: 'Granizado de café', p: 11000, foto: 'img/platos/granizado-cafe.webp', d: 'Café granizado con crema batida, salsa de chocolate y barquillo.', tags: ['Frío'], al: ['Lácteos'], st: [4, 0, 3, 5], gap: 56,
      L: [{ t: 'glass', c: '#b88a62', r: 70, h: 160, l: 'Café granizado', k: 220 }, { t: 'wave', c: '#fffaf2', r: 62, h: 10, l: 'Crema batida', k: 90, wv: .1 }, { t: 'sc', it: 'flake', c: '#3a1f12', n: 12, s: 5, r: 36, l: 'Chocolate', k: 40 }] },
    { id: 'chocolate', cat: 'cafe', n: 'Chocolate caliente', p: 7000, d: 'Chocolate de mesa con queso y almojábana.', tags: ['Tradicional'], al: ['Lácteos'], st: [4, 0, 3, 4], gap: 56, L: taza('#4a2412', '#7a3d1f', 'Espuma de chocolate', [{ t: 'sc', it: 'cube', c: '#fffaf0', n: 2, s: 12, r: 20, l: 'Queso campesino', k: 80 }]) },
    // Bebidas y cócteles
    { id: 'mango', cat: 'bebidas', n: 'Coctel de mango', p: 22000, top: 1, gap: 58, L: vaso('#f6a623', 'Mango biche y ron', 210, [{ t: 'sc', it: 'cube', c: '#ffc93c', n: 4, s: 12, r: 30, l: 'Mango en cubos', k: 30 }, { t: 'sc', it: 'seed', c: '#d63a30', n: 24, s: 3, r: 70, l: 'Sal y chile', k: 2 }]), d: 'Mango biche, limón y un toque de ron, escarchado con sal y chile.', tags: ['Con licor', 'Favorito de la casa'], al: [], st: [5, 2, 3, 5] },
    { id: 'azul', cat: 'bebidas', n: 'Laguna azul', p: 22000, gap: 58, L: vaso('#2f8fd8', 'Vodka y curaçao', 190, [{ t: 'sc', it: 'slice', c: '#9ccc3c', n: 1, s: 34, r: 1, l: 'Limón', k: 2 }]), d: 'Vodka, curaçao azul, limón y soda.', tags: ['Con licor'], al: [], st: [4, 0, 3, 4] },
    { id: 'limonada', cat: 'bebidas', n: 'Limonada de coco', p: 10000, d: 'Limón mandarino, leche de coco y hierbabuena.', tags: ['Sin licor'], al: [], st: [3, 0, 3, 4], gap: 58, L: vaso('#f3eedc', 'Limonada de coco', 210, [{ t: 'sc', it: 'slice', c: '#9ccc3c', n: 1, s: 38, r: 1, l: 'Limón', k: 2 }]) },
    { id: 'jugo', cat: 'bebidas', n: 'Jugo natural', p: 7000, d: 'En agua o en leche: mango, mora, lulo, maracuyá o fresa.', tags: ['Sin licor'], al: [], st: [3, 0, 3, 3], gap: 58, L: vaso('#f0932b', 'Fruta natural', 120, [{ t: 'sc', it: 'slice', c: '#f6b93b', n: 1, s: 36, r: 1, l: 'Fruta fresca', k: 20 }]) },
    { id: 'soda', cat: 'bebidas', n: 'Soda de frutos rojos', p: 9000, d: 'Soda con frutos rojos, limón y hierbabuena.', tags: ['Sin licor'], al: [], st: [3, 0, 3, 3], gap: 58, L: vaso('#d6455d', 'Soda de frutos rojos', 110, [{ t: 'sc', it: 'berry', c: '#9b1b30', n: 4, s: 10, r: 30, l: 'Frutos rojos', k: 15 }, { t: 'sc', it: 'leaf', c: '#2f8f4e', n: 3, s: 13, r: 24, l: 'Hierbabuena', k: 0 }]) },
    { id: 'michelada', cat: 'bebidas', n: 'Michelada', p: 12000, d: 'Cerveza fría con limón, sal y salsas.', tags: ['Con licor'], al: ['Gluten'], st: [4, 2, 3, 4], gap: 58, L: vaso('#d99a2b', 'Cerveza y limón', 160, [{ t: 'sc', it: 'slice', c: '#9ccc3c', n: 1, s: 34, r: 1, l: 'Limón', k: 2 }]) },
    // Postres
    { id: 'torta', cat: 'postres', n: 'Torta de chocolate', p: 12000, d: 'Bizcocho húmedo de cacao, ganache y frutos rojos.', tags: ['Para compartir'], al: ['Gluten', 'Huevo', 'Lácteos'], st: [5, 0, 3, 5], gap: 46,
      L: [plate(140), { t: 'disc', c: '#4a2a1c', r: 100, h: 34, l: 'Bizcocho de cacao', k: 220 }, { t: 'disc', c: '#2c160e', r: 101, h: 10, l: 'Ganache', k: 160 }, { t: 'disc', c: '#4a2a1c', r: 100, h: 34, l: 'Bizcocho de cacao', k: 220 }, { t: 'wave', c: '#2c160e', r: 103, h: 8, l: 'Cobertura', k: 90, wv: .04 }, { t: 'sc', it: 'berry', c: '#c2183b', n: 9, s: 13, r: 68, l: 'Frutos rojos', k: 15 }] },
    { id: 'cheesecake', cat: 'postres', n: 'Cheesecake de frutos rojos', p: 13000, d: 'Base de galleta, crema de queso horneada y coulis de frutos rojos.', tags: ['Favorito'], al: ['Gluten', 'Lácteos', 'Huevo'], st: [4, 0, 3, 5], gap: 54,
      L: [plate(140), { t: 'disc', c: '#a9743f', r: 96, h: 12, l: 'Base de galleta', k: 160 }, { t: 'disc', c: '#f7ecd6', r: 96, h: 44, l: 'Crema de queso', k: 260 }, { t: 'wave', c: '#b3123a', r: 92, h: 5, l: 'Coulis', k: 40, wv: .07 }, { t: 'sc', it: 'berry', c: '#7a0f2a', n: 6, s: 11, r: 55, l: 'Frutos rojos', k: 15 }] },
    { id: 'brownie', cat: 'postres', n: 'Brownie con helado', p: 12000, d: 'Brownie tibio, helado de vainilla y salsa de chocolate.', tags: ['Tibio'], al: ['Gluten', 'Lácteos', 'Huevo'], st: [5, 0, 3, 5], gap: 54,
      L: [plate(140), { t: 'disc', c: '#3b1f12', r: 80, h: 32, l: 'Brownie tibio', k: 320 }, { t: 'wave', c: '#fff6e0', r: 52, h: 18, l: 'Helado de vainilla', k: 140, wv: .08 }, { t: 'sc', it: 'drop', c: '#2a140b', n: 3, s: 12, r: 30, l: 'Salsa de chocolate', k: 60 }] },
    { id: 'waffles', cat: 'postres', n: 'Waffles con frutas', p: 14000, d: 'Waffles dorados, frutas frescas, miel y crema.', tags: ['Para compartir'], al: ['Gluten', 'Lácteos', 'Huevo'], st: [4, 0, 4, 4], gap: 56,
      L: [plate(145), { t: 'disc', c: '#e3a54a', r: 100, h: 14, l: 'Waffle', k: 310 }, { t: 'sc', it: 'cube', c: '#c98a32', n: 16, s: 9, r: 80, l: 'Miel', k: 60 }, { t: 'sc', it: 'berry', c: '#c2183b', n: 5, s: 11, r: 60, l: 'Fresas', k: 15 }, { t: 'sc', it: 'slice', c: '#f2d24b', n: 3, s: 16, r: 45, l: 'Banano', k: 40 }] }
  ];
  const col = { picar: ['#E8561F', '#fdd9c6'], sanduches: ['#C62A22', '#f8d2cc'], platos: ['#3F8A3C', '#d6ebc9'], cafe: ['#5B3720', '#ead8c6'], bebidas: ['#0E9AA7', '#c9eef0'], postres: ['#E0457B', '#fbd3e1'] };
  P.forEach(p => { p.col = p.col || col[p.cat][0]; p.col2 = p.col2 || col[p.cat][1]; p.w = p.w || p.n.split(' ')[0].toUpperCase(); p.tags = p.tags || []; p.al = p.al || []; });
  window.MENU_CATS = cats; window.MENU_PLATOS = P;
})();
