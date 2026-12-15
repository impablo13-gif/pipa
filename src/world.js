import { shuffle } from './gen.js';

// Mapa del mundo dibujado a mano (formas simplificadas, propias) + países con sus cosas típicas.
// Coordenadas en grados [lon, lat]; se proyectan a un lienzo de 1000×500.
export const proj = ([lon, lat]) => [Math.round(((lon + 180) / 360) * 1000), Math.round(((85 - lat) / 175) * 500)];
const poly = (pts) => `M${pts.map((p) => proj(p).join(' ')).join('L')}Z`;

export const LAND = [
  { cont: 'america', label: [-100, 45], d: poly([[-168, 66], [-156, 71], [-125, 70], [-95, 72], [-80, 68], [-62, 58], [-56, 52], [-66, 44], [-76, 36], [-81, 30], [-80, 25], [-90, 29], [-97, 26], [-97, 19], [-88, 21], [-88, 16], [-83, 10], [-79, 8], [-83, 8], [-92, 15], [-105, 20], [-110, 24], [-114, 31], [-118, 33], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 60], [-166, 64]]) },
  { cont: 'america', d: poly([[-79, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-58, -35], [-65, -41], [-66, -47], [-69, -52], [-72, -54], [-75, -48], [-73, -38], [-71, -30], [-70, -18], [-76, -14], [-81, -5], [-80, 0], [-77, 4]]) },
  { cont: 'america', d: poly([[-55, 60], [-45, 60], [-20, 70], [-20, 82], [-60, 82], [-70, 76], [-55, 68]]) },
  { cont: 'europa', label: [15, 50], d: poly([[-10, 36], [-9, 43], [-2, 43.5], [-1, 46], [-4, 48], [2, 51], [5, 53], [8, 54], [9, 57], [10, 55], [13, 54], [20, 55], [22, 58], [30, 60], [30, 70], [60, 68], [60, 52], [50, 46], [40, 42], [30, 41], [26, 40], [24, 37], [20, 39], [19, 42], [14, 45], [18, 40], [16, 38], [12, 38], [8, 44], [3, 43], [-2, 37], [-6, 36]]) },
  { cont: 'europa', d: poly([[5, 58], [5, 62], [12, 66], [20, 70], [28, 71], [30, 67], [24, 65], [22, 60], [18, 59], [16, 56], [12, 56], [8, 58]]) },
  { cont: 'europa', d: poly([[-5, 50], [1, 51], [2, 53], [-3, 56], [-3, 59], [-6, 58], [-5, 54], [-3, 53]]) },
  { cont: 'europa', d: poly([[-10, 52], [-6, 52], [-6, 55], [-10, 54]]) },
  { cont: 'africa', label: [18, 5], d: poly([[-17, 15], [-17, 21], [-10, 30], [-6, 36], [10, 37], [11, 33], [20, 31], [32, 31], [34, 28], [43, 12], [51, 12], [40, -3], [40, -15], [35, -24], [32, -29], [26, -34], [18, -34], [12, -18], [13, -5], [9, 4], [-8, 4], [-13, 8]]) },
  { cont: 'asia', label: [90, 48], d: poly([[60, 68], [60, 52], [50, 46], [40, 42], [30, 41], [36, 36], [35, 31], [39, 22], [43, 13], [52, 16], [59, 22], [56, 26], [48, 30], [57, 26], [62, 25], [66, 25], [73, 20], [77, 8], [80, 15], [88, 22], [92, 22], [98, 16], [100, 6], [104, 1], [101, 13], [106, 10], [109, 20], [121, 29], [122, 40], [128, 35], [130, 43], [140, 48], [160, 60], [170, 64], [180, 68], [140, 72], [110, 77], [80, 73], [70, 70]]) },
  { cont: 'asia', d: poly([[130, 32], [135, 34], [140, 36], [142, 42], [141, 45], [138, 38], [131, 34]]) },
  { cont: 'asia', d: poly([[95, 5], [100, 2], [106, -6], [101, -3]]) },
  { cont: 'asia', d: poly([[109, 1], [115, 7], [118, 4], [116, -3], [110, -3]]) },
  { cont: 'oceania', label: [134, -26], d: poly([[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [151, -34], [146, -39], [138, -35], [131, -31], [115, -34]]) },
  { cont: 'oceania', d: poly([[172, -34], [178, -38], [174, -41], [172, -46], [167, -46], [172, -41]]) },
  { cont: 'antartida', label: [0, -78], d: poly([[-180, -72], [-60, -65], [0, -70], [100, -66], [180, -72], [180, -90], [-180, -90]]) },
];

export const WORLD_VB = [0, 0, 1000, 500];
const BOX = { europa: [-11, 35, 38, 66], africa: [-20, -36, 52, 38], asia: [26, -8, 150, 75], oceania: [110, -48, 180, -8], america: [-170, -57, -34, 72], antartida: [-180, -90, 180, -62] };
export function vbFor(cont) {
  const b = BOX[cont];
  if (!b) return WORLD_VB;
  const [x1, y1] = proj([b[0], b[3]]); const [x2, y2] = proj([b[2], b[1]]);
  const w = Math.min(1000, Math.max(x2 - x1, (y2 - y1) * 2) * 1.12), h = w / 2;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return [Math.max(0, Math.min(1000 - w, cx - w / 2)), Math.max(0, Math.min(500 - h, cy - h / 2)), w, h];
}

