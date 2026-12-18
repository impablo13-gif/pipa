// Contenido. Información simplificada pero correcta; nada inventado.
import { STORIES } from './stories.js';
export const STICKER_EVERY = 5; // una pegatina cada 5 estrellas (nunca se pierden)
export const STICKERS = [
  ['🦋', 'mariposa'], ['🌈', 'arcoíris'], ['🐙', 'pulpo'], ['🦄', 'unicornio'], ['🍓', 'fresa'], ['🌻', 'girasol'],
  ['🐳', 'ballena'], ['🚀', 'cohete'], ['🎈', 'globo'], ['🐝', 'abeja'], ['🍀', 'trébol'], ['🐢', 'tortuga'],
  ['🌟', 'estrella'], ['🐞', 'mariquita'], ['🍉', 'sandía'], ['🦕', 'dinosaurio'],
];

export const WORLDS = [
  { id: 'atelier', name: 'El Atelier de Carmen', emoji: '🎨', color: '#ffd3dc', acts: ['libre', 'colorear', 'traza', 'escenas-pipa'] },
  { id: 'lib', name: 'La biblioteca de cuentos', emoji: '📚', color: '#ffe6c9', acts: ['primeros-sonidos', 'rimas', 'silabas', 'mi-nombre', ...STORIES.map((s) => s.id)] },
  { id: 'geo', name: 'La vuelta al mundo', emoji: '🗺️', color: '#cfe8ff', acts: ['atlas', 'expedicion', 'encuentra', 'ubica', 'paisajes', 'animales', 'banderas'] },
  { id: 'num', name: 'El bosque de los números', emoji: '🌳', color: '#cdeedd', acts: ['manzanas', 'repartir', 'compara', 'faltante', 'sumas'] },
  { id: 'time', name: 'La máquina del tiempo', emoji: '⏳', color: '#fff1b8', acts: ['linea', 'rutina', 'inventos', 'orden', 'epoca'] },
  { id: 'lab', name: 'El laboratorio de las maravillas', emoji: '🔬', color: '#e3d7ff', acts: ['planta', 'cuidados', 'colores', 'materiales', 'sentidos', 'flota', 'absorbe', 'sombras'] },
  { id: 'puz', name: 'La isla de los acertijos', emoji: '🧩', color: '#c9f0ef', acts: ['memoria', 'serie', 'intruso', 'eco', 'ritmos', 'jugar-juntos'] },
];

// Actividades que no son rondas (pantallas propias): lienzo, colorear, atlas, línea del tiempo y cuentos.
export const SPECIAL = ['escenas-pipa', 'libre', 'colorear', 'atlas', 'linea', ...STORIES.map((s) => s.id)];
export const ACT_INFO = {
  'escenas-pipa': ['Construye una escena', '🏡'],
  'mi-nombre': ['Las letras de mi nombre', '✍️'],
  'jugar-juntos': ['Adivina con alguien', '🤝'],
  rimas: ['Palabras que riman', '🎶'], silabas: ['Una palmada por sílaba', '👏'],
  repartir: ['Reparte la merienda', '🍎'], expedicion: ['De Galicia al mundo', '🧭'],
  flota: ['¿Flota o se hunde?', '🫧'], absorbe: ['¿Absorbe la gota?', '💧'], sombras: ['Juega con las sombras', '☀️'], ritmos: ['Mi pequeño concierto', '🥁'],
  'primeros-sonidos': ['Primeros sonidos', '👂'],
  traza: ['Une los puntos', '✏️'], compara: ['¿Dónde hay más?', '🍓'],
  faltante: ['El número escondido', '🔢'], paisajes: ['Explora paisajes', '🏔️'],
  encuentra: ['Busca en el mapa', '📍'], rutina: ['Antes y después', '🌤️'],
  inventos: ['Inventos de ayer y hoy', '💡'], materiales: ['¿De qué está hecho?', '🧪'],
  sentidos: ['Los cinco sentidos', '👂'], intruso: ['Encuentra el intruso', '🔎'],
  eco: ['El eco de Pipa', '🎵'],
  ...Object.fromEntries(STORIES.map((s) => [s.id, [s.title, s.emoji]])),
  atlas: ['Atlas del mundo', '🌍'], ubica: ['¿De dónde es?', '📍'], linea: ['Viaja por la historia', '🕰️'],
  libre: ['Lienzo libre', '🖌️'], colorear: ['Colorear', '🖍️'],
  animales: ['¿Dónde vive?', '🦁'], banderas: ['Banderas', '🚩'],
  manzanas: ['Recoge manzanas', '🍎'], sumas: ['Más y menos', '➕'],
  orden: ['Ordena el tiempo', '🦖'], epoca: ['¿De qué época?', '🏰'],
  planta: ['Cuida el huerto', '🌱'], cuidados: ['Cuida a los animales', '🐾'], colores: ['Mezcla colores', '🎨'],
  memoria: ['Parejas', '🃏'], serie: ['¿Qué sigue?', '🔴'],
};

