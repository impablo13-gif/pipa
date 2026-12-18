import { describe, it, expect } from 'vitest';
import { applyResult, effectiveLevel } from '../src/adapt.js';
import * as G from '../src/gen.js';
import { ANIMALS, CONTINENTS, COUNTRIES, ERAS, MIXES, WORLDS, ACT_INFO, SPECIAL } from '../src/content.js';
import { parseBackup } from '../src/store.js';
import { ACTS } from '../src/acts.jsx';
import { DRAWINGS, CATS, floodFill } from '../src/drawings.js';
import { PLACES, ubicaRound } from '../src/world.js';
import { STORIES } from '../src/stories.js';
import { S, hash } from '../src/say.js';
import { allPhrases } from '../src/phrases.js';

const rep = (n, f) => Array.from({ length: n }, f);

describe('adaptación', () => {
  const play = (a, ...res) => res.reduce((s, c) => applyResult(s, { clean: c }), a);
  it('sube de nivel con 3 de 4 limpias', () => expect(play(undefined, true, true, true, false).level).toBe(1));
  it('baja de nivel con ≤1 de 4 limpias', () => expect(play({ level: 1, hist: [], rounds: 0, clean: 0 }, false, false, true, false).level).toBe(0));
  it('no sube del máximo ni baja de 0', () => {
    expect(play({ level: 2, hist: [], rounds: 0, clean: 0 }, true, true, true, true).level).toBe(2);
    expect(play(undefined, false, false, false, false).level).toBe(0);
  });
  it('la dificultad fija de los padres manda', () => {
    expect(effectiveLevel({ difficulty: 2 }, { level: 0 })).toBe(2);
    expect(effectiveLevel({ difficulty: 'auto' }, { level: 1 })).toBe(1);
  });
});

describe('catálogo de dibujos', () => {
  it('hay muchos, con id único y categoría válida', () => {
    expect(DRAWINGS.length).toBeGreaterThanOrEqual(35);
    expect(new Set(DRAWINGS.map((d) => d.id)).size).toBe(DRAWINGS.length);
    DRAWINGS.forEach((d) => expect(CATS.some((c) => c.id === d.cat)).toBe(true));
    CATS.forEach((c) => expect(DRAWINGS.some((d) => d.cat === c.id)).toBe(true));
  });
  it('todos los trazados son SVG válidos (sin NaN)', () => DRAWINGS.forEach((d) => d.d.forEach((s) => {
    expect(s.replace('~', '')).toMatch(/^M/);
    expect(s).not.toMatch(/NaN|undefined/);
  })));
  it('el bote de pintura rellena solo dentro de la línea', () => {
    const W = 20, H = 20, wall = new Uint8ClampedArray(W * H * 4);
    for (let i = 5; i < 15; i++) for (const [x, y] of [[i, 5], [i, 14], [5, i], [14, i]]) wall[(y * W + x) * 4 + 3] = 255;
    let out;
    globalThis.document = { createElement: () => ({ getContext: () => ({ createImageData: () => (out = { data: new Uint8ClampedArray(W * H * 4) }), putImageData() {} }) }) };
    expect(floodFill(wall, W, H, 10, 10, [1, 2, 3])).toBeTruthy();
    delete globalThis.document;
    expect(out.data[(10 * W + 10) * 4 + 3]).toBe(255); // dentro: pintado
    expect(out.data[(2 * W + 2) * 4 + 3]).toBe(0); // fuera: intacto
  });
});