// id = id de bandera en COUNTRIES (si hay). de = "de/del..." cuando lleva artículo. things: [emoji, nombre con artículo].
export const PLACES = [
  { id: 'gl', name: 'Galicia', cont: 'europa', ll: [-8, 42.8], things: [['🐙', 'el pulpo'], ['⛪', 'la catedral de Santiago'], ['🐚', 'la vieira']], fact: 'Galicia está en el noroeste de España. Tiene mucho mar, mucho verde y mucha lluvia.' },
  { id: 'es', name: 'España', cont: 'europa', ll: [-3.7, 40.4], things: [['🥘', 'la paella'], ['🐂', 'el toro'], ['💃', 'el flamenco']], fact: 'En España se habla español, y también gallego, catalán y euskera.' },
  { id: 'fr', name: 'Francia', cont: 'europa', ll: [2.3, 46.6], things: [['🗼', 'la Torre Eiffel'], ['🥐', 'el cruasán'], ['🧀', 'el queso']], fact: 'En Francia está París, la ciudad de la Torre Eiffel.' },
  { id: 'it', name: 'Italia', cont: 'europa', ll: [12.5, 42.5], things: [['🍕', 'la pizza'], ['🍝', 'la pasta'], ['🏛️', 'el Coliseo']], fact: 'En Italia está Roma, una ciudad muy antigua.' },
  { id: 'de', name: 'Alemania', cont: 'europa', ll: [10.4, 51.2], things: [['🥨', 'el pretzel'], ['🏰', 'un castillo de cuento'], ['🌲', 'el bosque']], fact: 'Alemania está en el centro de Europa y tiene bosques y castillos.' },
  { id: 'ie', name: 'Irlanda', cont: 'europa', ll: [-8, 53.2], things: [['🍀', 'el trébol'], ['🐑', 'las ovejas'], ['🎻', 'la música tradicional']], fact: 'Irlanda es una isla verde. El trébol de tres hojas es uno de sus símbolos.' },
  { id: 'gb', name: 'Reino Unido', de: 'del Reino Unido', cont: 'europa', ll: [-1.5, 52.6], things: [['🕰️', 'el Big Ben'], ['🚌', 'el autobús rojo de dos pisos'], ['☕', 'la hora del té']], fact: 'El Reino Unido está en una isla grande y en otras más pequeñas. Allí está el Big Ben.' },
  { id: 'nl', name: 'Países Bajos', de: 'de los Países Bajos', cont: 'europa', ll: [5.3, 52.2], things: [['🌷', 'los tulipanes'], ['🚲', 'la bicicleta'], ['🏡', 'las casas junto al canal']], fact: 'En los Países Bajos hay muchísimos tulipanes, y la gente va en bicicleta a todas partes.' },
  { id: 'ru', name: 'Rusia', cont: 'europa', ll: [37.6, 55.7], things: [['🪆', 'las muñecas rusas'], ['❄️', 'el invierno nevado'], ['🐻', 'el oso pardo']], fact: 'Rusia es el país más grande del mundo.' },
  { id: 'eg', name: 'Egipto', cont: 'africa', ll: [31, 27], things: [['🔺', 'las pirámides'], ['🐪', 'el camello'], ['🏺', 'las vasijas antiguas']], fact: 'En Egipto hay pirámides enormes, construidas hace más de cuatro mil años.' },
  { id: 'ke', name: 'Kenia', cont: 'africa', ll: [37, 0], things: [['🦁', 'el león'], ['🦒', 'la jirafa'], ['🦓', 'la cebra']], fact: 'En Kenia viven leones, jirafas y elefantes, en grandes llanuras.' },
  { id: 'in', name: 'India', de: 'de la India', cont: 'asia', ll: [78, 22], things: [['🕌', 'el Taj Mahal'], ['🐘', 'el elefante asiático'], ['🍛', 'el curry']], fact: 'La India es un país enorme con muchísima gente. Allí está el Taj Mahal.' },
  { id: 'cn', name: 'China', cont: 'asia', ll: [104, 35], things: [['🐼', 'el panda gigante'], ['🧱', 'la Gran Muralla'], ['🥢', 'los palillos']], fact: 'En China vive el panda gigante, y allí está la Gran Muralla.' },
  { id: 'jp', name: 'Japón', cont: 'asia', ll: [138, 36], things: [['🍣', 'el sushi'], ['🗻', 'el monte Fuji'], ['🌸', 'los cerezos en flor']], fact: 'Japón está formado por muchas islas. En primavera florecen los cerezos.' },
  { id: 'au', name: 'Australia', cont: 'oceania', ll: [134, -25], things: [['🐨', 'el koala'], ['🦘', 'el canguro'], ['🪃', 'el bumerán']], fact: 'Australia es a la vez un país y una isla enorme. Allí viven los canguros y los koalas.' },
  { id: 'us', name: 'Estados Unidos', cont: 'america', ll: [-98, 39], things: [['🗽', 'la Estatua de la Libertad'], ['🏀', 'el baloncesto'], ['🦅', 'el águila de cabeza blanca']], fact: 'En Estados Unidos está la Estatua de la Libertad, en la ciudad de Nueva York.' },
  { id: 'ca', name: 'Canadá', cont: 'america', ll: [-100, 57], things: [['🍁', 'la hoja de arce'], ['🦫', 'el castor'], ['🏒', 'el hockey sobre hielo']], fact: 'Canadá es muy grande y tiene muchos bosques y lagos. Su símbolo es la hoja de arce.' },
  { id: 'mx', name: 'México', cont: 'america', ll: [-102, 23], things: [['🌮', 'los tacos'], ['🌵', 'el cactus'], ['🎺', 'los mariachis']], fact: 'En México se hacen tacos y hay música de mariachis.' },
  { id: 'pe', name: 'Perú', cont: 'america', ll: [-75, -10], things: [['🦙', 'la llama'], ['🌄', 'Machu Picchu'], ['🥔', 'la patata']], fact: 'En Perú viven las llamas y está Machu Picchu, una ciudad de piedra en las montañas.' },
  { id: 'br', name: 'Brasil', cont: 'america', ll: [-52, -10], things: [['⚽', 'el fútbol'], ['🥁', 'el carnaval'], ['🦜', 'el loro']], fact: 'Brasil es el país más grande de Sudamérica. Allí hay selva, fútbol y carnaval.' },
  { id: 'ar', name: 'Argentina', cont: 'america', ll: [-64, -34], things: [['🕺', 'el tango'], ['🥩', 'la carne asada'], ['🏔️', 'los Andes']], fact: 'En Argentina se baila el tango y están los Andes, unas montañas altísimas.' },
];
export const placeDe = (p) => p.de ?? p.name;
export const placeXY = (p) => proj(p.ll);