export const WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

export const CONTINENTS = [
  { id: 'africa', name: 'África', emoji: '🌍', color: '#ffe0a8' },
  { id: 'america', name: 'América', emoji: '🌎', color: '#c9f0c9' },
  { id: 'asia', name: 'Asia', emoji: '🌏', color: '#ffd3dc' },
  { id: 'europa', name: 'Europa', emoji: '🌍', color: '#cfe8ff' },
  { id: 'oceania', name: 'Oceanía', emoji: '🌏', color: '#d9ccff' },
  { id: 'antartida', name: 'La Antártida', emoji: '❄️', color: '#e6f4ff' },
];

export const ANIMALS = [
  { id: 'leon', emoji: '🦁', say: 'el león', continent: 'africa' },
  { id: 'canguro', emoji: '🦘', say: 'el canguro', continent: 'oceania' },
  { id: 'panda', emoji: '🐼', say: 'el panda gigante', continent: 'asia' },
  { id: 'llama', emoji: '🦙', say: 'la llama', continent: 'america' },
  { id: 'pinguino', emoji: '🐧', say: 'el pingüino emperador', continent: 'antartida' },
  { id: 'lobo', emoji: '🐺', say: 'el lobo ibérico', continent: 'europa' },
];

// t: 'h' franjas horizontales, 'v' verticales; w: pesos; c: colores
export const COUNTRIES = [
  { id: 'es', name: 'España', t: 'h', w: [1, 2, 1], c: ['#c60b1e', '#ffc400', '#c60b1e'] },
  { id: 'fr', name: 'Francia', t: 'v', c: ['#0055a4', '#ffffff', '#ef4135'] },
  { id: 'it', name: 'Italia', t: 'v', c: ['#009246', '#ffffff', '#ce2b37'] },
  { id: 'de', name: 'Alemania', t: 'h', c: ['#000000', '#dd0000', '#ffce00'] },
  { id: 'ie', name: 'Irlanda', t: 'v', c: ['#169b62', '#ffffff', '#ff883e'] },
  { id: 'nl', name: 'Países Bajos', t: 'h', c: ['#ae1c28', '#ffffff', '#21468b'] },
  { id: 'jp', name: 'Japón', t: 'circle' },
  { id: 'gl', name: 'Galicia', t: 'galicia' },
  { id: 'ru', name: 'Rusia', t: 'h', c: ['#ffffff', '#0039a6', '#d52b1e'] },
  { id: 'eg', name: 'Egipto', t: 'h', c: ['#ce1126', '#ffffff', '#000000'] },
  { id: 'in', name: 'India', t: 'h', c: ['#ff9933', '#ffffff', '#138808'], e: '☸️' },
  { id: 'ca', name: 'Canadá', t: 'v', w: [1, 2, 1], c: ['#d52b1e', '#ffffff', '#d52b1e'], e: '🍁' },
  { id: 'mx', name: 'México', t: 'v', c: ['#006847', '#ffffff', '#ce1126'], e: '🦅' },
  { id: 'pe', name: 'Perú', t: 'v', c: ['#d91023', '#ffffff', '#d91023'] },
  { id: 'ar', name: 'Argentina', t: 'h', c: ['#74acdf', '#ffffff', '#74acdf'], e: '☀️' },
  { id: 'gb', name: 'Reino Unido', t: 'gb' },
  { id: 'br', name: 'Brasil', t: 'br' },
  { id: 'cn', name: 'China', t: 'cn' },
];

// Orden cronológico, de más antiguo a más reciente. clue = pista hablada, fact = dato.
export const ERAS = [
  { id: 'dino', emoji: '🦖', name: 'Dinosaurios', clue: 'Eran enormes y vivieron mucho antes de que existieran las personas.' },
  { id: 'pre', emoji: '🔥', name: 'Prehistoria', clue: 'Las personas hacían herramientas de piedra y aprendieron a usar el fuego.' },
  { id: 'egipto', emoji: '🔺', name: 'Antiguo Egipto', clue: 'Construyeron pirámides, enormes tumbas para sus faraones.' },
  { id: 'roma', emoji: '🏛️', name: 'Roma', clue: 'Construyeron caminos, puentes y acueductos por todo su imperio.' },
  { id: 'medieval', emoji: '🏰', name: 'Edad Media', clue: 'Se construyeron muchos castillos con grandes murallas.' },
  { id: 'espacio', emoji: '🚀', name: 'Viajes al espacio', clue: 'Hace más de sesenta años una persona viajó por primera vez al espacio.' },
];

