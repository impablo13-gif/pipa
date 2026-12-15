import { shuffle } from './gen.js';
import { WORDS } from './content.js';

const item = ([icon, name]) => ({ id: name, icon, name });

const CATEGORIES = {
  paisajes: {
    prompt: '¿En qué paisaje puedes encontrar esto?',
    groups: [
      [['🌊', 'mar'], ['🐬', 'delfín'], ['🐙', 'pulpo'], ['🪼', 'medusa']],
      [['🌲', 'bosque'], ['🦉', 'búho'], ['🌰', 'bellota'], ['🦔', 'erizo']],
      [['🏜️', 'desierto'], ['🌵', 'cactus del desierto'], ['🐪', 'camello'], ['🏝️', 'oasis']],
      [['🧊', 'hielo polar'], ['🐻‍❄️', 'oso polar'], ['🐧', 'pingüino emperador'], ['🦭', 'foca antártica']],
    ],
  },
  materiales: {
    prompt: '¿De qué material está hecho?',
    groups: [
      [['🪵', 'madera'], ['🪑', 'silla de madera'], ['🛶', 'canoa de madera'], ['🧱', 'bloque de madera']],
      [['📄', 'papel'], ['📰', 'periódico'], ['✉️', 'sobre de papel'], ['📓', 'hoja de un cuaderno']],
      [['🔩', 'metal'], ['🥄', 'cuchara de acero'], ['🪙', 'moneda'], ['🗝️', 'llave de metal']],
      [['🪟', 'vidrio'], ['🫙', 'tarro de cristal'], ['🥛', 'vaso de cristal'], ['🔍', 'lente de cristal']],
    ],
  },
  sentidos: {
    prompt: '¿Con qué parte del cuerpo lo notas?',
    groups: [
      [['👀', 'vista'], ['🌈', 'ver un arcoíris'], ['🎨', 'ver colores']],
      [['👂', 'oído'], ['🥁', 'oír un tambor'], ['🎵', 'oír una canción']],
      [['👃', 'olfato'], ['🌸', 'oler una flor'], ['🧼', 'oler un jabón']],
      [['👅', 'gusto'], ['🍋', 'probar lo ácido del limón'], ['🍯', 'probar lo dulce de la miel']],
      [['✋', 'tacto'], ['🧊', 'tocar un cubito frío'], ['🧶', 'tocar la lana suave']],
    ],
  },
};

const ROUTINES = [
  [['🛏️', 'despertarse'], ['👕', 'vestirse'], ['🏫', 'llegar al cole'], ['🍽️', 'comer']],
  [['🧼', 'poner jabón en las manos'], ['🤲', 'frotarse las manos'], ['🚰', 'aclararlas con agua'], ['🧻', 'secarse las manos']],
  [['🫗', 'echar leche en el vaso'], ['🥛', 'beber la leche'], ['🫧', 'lavar el vaso'], ['🧺', 'guardar el vaso limpio']],
  [['🌱', 'plantar la semilla'], ['🌿', 'ver salir el tallo'], ['🌸', 'ver abrirse la flor'], ['🍓', 'recoger el fruto']],
];

const INVENTIONS = [
  [['🕯️', 'vela'], ['💡', 'bombilla'], ['🔦', 'linterna'], ['🖥️', 'ordenador']],
  [['✉️', 'carta de papel'], ['📞', 'teléfono de rueda'], ['📱', 'móvil'], ['🎮', 'consola portátil']],
  [['🐎', 'viaje a caballo'], ['🚂', 'tren de vapor'], ['🛩️', 'avión de pasajeros a reacción'], ['🚅', 'tren de levitación magnética']],
  [['🪶', 'pluma para escribir'], ['✏️', 'lápiz'], ['⌨️', 'teclado de ordenador'], ['📲', 'teclado del móvil']],
];

const FAMILIES = [
  [['🍓', 'fresa'], ['🍐', 'pera'], ['🍎', 'manzana'], ['🍌', 'plátano']],
  [['🐢', 'tortuga'], ['🐇', 'conejo'], ['🐕', 'perro'], ['🦔', 'erizo']],
  [['🧤', 'guante'], ['👢', 'bota'], ['🧦', 'calcetín'], ['🧣', 'bufanda']],
  [['🚲', 'bicicleta'], ['🚌', 'autobús'], ['🚗', 'coche'], ['🚂', 'tren']],
  [['🥄', 'cuchara'], ['🍴', 'tenedor'], ['🍽️', 'plato'], ['🥣', 'cuenco']],
  [['🥁', 'tambor'], ['🎸', 'guitarra'], ['🎺', 'trompeta'], ['🎻', 'violín']],
];

