// Catálogo de dibujos para colorear (lienzo 1200×800). Cada dibujo es una lista de trazados SVG.
// Un trazado cerrado "tapa" lo que hay debajo (orden de pintor) y deja el interior transparente;
// los que empiezan por "~" son líneas abiertas (bigotes, tallos...). Todo es propio, sin recursos de terceros.
const C = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const E = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
const P = (...p) => `M${p.map((q) => q.join(' ')).join('L')}Z`;
const star = (x, y, o, i, n = 5) => P(...Array.from({ length: n * 2 }, (_, k) => { const a = (k * Math.PI) / n - Math.PI / 2; const r = k % 2 ? i : o; return [Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)]; }));
const ring = (n, f) => Array.from({ length: n }, (_, k) => f((k / n) * Math.PI * 2));
const band = (r1, r2) => `M${600 - r1} 650A${r1} ${r1} 0 0 1 ${600 + r1} 650H${600 + r2}A${r2} ${r2} 0 0 0 ${600 - r2} 650Z`;

export const CATS = [
  { id: 'animales', name: 'Animales', icon: '🐱' },
  { id: 'naturaleza', name: 'Naturaleza', icon: '🌳' },
  { id: 'transporte', name: 'Transporte', icon: '🚗' },
  { id: 'comida', name: 'Comida', icon: '🍎' },
  { id: 'cosas', name: 'Cosas', icon: '🏰' },
];

