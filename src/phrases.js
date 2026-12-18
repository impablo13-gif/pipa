// Enumera todas las frases estáticas (con el nombre por defecto) para pregrabarlas.
// Frases con datos variables (p. ej. el recuento de estrellas del álbum) usan la voz del sistema.
import { WORLDS, ANIMALS, CONTINENTS, COUNTRIES, ERAS, PAINTS, MIXES, MIXES_PLUS, COLOR_THINGS, PLANT_GOOD, PLANT_BAD, PRAISE, WORDS } from './content.js';
import { S } from './say.js';
import { STORIES, pageSay } from './stories.js';
import { PLACES, ERA_EXTRA } from './world.js';
import { PIPA_LINES } from './pipaLines.js';

export const DEFAULT_NAME = 'Carmen';

export function allPhrases(name = DEFAULT_NAME) {
  const o = new Set();
  const add = (t) => o.add(t);
  Object.values(PIPA_LINES).forEach(add);
  WORLDS.forEach((w) => { add(w.name); if (w.id !== 'atelier') add(S.hello(name, w.name)); });
  add(S.welcome(name)); add(S.you(name));
  PRAISE.forEach((p) => { add(S.praise(p, name)); add(S.sticker(S.praise(p, name))); });
  [S.retry, S.order, S.orderWrong, S.plant, S.memory, S.series, S.free, S.color, S.saved, S.gallery].forEach(add);
  ANIMALS.forEach((a) => add(S.animalQ(a)));
  CONTINENTS.forEach((c) => add(S.wrong(c.name)));
  COUNTRIES.forEach((c) => { add(S.flagQ(c)); add(S.wrong(S.flagName(c))); });
  for (let a = 1; a <= 9; a++) for (let b = 1; a + b <= 10; b++) add(S.sumQ('+', a, b));
  for (let a = 3; a <= 10; a++) for (let b = 1; b < a; b++) add(S.sumQ('-', a, b));
  WORDS.forEach((w) => add(S.wrong(w)));
  for (let n = 1; n <= 9; n++) { add(S.apples(n)); add(S.applesMax(n)); add(WORDS[n]); }
  ERAS.forEach((e) => { add(e.name); add(S.eraQ(e)); add(S.wrong(e.name)); });
  [...PLANT_GOOD].forEach((i) => { add(S.plantYes(i.name)); });
  [...PLANT_GOOD, ...PLANT_BAD].forEach((i) => { if (!i.good) add(S.plantNo(i.name)); });
  [...MIXES, ...MIXES_PLUS].forEach((m) => {
    const [a, b, r] = [PAINTS[m.a].name, PAINTS[m.b].name, PAINTS[m.res].name];
    add(S.mix(r)); add(S.mixOk(a, b, r)); add(S.mixNo(r)); add(S.mixResult(a, b)); add(S.mixMissing(a, r)); add(S.mixMissing(b, r)); add(S.wrong(r));
  });
  add(S.mixNone);
  COLOR_THINGS.forEach((t) => add(S.colorOf(t.say)));
  [S.atlas, S.linea, S.storyEnd].forEach(add);
  CONTINENTS.forEach((c) => add(S.cont(c)));
  ANIMALS.forEach((a) => add(S.home(a, CONTINENTS.find((c) => c.id === a.continent))));
  PLACES.forEach((p) => {
    add(S.place(p)); add(S.wrong(p.name));
    p.things.forEach(([, n]) => { add(S.thing(n, p)); add(S.where(n)); });
  });
  ERAS.forEach((e) => add(S.era(e, ERA_EXTRA[e.id])));
  STORIES.forEach((s) => s.pages.forEach((p) => { add(pageSay(p)); if (p.act?.type === 'branch') p.act.paths.forEach(add); else if (p.act) add(p.act.done ?? p.act.yes); }));
  return [...o];
}
