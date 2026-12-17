import { ACT_INFO, SPECIAL } from './content.js';
import { STORIES } from './stories.js';

export const MODES = [
  { id: 'escuchar', icon: '🎧', label: 'Escuchar', items: ['puente-pipa', 'luz-faro', 'orquesta-bosque'] },
  { id: 'crear', icon: '🎨', label: 'Crear', items: ['libre', 'escenas-pipa', 'colorear'] },
  { id: 'jugar', icon: '🧩', label: 'Jugar', items: ['primeros-sonidos', 'compara', 'memoria'] },
  { id: 'tranquilo', icon: '🌙', label: 'Un rato tranquilo', items: ['luz-faro', 'colorear', 'puente-pipa'] },
  { id: 'reto', icon: '🌟', label: 'Quiero un reto', items: ['expedicion', 'faltante', 'ritmos'] },
  { id: 'juntos', icon: '🤝', label: 'Jugar juntos', items: ['jugar-juntos', 'escenas-pipa', 'puente-pipa'] },
];

const SKILLS = {
  'primeros-sonidos': ['Encontrar palabras que empiezan igual', 'En pala y paquete escuchas pa al empezar.'],
  rimas: ['Escuchar rimas', 'Gato y pato terminan con el mismo sonido: ato.'],
  silabas: ['Separar palabras en sílabas', 'Da una palmada para cada parte: ca-sa.'],
  compara: ['Comparar cantidades', 'Si un plato tiene una fresa y otro tiene tres, hay más en el de tres.'],
  faltante: ['Completar secuencias numéricas', 'Uno, dos y tres. Entre uno y tres va el dos.'],
  manzanas: ['Contar objetos uno a uno', 'Toca una manzana. Ahora hay una en la cesta.'],
  sumas: ['Juntar y quitar cantidades', 'Una manzana y otra manzana hacen dos.'],
  memoria: ['Recordar la posición de las imágenes', 'Levanta dos cartas y recuerda dónde estaban.'],
  serie: ['Reconocer patrones', 'Una luna, un sol, una luna. Después va un sol.'],
  eco: ['Recordar sonidos en orden', 'Si oyes primero la luna y después la flor, repite primero luna y luego flor.'],
  ritmos: ['Imitar y crear ritmos', 'Puedes tocar despacio o inventar un ritmo nuevo.'],
  encuentra: ['Ubicar lugares mediante sus pistas', 'Busca primero el continente y luego la chincheta.'],
  expedicion: ['Relacionar lugares con lo que hay en ellos', 'Un faro ayuda a orientarse cerca del mar.'],
  atlas: ['Explorar continentes y países', 'Toca un continente para acercarte.'],
  paisajes: ['Relacionar paisajes y seres vivos', 'El delfín vive en el mar.'],
  animales: ['Relacionar animales y continentes', 'El panda gigante vive en Asia.'],
  banderas: ['Reconocer banderas', 'Mira sus colores y sus formas.'],
  ubica: ['Relacionar un lugar y una pista', 'Las pirámides nos dan una pista de Egipto.'],
  planta: ['Observar qué necesita una planta', 'Mira primero la tierra. Si está húmeda, puedes esperar.'],
  cuidados: ['Observar y cuidar animales', 'Si el cuenco está vacío, puedes darle agua al perro.'],
  colores: ['Predecir mezclas de pintura', 'Rojo y amarillo hacen naranja.'],
  materiales: ['Distinguir materiales', 'Un sobre está hecho de papel.'],
  sentidos: ['Relacionar estímulos y sentidos', 'Oyes un tambor con los oídos.'],
  absorbe: ['Observar la absorción', 'Una esponja húmeda guarda agua dentro.'],
  flota: ['Predecir y observar la flotación', 'Prueba primero con el corcho y con la piedra.'],
  sombras: ['Observar la luz y las sombras', 'Mueve la luz y mira cómo cambia la sombra.'],
  intruso: ['Agrupar por categorías', 'La pera no pertenece al grupo de instrumentos.'],
  traza: ['Seguir un orden y unir puntos', 'Después del uno, toca el dos.'],
  libre: ['Expresarse mediante el dibujo', 'Elige un color y prueba a trazar una línea.'],
  colorear: ['Colorear y reconocer formas', 'El cubo rellena una zona cerrada de la lámina.'],
  'escenas-pipa': ['Componer un paisaje con piezas', 'Elige una pieza y toca donde quieres colocarla.'],
  orden: ['Ordenar épocas', 'Los dinosaurios fueron anteriores a los castillos.'],
  linea: ['Explorar épocas de la historia', 'Toca una tarjeta para descubrir algo de esa época.'],
  epoca: ['Reconocer épocas mediante pistas', 'Si hay un castillo, la pista puede hablar de la Edad Media.'],
  rutina: ['Ordenar acciones cotidianas', 'Primero nos ponemos los zapatos. Después salimos.'],
  inventos: ['Comparar inventos de épocas distintas', 'La vela llegó antes que la bombilla.'],
  'jugar-juntos': ['Escuchar y respetar turnos', 'Una persona da la pista y la otra elige.'],
};

export const lesson = (id) => SKILLS[id] ?? ['Escuchar y comprender un cuento', 'Escucha la historia y elige qué quieres que pase.'];
export const experienceType = (id) => STORIES.some((story) => story.id === id) ? 'cuento' : SPECIAL.includes(id) ? 'exploración' : 'práctica';
export const activityTitle = (id) => ACT_INFO[id]?.[0] ?? id;
export const nextPractice = (history, now = Date.now()) => {
  const cutoff = now - 2 * 86400000;
  const recent = new Set(history.filter(({ date }) => date >= cutoff).map(({ id }) => id));
  return history.find((event) => event.type === 'round' && experienceType(event.id) === 'práctica' && !recent.has(event.id))?.id;
};

const HOME_IDEAS = {
  planta: 'Tocad la tierra de una maceta y describid cómo se nota.',
  cuidados: 'Buscad juntos un sitio tranquilo para que descanse vuestra mascota.',
  'primeros-sonidos': 'Buscad dos cosas de casa que empiecen por ma.',
  rimas: 'Inventad juntos una rima para el nombre de un animal.',
  manzanas: 'Contad las piezas de fruta antes de guardarlas.',
  expedicion: 'Dibujad un camino corto desde casa hasta un sitio cercano.',
  flota: 'Observad durante el baño qué juguetes se quedan encima del agua.',
};
export const familyIdea = (id) => HOME_IDEAS[id] ?? 'Contadle a otra persona qué habéis descubierto durante el juego.';
