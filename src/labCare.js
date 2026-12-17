const PLANTS = [
  { icon: '🍓', name: 'Fresa', stages: [
    ['🟤', 'La tierra está seca por encima.', 'agua', 'Un poco de agua humedece la tierra.', '💧'],
    ['🌱', 'La maceta está en un rincón oscuro.', 'luz', 'Cerca de la ventana recibe más luz.', '☀️'],
    ['🌿', 'Hay dos brotes muy juntos en la misma maceta.', 'espacio', 'En macetas distintas pueden crecer sin estorbarse.', '🪴'],
  ] },
  { icon: '🌻', name: 'Girasol', stages: [
    ['🪴', 'Tenemos una maceta con tierra y una semilla.', 'semilla', 'La semilla ya está bajo una capa fina de tierra.', '🌱'],
    ['🌱', 'La tierra de la maceta está seca.', 'agua', 'Hemos regado un poquito. La tierra está húmeda.', '💧'],
    ['🌿', 'El tallo crece dentro de un armario.', 'luz', 'Lo ponemos en un lugar luminoso para que siga creciendo.', '☀️'],
  ] },
  { icon: '🌿', name: 'Albahaca', stages: [
    ['💧', 'La tierra está húmeda del último riego.', 'esperar', 'Hoy la dejamos así. Primero observamos y luego decidimos.', '🌿'],
    ['🌱', 'Han salido muchos brotes pegados unos a otros.', 'espacio', 'Al separarlos, cada brote tiene un hueco para crecer.', '🪴'],
    ['🪴', 'La maceta no recibe luz durante el día.', 'luz', 'La albahaca ya tiene un lugar con luz.', '☀️'],
  ] },
  { icon: '🍅', name: 'Tomatera', stages: [
    ['🌿', 'La tomatera ha crecido y su tallo se inclina.', 'apoyo', 'Un tutor sostiene el tallo mientras crece.', '🎋'],
    ['🟤', 'La tierra se ha quedado seca.', 'agua', 'Regamos cerca de la tierra para que llegue a las raíces.', '💧'],
    ['🟢', 'Los tomates todavía están verdes.', 'esperar', 'Los dejamos en la planta para que maduren.', '🍅'],
  ] },
  { icon: '🌼', name: 'Margarita', stages: [
    ['🌰', 'Queremos empezar a cultivar una margarita.', 'semilla', 'Ponemos la semilla en una maceta con tierra.', '🌱'],
    ['🌱', 'La tierra sigue húmeda y el brote está derecho.', 'esperar', 'Dejamos que el brote crezca a su ritmo.', '🌿'],
    ['🌿', 'Los brotes están tan juntos que apenas les queda hueco.', 'espacio', 'Ahora cada planta tiene sitio para crecer.', '🪴'],
  ] },
];