export const DRAWINGS = [
  { id: 'gato', name: 'Gato', cat: 'animales', d: [E(600, 650, 170, 130), 'M740 690Q900 710 900 560Q900 520 870 540Q870 620 740 630Z', P([430, 250], [450, 90], [570, 180]), P([770, 250], [750, 90], [630, 180]), C(600, 360, 200), P([465, 215], [475, 145], [530, 190]), P([735, 215], [725, 145], [670, 190]), C(530, 340, 26), C(670, 340, 26), P([575, 410], [625, 410], [600, 440]), '~M600 440Q600 480 560 485', '~M600 440Q600 480 640 485', '~M430 410L330 390', '~M430 440L330 450', '~M770 410L870 390', '~M770 440L870 450'] },
  { id: 'perro', name: 'Perro', cat: 'animales', d: [R(480, 700, 70, 80), R(650, 700, 70, 80), E(600, 640, 190, 120), '~M780 620Q870 560 840 490', C(600, 330, 170), E(440, 350, 60, 125), E(760, 350, 60, 125), C(550, 310, 22), C(650, 310, 22), E(600, 400, 80, 60), E(600, 375, 28, 18), '~M600 393V430', '~M600 430Q570 460 545 430', '~M600 430Q630 460 655 430'] },
  { id: 'conejo', name: 'Conejo', cat: 'animales', d: [E(600, 670, 150, 110), E(540, 160, 45, 130), E(660, 160, 45, 130), E(540, 170, 22, 90), E(660, 170, 22, 90), C(600, 400, 170), C(545, 380, 20), C(655, 380, 20), P([585, 430], [615, 430], [600, 452]), '~M600 452V480', '~M600 480Q575 505 555 485', '~M600 480Q625 505 645 485'] },
  { id: 'pez', name: 'Pez', cat: 'animales', d: [P([850, 400], [1060, 250], [1060, 550]), E(560, 400, 300, 170), E(560, 290, 90, 40), C(400, 360, 26), '~M470 330Q520 410 470 490', C(200, 250, 25), C(160, 170, 35)] },
  { id: 'mariposa', name: 'Mariposa', cat: 'animales', d: [E(430, 300, 170, 120), E(770, 300, 170, 120), E(470, 520, 120, 90), E(730, 520, 120, 90), C(420, 290, 50), C(780, 290, 50), C(470, 520, 35), C(730, 520, 35), E(600, 420, 30, 200), '~M590 230Q540 150 500 150', '~M610 230Q660 150 700 150'] },
  { id: 'pajaro', name: 'Pájaro', cat: 'animales', d: [P([350, 430], [160, 330], [180, 510]), E(560, 430, 230, 170), '~M520 590V690', '~M600 590V690', '~M480 690H560', '~M560 690H640', C(780, 300, 100), P([870, 280], [960, 320], [870, 340]), C(800, 285, 15), E(520, 430, 130, 70)] },
  { id: 'tortuga', name: 'Tortuga', cat: 'animales', d: [E(380, 570, 60, 45), E(780, 570, 60, 45), P([300, 520], [210, 545], [300, 560]), C(980, 440, 70), 'M300 540A300 260 0 0 1 900 540Z', C(450, 450, 45), C(600, 350, 50), C(750, 450, 45), C(600, 470, 45), C(1000, 425, 10)] },
  { id: 'elefante', name: 'Elefante', cat: 'animales', d: [R(380, 640, 90, 120), R(640, 640, 90, 120), E(560, 500, 260, 190), '~M300 480Q250 560 280 620', C(880, 370, 130), 'M960 420Q1080 470 1040 640Q1030 680 990 660Q1000 560 920 500Z', E(820, 380, 80, 115), C(905, 335, 14)] },
  { id: 'caracol', name: 'Caracol', cat: 'animales', d: [E(620, 610, 330, 55), E(910, 520, 45, 100), '~M900 440L880 340', '~M930 440L970 340', C(880, 330, 16), C(970, 330, 16), C(520, 420, 170), C(520, 420, 110), C(520, 420, 50)] },
  { id: 'pato', name: 'Pato', cat: 'animales', d: [P([300, 470], [200, 380], [330, 420]), E(540, 520, 260, 170), C(800, 300, 110), E(910, 335, 80, 32), C(820, 280, 14), E(500, 520, 140, 80), '~M200 720Q300 680 400 720T600 720T800 720T1000 720'] },

  { id: 'flor', name: 'Flor', cat: 'naturaleza', d: ['~M600 420V760', E(500, 610, 80, 34), E(700, 550, 80, 34), ...ring(8, (a) => C(Math.round(600 + Math.cos(a) * 125), Math.round(290 + Math.sin(a) * 125), 62)), C(600, 290, 60)] },
  { id: 'sol', name: 'Sol', cat: 'naturaleza', d: [...ring(12, (a) => P([Math.round(600 + Math.cos(a - 0.15) * 190), Math.round(400 + Math.sin(a - 0.15) * 190)], [Math.round(600 + Math.cos(a) * 330), Math.round(400 + Math.sin(a) * 330)], [Math.round(600 + Math.cos(a + 0.15) * 190), Math.round(400 + Math.sin(a + 0.15) * 190)])), C(600, 400, 180), C(540, 370, 18), C(660, 370, 18), 'M530 450Q600 520 670 450'] },
  { id: 'arbol', name: 'Árbol', cat: 'naturaleza', d: [R(540, 480, 120, 280), C(440, 400, 120), C(760, 400, 120), C(600, 290, 200), C(520, 300, 25), C(700, 330, 25), C(610, 220, 25), C(480, 410, 22)] },
  { id: 'arcoiris', name: 'Arcoíris', cat: 'naturaleza', d: [band(400, 340), band(340, 280), band(280, 220), band(220, 160), E(200, 690, 110, 50), E(1000, 690, 110, 50)] },
  { id: 'seta', name: 'Seta', cat: 'naturaleza', d: ['M520 450V700Q600 740 680 700V450Z', 'M300 450A300 280 0 0 1 900 450Z', C(450, 330, 45), C(600, 250, 50), C(740, 340, 40)] },
  { id: 'luna', name: 'Luna y estrellas', cat: 'naturaleza', d: ['M700 130A290 290 0 1 0 700 670A220 220 0 1 1 700 130Z', star(900, 250, 70, 30), star(1000, 480, 50, 22), star(850, 620, 40, 18)] },
  { id: 'montanas', name: 'Montañas', cat: 'naturaleza', d: [C(950, 160, 70), P([100, 700], [400, 250], [700, 700]), P([450, 700], [750, 330], [1100, 700]), P([335, 360], [400, 250], [465, 360], [430, 385], [400, 350], [365, 385])] },
  { id: 'mandala', name: 'Mandala', cat: 'naturaleza', d: [...ring(12, (a) => E(Math.round(600 + Math.cos(a) * 260), Math.round(400 + Math.sin(a) * 260), 80, 80)), ...ring(8, (a) => C(Math.round(600 + Math.cos(a) * 150), Math.round(400 + Math.sin(a) * 150), 62)), C(600, 400, 70), C(600, 400, 30)] },

  { id: 'coche', name: 'Coche', cat: 'transporte', d: ['M200 580V480Q200 430 250 420L360 400L450 280Q470 250 510 250H780Q820 250 840 280L930 400L980 420Q1030 440 1030 480V580Z', P([440, 400], [510, 300], [600, 300], [600, 400]), P([640, 400], [640, 300], [770, 300], [830, 400]), C(380, 590, 80), C(380, 590, 30), C(850, 590, 80), C(850, 590, 30)] },
  { id: 'barco', name: 'Barco', cat: 'transporte', d: [C(950, 160, 70), 'M200 540H1000L900 690Q890 710 860 710H340Q310 710 300 690Z', P([600, 160], [600, 520], [330, 520]), P([630, 230], [630, 520], [830, 520]), P([600, 160], [600, 100], [690, 130]), '~M150 740Q250 700 350 740T550 740T750 740T950 740T1050 740'] },
  { id: 'avion', name: 'Avión', cat: 'transporte', d: [P([320, 370], [240, 230], [350, 230], [430, 350]), E(600, 400, 340, 75), P([520, 420], [700, 420], [620, 620], [530, 620]), 'M850 375Q910 375 930 400H850Z', C(470, 395, 20), C(540, 395, 20), C(610, 395, 20), E(180, 640, 90, 40), E(1000, 640, 90, 40)] },
  { id: 'tren', name: 'Tren', cat: 'transporte', d: [P([290, 380], [310, 280], [400, 280], [420, 380]), R(250, 380, 330, 200), R(520, 270, 200, 310), R(560, 310, 100, 110), C(300, 220, 35), C(250, 160, 45), R(780, 400, 250, 180), '~M720 540H780', C(340, 590, 55), C(480, 590, 55), C(640, 590, 55), C(850, 590, 45), C(960, 590, 45), '~M150 660H1050'] },
  { id: 'cohete', name: 'Cohete', cat: 'transporte', d: [P([500, 620], [600, 780], [700, 620]), P([460, 520], [330, 690], [460, 640]), P([740, 520], [870, 690], [740, 640]), 'M600 80Q770 220 740 470V620H460V470Q430 220 600 80Z', C(600, 300, 60), star(250, 200, 40, 17), star(950, 300, 30, 13), star(900, 600, 36, 15)] },
  { id: 'globo', name: 'Globo', cat: 'transporte', d: ['~M440 470L540 640', '~M760 470L660 640', E(600, 290, 210, 230), '~M600 60V520', '~M450 100Q500 300 560 515', '~M750 100Q700 300 640 515', R(540, 640, 120, 90), C(1000, 150, 60), C(180, 600, 50)] },

  { id: 'manzana', name: 'Manzana', cat: 'comida', d: ['M600 250Q420 150 340 330Q280 520 420 660Q500 740 600 690Q700 740 780 660Q920 520 860 330Q780 150 600 250Z', 'M620 200Q700 100 790 140Q730 230 620 200Z', '~M600 250Q610 170 650 120'] },
  { id: 'helado', name: 'Helado', cat: 'comida', d: [P([450, 400], [750, 400], [600, 760]), '~M493 500H707', '~M544 620H656', 'M440 400Q430 300 500 250Q540 150 660 200Q770 230 760 400Q720 440 680 400Q640 450 600 400Q560 450 520 400Q480 440 440 400Z', C(600, 130, 35)] },
  { id: 'cupcake', name: 'Cupcake', cat: 'comida', d: ['M380 450L430 710H770L820 450Z', '~M500 450V710', '~M600 450V710', '~M700 450V710', 'M360 450Q360 350 460 350Q480 250 600 250Q720 250 740 350Q840 350 840 450Z', C(600, 200, 34)] },
  { id: 'sandia', name: 'Sandía', cat: 'comida', d: ['M270 330A330 330 0 0 0 930 330Z', 'M320 330A280 280 0 0 0 880 330Z', E(450, 450, 18, 30), E(600, 520, 18, 30), E(750, 450, 18, 30), E(520, 400, 18, 30), E(680, 400, 18, 30), E(600, 420, 18, 30)] },
  { id: 'platano', name: 'Plátano', cat: 'comida', d: ['M300 250Q320 600 700 680Q900 710 970 600Q780 650 620 540Q480 440 430 230Z', R(300, 200, 130, 50)] },
  { id: 'pizza', name: 'Pizza', cat: 'comida', d: ['M250 260Q600 150 950 260L600 750Z', 'M250 260Q600 150 950 260Q600 215 250 260Z', C(500, 340, 45), C(700, 340, 45), C(600, 490, 45), C(560, 400, 14), C(650, 420, 14)] },
  { id: 'fresa', name: 'Fresa', cat: 'comida', d: ['M600 730Q320 570 330 370Q340 270 440 280Q520 290 600 270Q680 290 760 280Q860 270 870 370Q880 570 600 730Z', P([600, 280], [520, 170], [565, 235], [600, 140], [635, 235], [680, 170]), E(480, 400, 14, 22), E(600, 380, 14, 22), E(720, 400, 14, 22), E(540, 520, 14, 22), E(660, 520, 14, 22), E(600, 620, 14, 22)] },

  { id: 'casa', name: 'Casa', cat: 'cosas', d: [R(760, 200, 60, 140), R(330, 380, 540, 340), P([290, 390], [600, 140], [910, 390]), R(540, 500, 120, 220), R(380, 440, 110, 110), R(710, 440, 110, 110), C(1040, 130, 70)] },
  { id: 'castillo', name: 'Castillo', cat: 'cosas', d: [R(450, 300, 300, 440), R(230, 360, 160, 380), R(810, 360, 160, 380), P([210, 360], [310, 200], [410, 360]), P([790, 360], [890, 200], [990, 360]), P([430, 300], [600, 110], [770, 300]), 'M540 740V620Q600 550 660 620V740Z', C(600, 440, 35), R(290, 450, 40, 70), R(870, 450, 40, 70), '~M600 110V50', P([600, 50], [600, 90], [680, 70])] },
  { id: 'corazon', name: 'Corazón', cat: 'cosas', d: ['M600 710Q200 460 220 300Q240 150 420 160Q540 170 600 270Q660 170 780 160Q960 150 980 300Q1000 460 600 710Z'] },
  { id: 'estrella', name: 'Estrella', cat: 'cosas', d: [star(600, 420, 340, 145)] },
  { id: 'regalo', name: 'Regalo', cat: 'cosas', d: [R(300, 400, 600, 330), R(270, 320, 660, 100), R(560, 320, 80, 410), E(500, 260, 90, 55), E(700, 260, 90, 55), C(600, 290, 35)] },
  { id: 'paraguas', name: 'Paraguas', cat: 'cosas', d: ['~M600 450V680Q600 740 540 740Q490 740 490 690', 'M200 450A400 300 0 0 1 1000 450Q930 400 860 450Q790 400 720 450Q650 400 600 450Q550 400 480 450Q410 400 340 450Q270 400 200 450Z', '~M600 150V450', C(300, 640, 18), C(900, 600, 18), C(980, 700, 18)] },
  { id: 'robot', name: 'Robot', cat: 'cosas', d: [R(450, 680, 110, 90), R(640, 680, 110, 90), R(230, 400, 140, 230), R(830, 400, 140, 230), R(400, 380, 400, 310), R(430, 120, 340, 230), C(520, 230, 45), C(680, 230, 45), R(520, 290, 160, 28), C(540, 470, 30), C(600, 470, 30), C(660, 470, 30), '~M600 120V60', C(600, 45, 25)] },
];

