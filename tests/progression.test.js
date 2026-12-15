import { afterEach, expect, it, vi } from 'vitest';
import { applyResult } from '../src/adapt.js';
import { CHALLENGE_IDS, challengeRound } from '../src/challenges.js';
import { mapSearchRound } from '../src/world.js';
import { setAudio, speak } from '../src/audio.js';

afterEach(() => vi.unstubAllGlobals());

it('amplía los retos tras completar rondas con soltura', () => {
  let progress;
  for (let i = 0; i < 8; i++) {
    const level = progress?.level ?? 0;
    for (const id of CHALLENGE_IDS) {
      const tasks = challengeRound(id, level);
      expect(tasks).toHaveLength(level + 1);
      for (const task of tasks) {
        expect(task.options.filter((option) => option.id === task.answer)).toHaveLength(1);
        expect(new Set(task.options.map((option) => option.id)).size).toBe(task.options.length);
      }
    }
    const map = mapSearchRound(level);
    expect(map.pins).toHaveLength(level + 2);
    expect(map.pins).toContain(map.target);
    expect(map.pins.every((place) => place.cont === map.view)).toBe(true);
    expect(map.guided).toBe(level === 0);
    progress = applyResult(progress, { clean: true });
  }
  expect(progress.level).toBe(2);
  expect(challengeRound('compara', progress.level)).toHaveLength(3);
  expect(mapSearchRound(progress.level).pins).toHaveLength(4);
});

it('conserva la puntuación y lee la frase completa con ritmo y tono', () => {
  const local = { lang: 'es-ES', name: 'Laura', localService: true };
  const helena = { ...local, name: 'Helena' };
  const synth = { getVoices: () => [helena, local], cancel: vi.fn(), speak: vi.fn() };
  vi.stubGlobal('window', { speechSynthesis: synth });
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    constructor(text) { this.text = text; }
  });
  setAudio({ voice: true, volume: 0.8, voiceAccent: 'spain', voiceRate: 1.08 });
  const welcome = '¡Hola, Carmen! Vamos a mirar el mapa. ¿Dónde iremos hoy?';
  speak(welcome);
  expect(synth.speak).toHaveBeenCalledTimes(1);
  expect(synth.speak.mock.calls[0][0]).toMatchObject({ text: '¡Hola Carmen! Vamos a mirar el mapa. ¿Dónde iremos hoy?', lang: 'es-ES', voice: local, pitch: 1.09 });
  expect(synth.speak.mock.calls[0][0].rate).toBeCloseTo(1.035);
  speak('¿Te apetece jugar?');
  expect(synth.speak.mock.calls[1][0].pitch).toBe(1.14);
});