const ANIMALS = [
  { id: 'toby', icon: '🐶', name: 'Toby', stages: [
    ['🥣', 'El cuenco de agua del perro está vacío.', 'agua', 'Ahora tiene agua fresca para beber.', '💧'],
    ['🧺', 'Toby bosteza después de jugar.', 'descanso', 'Tiene un lugar tranquilo para descansar.', '💤'],
    ['🦮', 'Ha descansado y se acerca a la puerta con la correa.', 'paseo', 'Salimos a pasear con una persona adulta.', '🐾'],
  ] },
  { id: 'luna', icon: '🐱', name: 'Luna', stages: [
    ['🙀', 'La gata Luna se esconde cuando hay mucho ruido.', 'descanso', 'Le dejamos un rincón tranquilo y esperamos a que salga sola.', '🐾'],
    ['🥣', 'Su familia dice que es la hora de comer.', 'pienso', 'Le damos la comida para gatos que prepara su familia.', '🐱'],
    ['🪶', 'Luna se acerca tranquila y mira su juguete.', 'juego', 'Juega con su juguete mientras le dejamos espacio.', '🧶'],
  ] },
  { id: 'pajaro', icon: '🐦', name: 'Un pájaro del parque', stages: [
    ['🌳', 'Un pájaro silvestre ha aterrizado muy cerca.', 'observar', 'Nos quedamos quietos y miramos desde lejos.', '🔭'],
    ['🪺', 'El pájaro entra en un árbol donde hay un nido.', 'observar', 'Dejamos el nido tranquilo y seguimos mirando desde lejos.', '🐦'],
    ['🧴', 'Vemos un envoltorio junto al árbol.', 'recoger', 'Pedimos a un adulto que ayude a recogerlo.', '♻️'],
  ] },
  { id: 'nube', icon: '🐇', name: 'Nube', stages: [
    ['😴', 'Nube, el conejo, se ha tumbado en su rincón.', 'descanso', 'Lo dejamos tranquilo. Puede descansar en su escondite.', '🧺'],
    ['🌾', 'La persona que lo cuida está rellenando su henera.', 'heno', 'Le ayudamos a poner heno limpio.', '🐇'],
    ['🥣', 'Vemos que su cuenco de agua está vacío.', 'agua', 'Ahora vuelve a tener agua fresca.', '💧'],
  ] },
  { id: 'mariposa', icon: '🦋', name: 'Una mariposa', stages: [
    ['🌼', 'Una mariposa se posa sobre una flor.', 'observar', 'La miramos con calma y dejamos que vuele cuando quiera.', '🔭'],
    ['🌻', 'Queremos que haya más flores en el jardín.', 'flores', 'Plantamos flores con ayuda de una persona adulta.', '🌼'],
    ['🧴', 'Hay basura al lado de las flores.', 'recoger', 'Dejamos el jardín limpio con ayuda de una persona adulta.', '♻️'],
  ] },
];

const ACTIONS = {
  agua: ['💧', 'Dar agua'],
  luz: ['☀️', 'Buscar luz'],
  espacio: ['🪴', 'Dar espacio'],
  semilla: ['🌰', 'Sembrar'],
  apoyo: ['🎋', 'Poner un tutor'],
  esperar: ['🕰️', 'Observar y esperar'],
  descanso: ['🛏️', 'Dejar descansar'],
  paseo: ['🦮', 'Salir de paseo'],
  pienso: ['🥣', 'Dar su comida'],
  juego: ['🧶', 'Ofrecer un juguete'],
  observar: ['🔭', 'Mirar de lejos'],
  recoger: ['♻️', 'Recoger con un adulto'],
  heno: ['🌾', 'Poner heno'],
  flores: ['🌼', 'Plantar flores'],
};

const POOLS = {
  plant: ['agua', 'luz', 'espacio', 'semilla', 'apoyo', 'esperar'],
  animal: ['agua', 'descanso', 'paseo', 'pienso', 'juego', 'observar', 'recoger', 'heno', 'flores'],
};

export function careCase(kind, level, index, offset, preferred, visits = {}) {
  const cases = kind === 'plant' ? PLANTS : ANIMALS;
  const match = preferred && kind === 'animal' ? cases.findIndex((entry) => entry.id === preferred) : -1;
  const entry = cases[(index + (match < 0 ? offset : match)) % cases.length];
  const firstStep = (visits[entry.id] ?? 0) % entry.stages.length;
  const sequence = [...entry.stages.slice(firstStep), ...entry.stages.slice(0, firstStep)];
  const steps = sequence.slice(0, level + 1).map(([scene, clue, answer, feedback, result], i) => {
    const others = POOLS[kind].filter((action) => action !== answer);
    const start = (offset + index + i) % others.length;
    const distractors = Array.from({ length: level + 1 }, (_, n) => others[(start + n) % others.length]);
    const options = distractors.slice();
    options.splice((index + offset + i) % (level + 2), 0, answer);
    return { scene, clue, answer, feedback, result, options: options.map((id) => ({ id, icon: ACTIONS[id][0], label: ACTIONS[id][1] })) };
  });
  return { ...entry, steps };
}
