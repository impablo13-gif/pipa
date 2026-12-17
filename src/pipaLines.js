export const PIPA_LINES = {
  saludo: '¡Hola Carmen! Qué bien que hayas venido. ¿Jugamos juntas?',
  cuento: 'Mira la portada. ¿Quién crees que vive en esa casita?',
  conejo: '¡Vamos a ayudar a Nube! Se ha tumbado en su rincón. ¿Qué crees que necesita ahora?',
  conejo_pista: 'Mira, Nube tiene los ojitos medio cerrados. ¿Le dejamos descansar o hacemos ruido?',
  conejo_descanso: 'Eso es. Si dejamos el rincón tranquilo, Nube puede descansar. ¿Vamos al laboratorio a prepararlo?',
  conejo_ruido: 'Con tanto ruido le costaría dormir. Probemos a dejar el rincón tranquilo. ¿Vamos al laboratorio a prepararlo?',
  conejo_otro: 'Podemos elegir juntas. ¿Dejamos descansar a Nube o hacemos ruido?',
  conejo_vamos: 'Vamos juntas. En el laboratorio puedes preparar un rincón tranquilo para Nube.',
};

const normalize = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export function rabbitReply(text, stage) {
  const clean = normalize(text);
  if (stage === 'ready') {
    if (/^(?:si|vale|venga|vamos|claro|quiero)\b/u.test(clean)) return 'open';
    return null;
  }
  if (stage !== 'question') return null;
  if (/\b(?:ruido|grit\w*|despert\w*)\b/.test(clean) && !/\b(?:no|sin|evitar)\b/.test(clean)) return 'noise';
  if (/\b(?:descans\w*|dorm\w*|tranquil\w*|silencio|sin ruido|no hacer ruido)\b/.test(clean)) return 'rest';
  return null;
}