describe('mapas, cuentos y voz', () => {
  it('cada lugar está en un continente real y tiene 3 cosas típicas', () => PLACES.forEach((p) => {
    expect(CONTINENTS.some((c) => c.id === p.cont)).toBe(true);
    expect(p.things).toHaveLength(3);
    expect(Math.abs(p.ll[1])).toBeLessThanOrEqual(90);
  }));
  it('ningún emoji de cosa típica se repite entre países (una niña que no lee no distinguiría)', () => {
    const all = PLACES.flatMap((p) => p.things.map((t) => t[0]));
    expect(all.filter((e, i) => all.indexOf(e) !== i)).toEqual([]);
  });
  it('las banderas de los lugares existen cuando se prometen', () => ['es', 'gl', 'fr', 'gb', 'br', 'cn', 'mx'].forEach((id) => expect(COUNTRIES.some((c) => c.id === id)).toBe(true)));
  it('la ronda «¿de dónde es?» siempre incluye la respuesta y no repite chinchetas', () => {
    for (let lv = 0; lv < 3; lv++) for (let i = 0; i < 40; i++) {
      const r = ubicaRound(lv);
      expect(r.pins.some((p) => p.id === r.place.id)).toBe(true);
      expect(new Set(r.pins.map((p) => p.id)).size).toBe(r.pins.length);
      expect(r.place.things).toContain(r.thing);
    }
  });
  it('concordancia: la paella es típica, los tacos son típicos', () => {
    const es = PLACES.find((p) => p.id === 'es'), mx = PLACES.find((p) => p.id === 'mx'), gb = PLACES.find((p) => p.id === 'gb');
    expect(S.thing('la paella', es)).toBe('La paella es típica de España.');
    expect(S.thing('los tacos', mx)).toBe('Los tacos son típicos de México.');
    expect(S.thing('el Big Ben', gb)).toBe('El Big Ben es típico del Reino Unido.');
  });
  it('cuentos: páginas con texto, arte y actividades coherentes', () => {
    expect(STORIES.length).toBeGreaterThanOrEqual(6);
    STORIES.forEach((s) => s.pages.forEach((p) => {
      expect(p.text.length).toBeGreaterThan(10);
      expect(p.art.length).toBeGreaterThan(0);
      if (p.act?.type === 'tap') { expect(p.art[p.act.who]).toBeTruthy(); expect(p.act.n).toBeGreaterThan(0); expect(p.act.done).toBeTruthy(); }
      if (p.act?.type === 'choice') { expect(p.act.opts[p.act.right]).toBeTruthy(); expect(p.act.yes).toBeTruthy(); }
    }));
  });
  it('todas las frases a pregrabar son únicas por hash', () => {
    const ph = allPhrases();
    expect(new Set(ph.map(hash)).size).toBe(ph.length);
  });
});

describe('contenido', () => {
  it('cada animal apunta a un continente existente', () => ANIMALS.forEach((a) => expect(CONTINENTS.some((c) => c.id === a.continent)).toBe(true)));
  it('banderas con id único', () => expect(new Set(COUNTRIES.map((c) => c.id)).size).toBe(COUNTRIES.length));
  it('cada actividad de cada mundo tiene ficha y componente o pantalla propia', () => {
    expect(WORLDS).toHaveLength(7);
    const all = WORLDS.flatMap((w) => w.acts);
    expect(new Set(all).size).toBe(all.length);
    all.forEach((a) => { expect(ACT_INFO[a]).toBeTruthy(); expect(ACTS[a] || SPECIAL.includes(a)).toBeTruthy(); });
  });
  it('mezclas de pintura correctas', () => {
    expect(G.mixOf('red', 'yellow')).toBe('orange');
    expect(G.mixOf('blue', 'yellow')).toBe('green');
    expect(G.mixOf('blue', 'red')).toBe('purple');
    expect(MIXES).toHaveLength(3);
  });
});

