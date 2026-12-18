// Todas las frases que Pipa dice, en un solo sitio. La voz grabada se busca por el hash del texto,
// así que componentes y script de generación usan exactamente las mismas cadenas.
import { WORDS } from './content.js';

export const hash = (s) => {
  let h = 2166136261;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return `${(h >>> 0).toString(36)}${s.length.toString(36)}`;
};

export const S = {
  retry: 'Prueba otra vez',
  wrong: (x) => `Eso es ${x}. Prueba otra vez`,
  animalQ: (a) => `¿En qué continente vive ${a.say}?`,
  flagQ: (c) => `¿Cuál es la bandera de ${c.name}?`,
  flagName: (c) => `la bandera de ${c.name}`,
  sumQ: (op, a, b) => `¿Cuánto es ${WORDS[a]} ${op === '+' ? 'más' : 'menos'} ${WORDS[b]}?`,
  apples: (n) => `Ayuda a Pipa a recoger ${WORDS[n]} manzanas. Llévalas a la cesta.`,
  applesMax: (n) => `Pipa solo quería ${WORDS[n]}`,
  order: 'Ordena los tiempos. Empieza por el más antiguo.',
  orderWrong: 'Ese es más nuevo. Busca el más antiguo.',
  eraQ: (e) => `${e.clue} ¿De qué época hablamos?`,
  plant: '¿Qué necesita la planta para crecer? Toca lo que le ayuda.',
  plantYes: (n) => `Sí. La planta necesita ${n}.`,
  plantNo: (n) => `La planta no necesita ${n}.`,
  mix: (p) => `Vamos a pintar. Mezcla dos colores para hacer el ${p}.`,
  mixOk: (a, b, r) => `${a} y ${b} hacen ${r}`,
  mixNo: (r) => `Eso hace ${r}. Prueba otra mezcla.`,
  mixNone: 'Esos dos colores no hacen un color nuevo. Prueba otra mezcla.',
  mixResult: (a, b) => `Mira: ${a} y ${b}. ¿Qué color sale?`,
  mixMissing: (a, r) => `Para hacer ${r} necesitamos ${a} y otro color. ¿Cuál falta?`,
  colorOf: (t) => `¿De qué color es ${t}?`,
  memory: 'Encuentra las parejas iguales.',
  series: '¿Qué viene después? Mira la fila y elige el que falta.',
  free: 'Dibuja lo que quieras.',
  color: 'Elige un dibujo y coloréalo.',
  saved: '¡Guardado en tu galería!',
  gallery: 'Estos son tus dibujos.',
  welcome: (n) => `¡Hola, ${n}! Soy Pipa. ¿Jugamos?`,
  you: (n) => `¡Esa eres tú, ${n}!`,
  hello: (n, world) => `¡Hola, ${n}! ¿Quieres visitar ${world}?`,
  praise: (p, n) => p.replace('{n}', n),
  sticker: (p) => `${p} ¡Has ganado una pegatina nueva!`,
  atlas: 'Toca un continente para acercarte. Después toca una chincheta o una bandera para conocer un país.',
  cont: (c) => `Esto es ${c.name}.`,
  place: (p) => `${p.name}. ${p.fact}`,
  thing: (n, p) => `${cap(n)} ${verb(n)} ${tip(n)} ${de(p)}.`,
  home: (a, c) => `${cap(a.say)} vive en ${c.name}.`,
  where: (n) => `¿De qué país ${verb(n)} ${tip(n)} ${n}? Busca su chincheta en el mapa.`,
  linea: 'Desliza para viajar por la historia. Toca una tarjeta para escuchar.',
  era: (e, x) => `${e.name}. ${x.fact}`,
  storyEnd: '¡Fin! Qué cuento tan bonito.',
};

function cap(s) { return s[0].toUpperCase() + s.slice(1); }
function de(p) { return p.de ?? `de ${p.name}`; }
// «la paella es típica», «los tacos son típicos»: concuerda con el artículo del nombre.
function tip(n) { return /^las\s/.test(n) ? 'típicas' : /^la\s/.test(n) ? 'típica' : /^los\s/.test(n) ? 'típicos' : 'típico'; }
function verb(n) { return /^(las|los)\s/.test(n) ? 'son' : 'es'; }
