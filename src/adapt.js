// Motor de adaptación. Señales: aciertos limpios (sin errores ni pista). El tiempo NO se usa.
export const LEVELS = 3; // 0 Exploradora (~4) · 1 Descubridora (~5) · 2 Aventurera (~6) — etiquetas solo para adultos
export const WINDOW = 4;

export function applyResult(act = { level: 0, hist: [], rounds: 0, clean: 0 }, r) {
  const hist = [...act.hist, !!r.clean].slice(-WINDOW);
  let level = act.level;
  let h = hist;
  let supportRun = r.hints > 0 ? (act.supportRun ?? 0) + 1 : 0;
  const independent = hist.filter(Boolean).length;
  if (independent >= 3 && level < LEVELS - 1) { level++; h = []; supportRun = 0; }
  else if (level > 0 && (supportRun >= 2 || (hist.length === WINDOW && independent <= 1))) {
    level--; h = []; supportRun = 0;
  }
  return { level, hist: h, supportRun, rounds: act.rounds + 1, clean: act.clean + (r.clean ? 1 : 0) };
}

// Los padres pueden fijar el nivel (0..2) o dejarlo en 'auto'.
export const effectiveLevel = (settings, act) =>
  Number.isInteger(settings.difficulty) ? settings.difficulty : act?.level ?? 0;
