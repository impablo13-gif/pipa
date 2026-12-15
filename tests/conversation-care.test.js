import { expect, it } from 'vitest';
import { careCase } from '../src/labCare.js';
import { understandReply } from '../src/conversation.js';
import { greetingPause } from '../src/greeting.js';

it('varía los cuidados y añade decisiones a medida que sube el nivel', () => {
  for (const kind of ['plant', 'animal']) {
    const names = new Set();
    for (let round = 0; round < 5; round++) {
      names.add(careCase(kind, 0, round, 3).name);
      for (let level = 0; level < 3; level++) {
        const { steps } = careCase(kind, level, round, 3);
        expect(steps).toHaveLength(level + 1);
        for (const step of steps) {
          expect(step.options).toHaveLength(level + 2);
          expect(step.options.filter(({ id }) => id === step.answer)).toHaveLength(1);
          expect(step.feedback.length).toBeGreaterThan(10);
        }
      }
    }
    expect(names.size).toBe(5);
  }
});

it('interpreta respuestas libres en español en el contexto de la conversación', () => {
  expect(understandReply('¡Me apetece pintar!', false)).toEqual({ kind: 'world', id: 'atelier' });
  expect(understandReply('Mi animal favorito es el perro', false)).toMatchObject({ kind: 'animal', animal: 'toby' });
  expect(careCase('animal', 0, 0, 12, 'toby').name).toBe('Toby');
  expect(understandReply('Sí, vamos', true)).toEqual({ kind: 'go' });
  expect(understandReply('No, tengo otra idea', true)).toEqual({ kind: 'different' });
  expect(understandReply('Adiós', true)).toEqual({ kind: 'bye' });
});

it('acorta solo un silencio largo dentro del saludo grabado', () => {
  const hz = 1000;
  const samples = new Float32Array(1000);
  samples.fill(0.35, 40, 260);
  samples.fill(0.4, 570, 890);
  expect(greetingPause(samples, hz)).toEqual([290, 540]);
  expect(greetingPause(new Float32Array(1000).fill(0.3), hz)).toBeNull();
});
