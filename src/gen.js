// Generadores de rondas (puros y testeables). level 0..2; r = función aleatoria inyectable.
import { ANIMALS, CONTINENTS, COUNTRIES, ERAS, SYMBOLS, MIXES, MIXES_PLUS, COLOR_THINGS, PLANT_GOOD, PLANT_BAD } from './content.js';

export const shuffle = (a, r = Math.random) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const int = (lo, hi, r) => lo + Math.floor(r() * (hi - lo + 1));
const nOpts = (level) => level + 2; // 2, 3, 4 opciones

export function animalRound(level, r = Math.random) {
  const animal = shuffle(ANIMALS, r)[0];
  const right = CONTINENTS.find((c) => c.id === animal.continent);
  const others = shuffle(CONTINENTS.filter((c) => c !== right), r).slice(0, nOpts(level) - 1);
  return { animal, right, options: shuffle([right, ...others], r) };
}

export function flagRound(level, r = Math.random) {
  const [right, ...rest] = shuffle(COUNTRIES, r);
  return { right, options: shuffle([right, ...rest.slice(0, nOpts(level) - 1)], r) };
}

export function sumRound(level, r = Math.random) {
  let a, b, op, answer;
  if (level === 2 && r() < 0.5) { op = '-'; a = int(3, 10, r); b = int(1, a - 1, r); answer = a - b; }
  else {
    const max = level === 0 ? 5 : 10;
    op = '+'; a = int(1, max - 1, r); b = int(1, max - a, r); answer = a + b;
  }
  const pool = shuffle([...Array(11).keys()].filter((n) => n !== answer), r).slice(0, nOpts(level) - 1);
  return { a, b, op, answer, options: shuffle([answer, ...pool], r) };
}

export function patternRound(level, r = Math.random) {
  const syms = shuffle(SYMBOLS, r);
  const shape = [['AB'], ['AAB', 'ABB'], ['ABC']][level];
  const pat = shape[Math.floor(r() * shape.length)];
  const map = { A: syms[0], B: syms[1], C: syms[2] };
  const full = [...pat, ...pat].map((k) => map[k]);
  const shown = full.slice(0, pat.length * 2 - 1);
  const answer = full[pat.length * 2 - 1];
  const used = new Set(pat.split('').map((k) => map[k]));
  const distract = shuffle(SYMBOLS.filter((s) => s !== answer), r).slice(0, nOpts(level) - 1);
  return { shown, answer, options: shuffle([answer, ...distract], r), used: [...used] };
}

const ALL_MIXES = [...MIXES, ...MIXES_PLUS];
export const mixOf = (x, y) => ALL_MIXES.find((m) => (m.a === x && m.b === y) || (m.a === y && m.b === x))?.res;

// Paleta disponible y colores objetivo según el nivel (0 = solo primarios).
export const PALETTE = [['red', 'yellow', 'blue'], ['red', 'yellow', 'blue', 'white'], ['red', 'yellow', 'blue', 'white', 'green', 'purple']];
const mixesFor = (level) => ALL_MIXES.filter((m) => [MIXES, MIXES.concat(MIXES_PLUS.slice(0, 2), MIXES_PLUS.slice(5)), ALL_MIXES][level].includes(m));
const COLOR_MODES = [['hacer', 'resultado', 'objeto'], ['hacer', 'resultado', 'falta', 'objeto'], ['hacer', 'resultado', 'falta', 'objeto']];

// Cuatro tipos de juego de color; nunca repite el anterior (prev) si hay alternativa.
// recent = claves (colores) de las últimas rondas: se evitan mientras haya alternativa.
export function colorRound(level, r = Math.random, prev, recent = []) {
  const modes = COLOR_MODES[level].filter((m) => m !== prev);
  const mode = modes[Math.floor(r() * modes.length)];
  const mixes = mixesFor(level);
  if (mode === 'objeto') {
    const things = COLOR_THINGS.filter((t) => level > 0 || MIXES.some((m) => m.a === t.color || m.b === t.color || m.res === t.color));
    const fresh = things.filter((t) => !recent.includes(t.color));
    const thing = shuffle(fresh.length ? fresh : things, r)[0];
    const basic = new Set(MIXES.flatMap((m) => [m.a, m.b, m.res]));
    const pool = [...new Set(COLOR_THINGS.map((t) => t.color))].filter((c) => c !== thing.color && (level > 0 || basic.has(c)));
    return { mode, thing, answer: thing.color, options: shuffle([thing.color, ...shuffle(pool, r).slice(0, level + 1)], r) };
  }
  const freshMixes = mixes.filter((q) => !recent.includes(q.res));
  const m = shuffle(freshMixes.length ? freshMixes : mixes, r)[0];
  const [x, y] = r() < 0.5 ? [m.a, m.b] : [m.b, m.a];
  if (mode === 'resultado') {
    const wrong = shuffle([...new Set(mixes.map((q) => q.res))].filter((c) => c !== m.res), r).slice(0, level + 1);
    return { mode, a: x, b: y, res: m.res, answer: m.res, options: shuffle([m.res, ...wrong], r) };
  }
  if (mode === 'falta') {
    const wrong = shuffle(PALETTE[level].filter((c) => c !== x && c !== y && mixOf(x, c) !== m.res), r).slice(0, level + 1);
    return { mode, a: x, b: y, res: m.res, answer: y, options: shuffle([y, ...wrong], r) };
  }
  return { mode: 'hacer', a: m.a, b: m.b, res: m.res, palette: PALETTE[level] };
}

export function eraOrderRound(level, r = Math.random) {
  const n = level + 3;
  const idx = shuffle([...ERAS.keys()], r).slice(0, n).sort((x, y) => x - y);
  const order = idx.map((i) => ERAS[i]);
  let cards = shuffle(order, r);
  for (let t = 0; t < 5 && cards.every((c, i) => c === order[i]); t++) cards = shuffle(order, r);
  return { order, cards };
}

export function eraClueRound(level, r = Math.random) {
  const [right, ...rest] = shuffle(ERAS, r);
  return { right, options: shuffle([right, ...rest.slice(0, nOpts(level) - 1)], r) };
}

export const appleRound = (level, r = Math.random) => [int(1, 3, r), int(2, 6, r), int(4, 9, r)][level];

export function plantRound(level, r = Math.random) {
  return shuffle([...PLANT_GOOD, ...shuffle(PLANT_BAD, r).slice(0, level + 1)], r);
}