// Historia ↔ mapa: dónde pasó y un dato. where: id de lugar (o null).
export const ERA_EXTRA = {
  dino: { where: null, fact: 'Algunos dinosaurios eran tan grandes como una casa, y otros eran pequeños como una gallina.' },
  pre: { where: 'es', fact: 'Las personas de la prehistoria pintaron animales en las paredes de las cuevas. En la cueva de Altamira, en España, todavía se pueden ver bisontes pintados.' },
  egipto: { where: 'eg', fact: 'Los faraones mandaron construir pirámides. Escribían con dibujos que se llaman jeroglíficos.' },
  roma: { where: 'it', fact: 'Los romanos hablaban latín. De su idioma vienen el español, el italiano y el francés.' },
  medieval: { where: 'gl', fact: 'Los caballeros vivían en castillos. Mucha gente caminaba hasta Santiago de Compostela, en Galicia.' },
  espacio: { where: 'ru', fact: 'Yuri Gagarin, de Rusia, fue la primera persona que viajó al espacio.' },
};

// Rondas del juego «¿De dónde es?» (puro y testeable). level 0: 3 chinchetas; 1: 5 (una por continente); 2: zoom a un continente.
export function ubicaRound(level, r = Math.random) {
  const pick = (a) => a[Math.floor(r() * a.length)];
  const shuf = (a) => [...a].sort(() => r() - 0.5);
  if (level >= 2) {
    const conts = [...new Set(PLACES.map((p) => p.cont))].filter((c) => PLACES.filter((p) => p.cont === c).length >= 3);
    const cont = pick(conts);
    const pins = PLACES.filter((p) => p.cont === cont && p.id !== 'gl');
    const place = pick(pins);
    return { place, thing: pick(place.things), pins: shuf(pins), view: cont };
  }
  const place = pick(PLACES);
  const other = shuf([...new Set(PLACES.map((p) => p.cont))].filter((c) => c !== place.cont));
  const extra = other.slice(0, level === 0 ? 2 : 4).map((c) => pick(PLACES.filter((p) => p.cont === c)));
  return { place, thing: pick(place.things), pins: shuf([place, ...extra]), view: null };
}

const MAP_REGIONS = [
  ['es', 'fr', 'it', 'de', 'ie', 'gb', 'nl', 'ru'],
  ['ca', 'us', 'mx', 'pe', 'br', 'ar'],
  ['in', 'cn', 'jp'],
];

export function mapSearchRound(level, r = Math.random) {
  const regions = MAP_REGIONS.map((ids) => ids.map((id) => PLACES.find((place) => place.id === id)));
  const region = shuffle(regions.filter((places) => places.length >= level + 2), r)[0];
  const pins = shuffle(region, r).slice(0, level + 2);
  const target = pins[0];
  return { target, pins: shuffle(pins, r), view: target.cont, guided: level === 0 };
}
