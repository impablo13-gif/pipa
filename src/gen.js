// Generadores de rondas (puros y testeables). level 0..2; r = función aleatoria inyectable.
import { ANIMALS, CONTINENTS, COUNTRIES, ERAS, SYMBOLS, MIXES, PLANT_GOOD, PLANT_BAD } from './content.js';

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

export function mixRound(level, r = Math.random) {
  const pool = MIXES.slice(0, Math.min(3, level + 2));
  return pool[Math.floor(r() * pool.length)];
}
export const mixOf = (x, y) => MIXES.find((m) => (m.a === x && m.b === y) || (m.a === y && m.b === x))?.res;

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
