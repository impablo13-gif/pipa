import { createContext, useContext, useRef, useState } from 'react';
import { saveCheckpoint } from './store.js';

export const RoundContext = createContext(null);

export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function useRoundRandom() {
  const round = useContext(RoundContext);
  const [random] = useState(() => round ? seededRandom(round.seed * 31 + round.round) : Math.random);
  return random;
}

export function useRoundRecord(key, initial) {
  const round = useContext(RoundContext);
  const [value, setValue] = useState(() => round?.parts.current?.[key] ?? initial);
  const previous = useRef(value);
  return [value, (next) => {
    const nextValue = typeof next === 'function' ? next(previous.current) : next;
    previous.current = nextValue;
    setValue(nextValue);
    if (round) {
      round.parts.current = { ...round.parts.current, [key]: nextValue };
      const { id, parts, ...checkpoint } = round;
      saveCheckpoint(id, { ...checkpoint, data: parts.current });
    }
  }];
}
