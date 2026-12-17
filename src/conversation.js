const WORLD_WORDS = {
  atelier: /\b(pint\w*|colore\w*|dibu\w*|arte)\b/,
  lib: /\b(cuent\w*|historia para dormir|leer|libro\w*)\b/,
  geo: /\b(mapas?|pais\w*|mundo|bandera\w*|explorar)\b/,
  num: /\b(numer\w*|contar|sum\w*|manzana\w*)\b/,
  time: /\b(tiempo|dinosaur\w*|castillo\w*)\b/,
  lab: /\b(experiment\w*|laboratorio|planta\w*|huerto|cuidar|mascota\w*)\b/,
  puz: /\b(acertijo\w*|parejas|eco|puzle\w*)\b/,
};

const ANIMAL_REPLIES = [
  [/\b(perr\w*|toby)\b/, 'toby', 'Los perros necesitan agua fresca, descanso y paseos. ¿Quieres practicar cómo cuidarlos?'],
  [/\b(gat\w*|luna)\b/, 'luna', 'Los gatos suelen buscar un sitio tranquilo para dormir. ¿Vamos a cuidar a Luna en el laboratorio?'],
  [/\b(conej\w*)\b/, 'nube', 'A Nube, el conejo, le gusta tener un escondite tranquilo. ¿Vamos a conocerlo?'],
  [/\b(pajar\w*|buho\w*)\b/, 'pajaro', 'Podemos disfrutar de los pájaros mirando desde lejos. ¿Quieres ver uno en el parque?'],
  [/\b(maripos\w*)\b/, 'mariposa', 'Una mariposa se posa a veces sobre una flor. ¿Te apetece observar una?'],
];

export function understandReply(text, hasSuggestion) {
  const clean = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  if (/\b(mas despacio|despacio)\b/.test(clean)) return { kind: 'slow' };
  if (/\b(pista|ayuda)\b/.test(clean)) return { kind: 'hint' };
  if (/\b(quiero parar|para ya|quiero descansar)\b/.test(clean)) return { kind: 'bye' };
  if (/^(no\b|otra\b|otra idea\b|ningun\w*\b)/.test(clean)) return { kind: 'different' };
  if (hasSuggestion && /^(si\b|vale\b|vamos\b|de acuerdo\b|venga\b)/.test(clean)) return { kind: 'go' };
  if (/\b(adios|hasta luego|hasta pronto)\b/.test(clean)) return { kind: 'bye' };
  if (/\b(repite|repitelo|otra vez)\b/.test(clean)) return { kind: 'repeat' };
  if (/\b(como estas|que tal|quien eres|como te llamas)\b/.test(clean)) return { kind: 'askAnimal' };
  const animal = ANIMAL_REPLIES.find(([words]) => words.test(clean));
  if (animal) return { kind: 'animal', animal: animal[1], reply: animal[2] };
  const world = Object.keys(WORLD_WORDS).find((id) => WORLD_WORDS[id].test(clean));
  if (world) return { kind: 'world', id: world };
  if (/\b(hola|buenas)\b/.test(clean)) return { kind: 'askAnimal' };
  return { kind: 'unknown' };
}