function categoryStep(config, group, level, r) {
  const subject = item(shuffle(group.slice(1), r)[0]);
  const right = item(group[0]);
  const other = shuffle(config.groups.filter((candidate) => candidate !== group), r)
    .slice(0, level + 1).map((candidate) => item(candidate[0]));
  return {
    say: subject.name + '. ' + config.prompt,
    show: config.prompt,
    subject,
    options: shuffle([right, ...other], r),
    answer: right.id,
  };
}

function orderStep(row, level, r, historical) {
  const cards = row.map(item);
  const position = level === 0 ? 1 : level === 1 ? 2 : 1 + Math.floor(r() * 2);
  const earlier = level === 2 && r() < 0.5;
  const subject = cards[position];
  const right = cards[position + (earlier ? -1 : 1)];
  const alternatives = historical ? cards : cards.filter((card) => card !== subject);
  const wrong = shuffle(alternatives.filter((card) => card !== right), r).slice(0, level + 1);
  const show = earlier ? '¿Qué fue justo antes?' : '¿Qué vino justo después?';
  return { say: subject.name + '. ' + show, show, subject, options: shuffle([right, ...wrong], r), answer: right.id };
}

const number = (n) => ({ id: n, icon: String(n), name: WORDS[n] });

function numberStep(id, level, r, index) {
  const max = [5, 8, 10][level];
  const from = 1 + (Math.floor(r() * 12) + index) % (max - 2);
  if (id === 'faltante') {
    const gap = level === 2 ? 2 : 1;
    const start = Math.min(from, 10 - gap * 2);
    const answer = start + gap;
    const wrong = shuffle(Array.from({ length: max + 1 }, (_, n) => n)
      .filter((n) => n !== answer), r).slice(0, level + 1);
    const show = '¿Qué número falta?';
    return {
      say: WORDS[start] + ', un hueco, ' + WORDS[start + gap * 2] + '. ' + show,
      show,
      subject: { icon: start + ' · ? · ' + (start + gap * 2), name: 'Serie con un hueco' },
      options: shuffle([answer, ...wrong], r).map(number), answer,
    };
  }
  const numbers = shuffle(Array.from({ length: max }, (_, n) => n + 1), r).slice(0, level + 2);
  const fewer = level > 0 && r() < 0.5;
  const answer = fewer ? Math.min(...numbers) : Math.max(...numbers);
  const show = fewer ? '¿Dónde hay menos?' : '¿Dónde hay más?';
  return {
    say: show + ' Toca el grupo correcto.', show,
    options: numbers.map((n) => ({ ...number(n), count: n })), answer,
  };
}

function oddStep(group, level, r) {
  const others = FAMILIES.filter((family) => family !== group);
  const odd = item(shuffle(shuffle(others, r)[0], r)[0]);
  const friends = shuffle(group, r).slice(0, level + 2).map(item);
  return {
    say: 'Mira los dibujos. ¿Cuál no va con los demás?', show: 'Encuentra el intruso',
    options: shuffle([...friends, odd], r), answer: odd.id,
  };
}

export function challengeRound(id, level, r = Math.random) {
  const count = level + 1;
  if (id === 'compara' || id === 'faltante') return Array.from({ length: count }, (_, index) => numberStep(id, level, r, index));
  if (id === 'rutina' || id === 'inventos') {
    return shuffle(id === 'rutina' ? ROUTINES : INVENTIONS, r).slice(0, count)
      .map((row) => orderStep(row, level, r, id === 'inventos'));
  }
  if (id === 'intruso') return shuffle(FAMILIES, r).slice(0, count).map((family) => oddStep(family, level, r));
  const config = CATEGORIES[id];
  return shuffle(config.groups, r).slice(0, count).map((group) => categoryStep(config, group, level, r));
}

export const CHALLENGE_IDS = ['compara', 'faltante', 'paisajes', 'rutina', 'inventos', 'materiales', 'sentidos', 'intruso'];