describe('generadores (200 rondas por nivel)', () => {
  for (const level of [0, 1, 2]) {
    it(`nivel ${level}: una sola respuesta correcta y opciones únicas`, () => {
      rep(200, () => {
        const a = G.animalRound(level); expect(a.options.filter((c) => c === a.right)).toHaveLength(1); expect(a.options).toHaveLength(level + 2);
        const f = G.flagRound(level); expect(new Set(f.options).size).toBe(level + 2); expect(f.options).toContain(f.right);
        const s = G.sumRound(level); expect(new Set(s.options).size).toBe(level + 2); expect(s.options).toContain(s.answer);
        expect(s.op === '+' ? s.a + s.b : s.a - s.b).toBe(s.answer);
        expect(s.answer).toBeGreaterThanOrEqual(0);
        if (level === 0) expect(s.answer).toBeLessThanOrEqual(5);
        const p = G.patternRound(level); expect(new Set(p.options).size).toBe(level + 2); expect(p.options.filter((x) => x === p.answer)).toHaveLength(1);
        const e = G.eraClueRound(level); expect(new Set(e.options).size).toBe(level + 2);
        const o = G.eraOrderRound(level); expect(o.order).toHaveLength(level + 3);
        const idx = o.order.map((x) => ERAS.indexOf(x)); expect(idx).toEqual([...idx].sort((x, y) => x - y));
        const n = G.appleRound(level); expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(9);
        const pl = G.plantRound(level); expect(pl.filter((i) => i.good)).toHaveLength(2); expect(pl).toHaveLength(level + 3);
      });
    });
  }
  it('la serie sigue el patrón periódico', () => {
    rep(100, () => {
      const p = G.patternRound(1);
      const full = [...p.shown, p.answer];
      const period = full.length / 2;
      for (let i = period; i < full.length; i++) expect(full[i]).toBe(full[i - period]);
    });
  });
});

describe('copia de seguridad', () => {
  const ok = JSON.stringify({ app: 'carmen', v: 1, state: {}, drawings: [{ data: 'data:image/png;base64,AAA' }] });
  it('acepta una copia válida', () => expect(parseBackup(ok).drawings).toHaveLength(1));
  it('rechaza archivos ajenos o con dibujos no PNG', () => {
    expect(() => parseBackup('{"app":"x"}')).toThrow();
    expect(() => parseBackup(JSON.stringify({ app: 'carmen', v: 1, state: {}, drawings: [{ data: 'javascript:alert(1)' }] }))).toThrow();
  });
});

import { allPhrases } from '../src/phrases.js';
import { hash, S } from '../src/say.js';
describe('frases pregrabables', () => {
  const ph = allPhrases();
  it('no hay colisiones de hash y todas caben en una petición', () => {
    expect(new Set(ph.map(hash)).size).toBe(ph.length);
    ph.forEach((p) => { expect(p.length).toBeGreaterThan(1); expect(p.length).toBeLessThan(250); });
  });
  it('incluye las frases que generan las rondas', () => {
    for (let i = 0; i < 300; i++) {
      const s = G.sumRound(i % 3);
      expect(ph).toContain(S.sumQ(s.op, s.a, s.b));
      const e = G.eraClueRound(i % 3);
      expect(ph).toContain(S.eraQ(e.right));
      expect(ph).toContain(S.apples(G.appleRound(i % 3)));
    }
  });
});

describe('juegos de color variados', () => {
  for (const level of [0, 1, 2]) {
    it(`nivel ${level}: cada modo tiene una sola respuesta y nunca repite el anterior`, () => {
      const modes = new Set();
      let prev;
      for (let i = 0; i < 400; i++) {
        const c = G.colorRound(level, Math.random, prev);
        expect(c.mode).not.toBe(prev);
        prev = c.mode; modes.add(c.mode);
        if (c.mode === 'hacer') { expect(G.mixOf(c.a, c.b)).toBe(c.res); expect(c.palette).toContain(c.a); expect(c.palette).toContain(c.b); continue; }
        expect(new Set(c.options).size).toBe(c.options.length);
        expect(c.options.filter((o) => o === c.answer)).toHaveLength(1);
        if (c.mode === 'resultado') expect(G.mixOf(c.a, c.b)).toBe(c.answer);
        if (c.mode === 'falta') expect(c.options.filter((o) => G.mixOf(c.a, o) === c.res)).toEqual([c.answer]);
      }
      expect(modes.size).toBe(level === 0 ? 3 : 4);
    });
  }
});

it('colores: no repite el color de las últimas rondas', () => {
  for (const level of [0, 1, 2]) {
    const recent = [];
    for (let i = 0; i < 300; i++) {
      const c = G.colorRound(level, Math.random, undefined, recent.slice(0, 2));
      const key = c.res ?? c.answer;
      expect(recent.slice(0, 2)).not.toContain(key);
      recent.unshift(key);
    }
  }
});
