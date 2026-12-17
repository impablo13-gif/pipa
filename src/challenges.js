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

const SYLLABLES = [
  ['ma', [['✋', 'mano'], ['🗺️', 'mapa'], ['🧳', 'maleta']]],
  ['me', [['🍈', 'melón'], ['🪑', 'mesa'], ['🏅', 'medalla']]],
  ['pa', [['🦆', 'pato'], ['🪏', 'pala'], ['📦', 'paquete']]],
  ['pe', [['🐕', 'perro'], ['🍐', 'pera'], ['⚽', 'pelota']]],
  ['lo', [['🐺', 'lobo'], ['🦜', 'loro'], ['🚂', 'locomotora']]],
  ['lu', [['🌙', 'luna'], ['🔍', 'lupa'], ['💡', 'luces']]],
  ['sa', [['🐸', 'sapo'], ['🎒', 'saco'], ['🧂', 'salero']]],
  ['so', [['🥣', 'sopa'], ['🛋️', 'sofá'], ['🎶', 'sonido']]],
];

function soundStep(group, level, r) {
  const [syllable, words] = group;
  const [example, answer] = shuffle(words, r).slice(0, 2).map(item);
  const related = SYLLABLES.find(([prefix]) => prefix !== syllable && prefix[0] === syllable[0]);
  const unrelated = shuffle(SYLLABLES.filter(([prefix]) => prefix[0] !== syllable[0]), r);
  const distractors = level === 2 ? [related, ...unrelated.slice(0, 2)] : unrelated.slice(0, level + 1);
  const options = distractors.map(([, words]) => item(shuffle(words, r)[0]));
  const question = '¿Cuál empieza igual que ' + example.name + '?';
  return {
    say: level === 0 ? example.name + ' empieza por ' + syllable + '. ' + question : question,
    show: '¿Cuál empieza igual?',
    subject: { ...example, caption: example.name, cue: level === 0 ? syllable : undefined },
    options: shuffle([answer, ...options], r),
    answer: answer.id,
  };
}

const RHYMES = [
  [['🐱', 'gato'], ['🦆', 'pato']], [['🌙', 'luna'], ['🛏️', 'cuna']], [['🧀', 'queso'], ['💋', 'beso']],
  [['🌹', 'rosa'], ['🦋', 'mariposa']], [['🐭', 'ratón'], ['🍈', 'melón']], [['👒', 'sombrero'], ['🕯️', 'candelero']],
];
const SYLLABLE_COUNT = [
  ['☀️', 'sol', 1], ['🌙', 'lu-na', 2], ['🦋', 'ma-ri-po-sa', 4], ['🧀', 'que-so', 2],
  ['🐘', 'e-le-fan-te', 4], ['🐌', 'ca-ra-col', 3], ['🐱', 'ga-to', 2], ['🌻', 'gi-ra-sol', 3],
];
function readingStep(id, level, r, name, index) {
  if (id === 'rimas') {
    const [pair, ...others] = shuffle(RHYMES, r);
    const [subject, right] = shuffle(pair, r).map(item);
    const wrong = others.slice(0, level + 1).map((group) => item(shuffle(group, r)[0]));
    return { say: 'Escucha ' + subject.name + '. ¿Cuál rima con ' + subject.name + '?', show: '¿Qué palabra rima?', subject: { ...subject, caption: subject.name }, options: shuffle([right, ...wrong], r), answer: right.id };
  }
  if (id === 'silabas') {
    const [icon, parts, answer] = SYLLABLE_COUNT[index % SYLLABLE_COUNT.length];
    const word = parts.replaceAll('-', '');
    const alternatives = shuffle([1, 2, 3, 4].filter((n) => n !== answer), r).slice(0, level + 1);
    return { say: 'Da una palmada por cada parte de ' + word + '. ¿Cuántas oyes?', show: '¿Cuántas palmadas?', subject: { icon, caption: level === 0 ? parts : word }, options: shuffle([answer, ...alternatives], r).map(number), answer };
  }
  if (id === 'repartir') {
    const people = level + 2;
    const each = index % 2 + 1;
    const answer = people * each;
    const distract = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== answer), r).slice(0, level + 1);
    return { say: 'Somos ' + WORDS[people] + '. Queremos ' + WORDS[each] + (each === 1 ? ' fruta cada uno.' : ' frutas cada uno.') + ' ¿Cuántas preparamos?',
      show: 'Reparte la merienda', subject: { icon: '🙂'.repeat(people), caption: each + ' por persona' },
      options: shuffle([answer, ...distract], r).map((n) => ({ ...number(n), count: n })), answer };
  }
  const letters = Array.from((name || 'Carmen').toUpperCase()).filter((letter) => /\p{L}/u.test(letter));
  const position = index % (letters.length || 1);
  const answer = letters[position] ?? 'C';
  const pool = shuffle(Array.from('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ').filter((letter) => letter !== answer), r).slice(0, level + 1);
  const hint = level === 0 ? letters.join('') : letters.map((letter, i) => i === position ? '?' : letter).join('');
  return { say: 'Busca la letra ' + answer + ' en tu nombre.', show: 'Busca una letra de tu nombre', subject: { icon: '✍️', caption: hint },
    options: shuffle([answer, ...pool], r).map((letter) => ({ id: letter, icon: letter, name: letter })), answer };
}

export function challengeRound(id, level, r = Math.random, name) {
  const count = level + 1;
  if (['rimas', 'silabas', 'repartir', 'mi-nombre'].includes(id)) {
    const offset = Math.floor(r() * 8);
    return Array.from({ length: count }, (_, i) => readingStep(id, level, r, name, offset + i));
  }
  if (id === 'primeros-sonidos') return shuffle(SYLLABLES, r).slice(0, count).map((group) => soundStep(group, level, r));
  if (id === 'compara' || id === 'faltante') return Array.from({ length: count }, (_, index) => numberStep(id, level, r, index));
  if (id === 'rutina' || id === 'inventos') {
    return shuffle(id === 'rutina' ? ROUTINES : INVENTIONS, r).slice(0, count)
      .map((row) => orderStep(row, level, r, id === 'inventos'));
  }
  if (id === 'intruso') return shuffle(FAMILIES, r).slice(0, count).map((family) => oddStep(family, level, r));
  const config = CATEGORIES[id];
  return shuffle(config.groups, r).slice(0, count).map((group) => categoryStep(config, group, level, r));
}

export const CHALLENGE_IDS = ['rimas', 'silabas', 'repartir', 'mi-nombre', 'primeros-sonidos', 'compara', 'faltante', 'paisajes', 'rutina', 'inventos', 'materiales', 'sentidos', 'intruso'];