export const SYMBOLS = ['🔴', '🔵', '🟡', '🟢', '⭐', '❤️', '🟣', '🟠', '🌙', '🍀', '🔷', '🌸'];

// Pigmentos (pintura): rojo+amarillo=naranja, amarillo+azul=verde, rojo+azul=morado
export const PAINTS = {
  red: { name: 'rojo', hex: '#ff6b6b' }, yellow: { name: 'amarillo', hex: '#ffd93d' }, blue: { name: 'azul', hex: '#4d96ff' },
  orange: { name: 'naranja', hex: '#ff9f45' }, green: { name: 'verde', hex: '#5bc97a' }, purple: { name: 'morado', hex: '#9b6bff' },
  white: { name: 'blanco', hex: '#ffffff' }, pink: { name: 'rosa', hex: '#ff9ec7' }, sky: { name: 'celeste', hex: '#8fd3ff' },
  brown: { name: 'marrón', hex: '#a9744f' }, lilac: { name: 'lila', hex: '#d2b8ff' },
  lime: { name: 'verde claro', hex: '#b5e8a0' }, cream: { name: 'crema', hex: '#fff1a8' },
};
// Mezclas con blanco (colores claros) y verde+rojo (marrón). Aparte de MIXES: esas tres son las primarias.
export const MIXES_PLUS = [
  { a: 'red', b: 'white', res: 'pink' },
  { a: 'blue', b: 'white', res: 'sky' },
  { a: 'red', b: 'green', res: 'brown' },
  { a: 'purple', b: 'white', res: 'lilac' },
  { a: 'green', b: 'white', res: 'lime' },
  { a: 'yellow', b: 'white', res: 'cream' },
];
// Objetos con su color, para «¿de qué color es?».
export const COLOR_THINGS = [
  { emoji: '🍓', say: 'la fresa', color: 'red' }, { emoji: '🍅', say: 'el tomate', color: 'red' },
  { emoji: '🍌', say: 'el plátano', color: 'yellow' }, { emoji: '🌻', say: 'el girasol', color: 'yellow' },
  { emoji: '🫐', say: 'los arándanos', color: 'blue' }, { emoji: '🐳', say: 'la ballena azul', color: 'blue' },
  { emoji: '🥕', say: 'la zanahoria', color: 'orange' }, { emoji: '🍊', say: 'la mandarina', color: 'orange' },
  { emoji: '🥦', say: 'el brócoli', color: 'green' }, { emoji: '🐸', say: 'la rana', color: 'green' },
  { emoji: '🍇', say: 'las uvas moradas', color: 'purple' }, { emoji: '🍆', say: 'la berenjena', color: 'purple' },
  { emoji: '🐷', say: 'el cerdito', color: 'pink' }, { emoji: '☁️', say: 'las nubes', color: 'white' },
  { emoji: '🍫', say: 'el chocolate', color: 'brown' }, { emoji: '🐻', say: 'el oso pardo', color: 'brown' },
];
export const MIXES = [
  { a: 'red', b: 'yellow', res: 'orange' },
  { a: 'yellow', b: 'blue', res: 'green' },
  { a: 'red', b: 'blue', res: 'purple' },
];

export const PLANT_GOOD = [
  { id: 'sol', emoji: '☀️', name: 'el sol', good: true },
  { id: 'agua', emoji: '💧', name: 'el agua', good: true },
];
export const PLANT_BAD = [
  { id: 'choco', emoji: '🍫', name: 'el chocolate' },
  { id: 'osito', emoji: '🧸', name: 'el peluche' },
  { id: 'pelota', emoji: '⚽', name: 'la pelota' },
  { id: 'coche', emoji: '🚗', name: 'el coche' },
];

export const MEMORY_SYMS = ['🐶', '🐱', '🐸', '🦊', '🐼', '🦁', '🐮', '🐰', '🐯', '🐵', '🦉', '🐢', '🐙', '🦄', '🐝', '🦋'];
export const PRAISE = ['¡Muy bien!', '¡Lo has conseguido!', '¡Estupendo!', '¡Genial!', '¡Fantástico!', '¡Muy bien, {n}!', '¡Qué bien lo haces, {n}!', '¡Eso es, {n}!'];
export const APP_NAME = 'Pipa';
