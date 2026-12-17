import { ACT_INFO, WORLDS } from './content.js';

export const REFUGE_ID = 'refugio-pipa';
export const REFUGE_STEPS = ['Encontrar las huellas', 'Preparar el rincón de Nube', 'Dibujar el cartel'];
export const DISCOVERY_NOTES = ['Me gustó descubrirlo', 'Lo hice paso a paso', 'Quiero enseñárselo a mi familia'];
export const DRAWING_NOTES = ['Lo dibujé yo', 'Me gustaron estos colores', 'Es un dibujo para regalar'];
const WORLD_IDEAS = {
  atelier: 'Dibujad el mismo objeto por turnos y buscad tres detalles distintos.',
  lib: 'Mirad la portada de otro cuento y turnaos para imaginar cómo empieza.',
  geo: 'Dibujad un mapa de casa y marcad dónde esconderíais un tesoro.',
  num: 'Repartid seis cucharas entre dos personas y contad cuántas tiene cada una.',
  time: 'Ordenad tres fotos familiares desde la más antigua hasta la más reciente.',
  lab: 'Buscad juntos un lugar tranquilo de casa. ¿Qué sonidos se oyen allí?',
  puz: 'Haced una serie con dos tipos de calcetines y dejad que otra persona la continúe.',
};
const IDEAS = {
  [REFUGE_ID]: 'Dibujad un mapa desde la puerta de casa hasta vuestro rincón de lectura.',
  flota: 'Con un cuenco de agua y una persona adulta, probad qué hacen un corcho y una cuchara.',
};

export function journalTitle(entry) {
  if (entry.kind === 'drawing') return 'Mi dibujo';
  return entry.activity === REFUGE_ID ? 'El refugio de Pipa' : ACT_INFO[entry.activity]?.[0] ?? 'Mi descubrimiento';
}

export function journalIdea(entry) {
  if (entry.kind === 'drawing') return WORLD_IDEAS.atelier;
  return IDEAS[entry.activity] ?? WORLD_IDEAS[WORLDS.find((world) => world.acts.includes(entry.activity))?.id];
}

export function discoveryOptions(acts, refuge) {
  const completed = Object.keys(acts).filter((id) => acts[id]?.rounds > 0 && Object.hasOwn(ACT_INFO, id));
  if (refuge.step === REFUGE_STEPS.length) completed.push(REFUGE_ID);
  return completed;
}

export function journalEntry(input) {
  const note = typeof input.note === 'string' ? input.note.trim().slice(0, 120) : '';
  if (!note) return null;
  if (input.kind === 'drawing' && typeof input.image === 'string' && input.image.startsWith('data:image/png;base64,')) {
    return { kind: 'drawing', image: input.image, note };
  }
  if (input.kind === 'discovery' && (input.activity === REFUGE_ID || Object.hasOwn(ACT_INFO, input.activity))) {
    return { kind: 'discovery', activity: input.activity, note };
  }
  return null;
}
