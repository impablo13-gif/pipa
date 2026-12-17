import { expect, it } from 'vitest';
import { applyResult } from '../src/adapt.js';
import { discoveryOptions, journalEntry, journalIdea, REFUGE_ID } from '../src/journal.js';
import { PIPA_LINES, rabbitReply } from '../src/pipaLines.js';
import { allPhrases } from '../src/phrases.js';

it('interpreta la respuesta de Carmen según el turno', () => {
  expect(rabbitReply('Que duerma tranquila', 'question')).toBe('rest');
  expect(rabbitReply('Ruido', 'question')).toBe('noise');
  expect(rabbitReply('No hacer ruido', 'question')).toBe('rest');
  expect(rabbitReply('Sí, vamos', 'question')).toBeNull();
  expect(rabbitReply('Sí, vamos', 'ready')).toBe('open');
  expect(allPhrases()).toEqual(expect.arrayContaining(Object.values(PIPA_LINES)));
});

it('ajusta el reto con tres rondas autónomas y dos rondas con ayuda', () => {
  const play = (progress, result) => applyResult(progress, result);
  const advanced = Array(3).fill({ clean: true }).reduce(play, undefined);
  expect(advanced.level).toBe(1);
  expect(Array(2).fill({ clean: false, hints: 1 }).reduce(play, advanced).level).toBe(0);
});

it('ofrece descubrimientos completados y una idea familiar específica', () => {
  const acts = { flota: { rounds: 1 }, rimas: { rounds: 0 } };
  expect(discoveryOptions(acts, { step: 2 })).toEqual(['flota']);
  expect(discoveryOptions(acts, { step: 3 })).toEqual(['flota', REFUGE_ID]);
  const entry = journalEntry({ kind: 'discovery', activity: 'flota', note: ' Un corcho flota. ' });
  expect(entry.note).toBe('Un corcho flota.');
  expect(journalIdea(entry)).toContain('corcho');
  expect(journalEntry({ kind: 'drawing', image: 'https://example.com/image.png', note: 'Mi dibujo' })).toBeNull();
});