export function drawOutline(g, id, lw = 9) {
  const dr = DRAWINGS.find((x) => x.id === id);
  if (!dr) return;
  g.save();
  g.strokeStyle = '#4a4560'; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round';
  for (const s of dr.d) {
    if (s[0] === '~') { g.stroke(new Path2D(s.slice(1))); continue; }
    const p = new Path2D(s);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(p); g.restore();
    g.stroke(p);
  }
  g.restore();
}

// Relleno de bote de pintura: devuelve un lienzo con la región tocada (limitada por el contorno), o null.
export function floodFill(wallData, W, H, sx, sy, rgb) {
  const wall = (i) => wallData[i * 4 + 3] > 60;
  sx = Math.round(sx); sy = Math.round(sy);
  let s = sy * W + sx;
  if (wall(s)) { // se tocó justo la línea: busca un hueco cercano
    let found = -1;
    for (let r = 1; r <= 6 && found < 0; r++) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
      const x = sx + dx, y = sy + dy;
      if (x >= 0 && y >= 0 && x < W && y < H && !wall(y * W + x)) { found = y * W + x; break; }
    }
    if (found < 0) return null;
    s = found;
  }
  const vis = new Uint8Array(W * H);
  const stack = [s];
  while (stack.length) {
    const p = stack.pop();
    let x = p % W; const y = (p / W) | 0;
    while (x > 0 && !vis[y * W + x - 1] && !wall(y * W + x - 1)) x--;
    let up = false, dn = false;
    while (x < W && !vis[y * W + x] && !wall(y * W + x)) {
      vis[y * W + x] = 1;
      if (y > 0) { const k = (y - 1) * W + x; const ok = !vis[k] && !wall(k); if (ok && !up) { stack.push(k); up = true; } else if (!ok) up = false; }
      if (y < H - 1) { const k = (y + 1) * W + x; const ok = !vis[k] && !wall(k); if (ok && !dn) { stack.push(k); dn = true; } else if (!ok) dn = false; }
      x++;
    }
  }
  // Engorda 2 px para que no quede un halo blanco junto a la línea (la línea se pinta encima).
  for (let it = 0; it < 2; it++) {
    const prev = vis.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!prev[i] && ((x > 0 && prev[i - 1]) || (x < W - 1 && prev[i + 1]) || (y > 0 && prev[i - W]) || (y < H - 1 && prev[i + W]))) vis[i] = 1;
    }
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  for (let i = 0; i < vis.length; i++) if (vis[i]) { const k = i * 4; img.data[k] = rgb[0]; img.data[k + 1] = rgb[1]; img.data[k + 2] = rgb[2]; img.data[k + 3] = 255; }
  g.putImageData(img, 0, 0);
  return c;
}
