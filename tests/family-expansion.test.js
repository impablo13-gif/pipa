import { describe, expect, it } from 'vitest';
import { ACT_INFO, SPECIAL, WORLDS } from '../src/content.js';
import { ACTS } from '../src/acts.jsx';
import { challengeRound } from '../src/challenges.js';
import { MODES, nextPractice } from '../src/experience.js';
import { seededRandom } from '../src/roundSession.js';
import { parseBackup } from '../src/store.js';
import { STORIES } from '../src/stories.js';
import { allPhrases } from '../src/phrases.js';

describe('actividades de la ampliación familiar', () => {
  it('reconstruye las mismas opciones al retomar una ronda', () => {
    const build = () => challengeRound('rimas', 2, seededRandom(630), 'Carmen');
    expect(build()).toEqual(build());
    expect(build()).toHaveLength(3);
  });

  it('cada acceso y cada mundo apuntan a actividades disponibles', () => {
    const ids = WORLDS.flatMap((world) => world.acts);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [...ids, ...MODES.flatMap((mode) => mode.items)]) {
      expect(ACT_INFO[id]).toBeDefined();
      expect(ACTS[id] || SPECIAL.includes(id)).toBeTruthy();
    }
  });

  it('elige una práctica antigua y deja fuera los cuentos y prácticas recientes', () => {
    const now = 15 * 86400000;
    expect(nextPractice([
      { id: 'puente-pipa', type: 'round', date: now - 4 * 86400000 },
      { id: 'rimas', type: 'round', date: now - 3 * 86400000 },
      { id: 'rimas', type: 'visit', date: now - 86400000 },
      { id: 'faltante', type: 'round', date: now - 3 * 86400000 },
    ], now)).toBe('faltante');
  });

  it('prepara para lectura ambas escenas de la decisión', () => {
    const scene = STORIES.find(({ id }) => id === 'charco-pipa').pages.find(({ act }) => act?.type === 'branch');
    expect(scene.act.paths).toHaveLength(scene.act.opts.length);
    expect(scene.act.paths[0]).not.toBe(scene.act.paths[1]);
    expect(allPhrases()).toEqual(expect.arrayContaining(scene.act.paths));
  });

  it('mantiene compatibles las copias anteriores y rechaza perfiles inválidos', () => {
    const backup = { app: 'carmen', v: 1, state: { settings: { name: 'Carmen' } }, drawings: [] };
    expect(parseBackup(JSON.stringify(backup))).toEqual(backup);
    expect(() => parseBackup(JSON.stringify({ ...backup, state: { ...backup.state, profiles: { other: null } } }))).toThrow('Perfiles');
  });
});
