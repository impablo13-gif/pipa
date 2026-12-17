// Cuentos tradicionales (de dominio público), contados con palabras propias y frases cortas.
// page: { art: [emojis], bg, text, act? }
//   act tap:    { type:'tap', who:índice en art, n, ask, done, fx }   → tocar n veces para que ocurra algo
//   act choice: { type:'choice', ask, opts:[[emoji, nombre, escala?]], right, yes }  → elegir
export const STORIES = [
  { id: 'cerditos', title: 'Los tres cerditos', emoji: '🐷', color: '#ffd3dc', pages: [
    { art: ['🐷', '🐷', '🐷'], bg: 'meadow', text: 'Había una vez tres cerditos hermanos. Un día decidieron construir cada uno su casa.' },
    { art: ['🐷', '🌾'], bg: 'meadow', text: 'El primer cerdito hizo su casa de paja. Terminó muy rápido y se fue a jugar.' },
    { art: ['🐷', '🪵'], bg: 'meadow', text: 'El segundo cerdito hizo su casa de madera. También terminó pronto y se fue a cantar.' },
    { art: ['🐷', '🧱'], bg: 'meadow', text: 'El tercer cerdito trabajó mucho y construyó su casa con ladrillos. Le costó más, pero quedó muy fuerte.', act: { type: 'choice', ask: '¿Qué casa crees que es la más fuerte?', opts: [['🌾', 'la de paja'], ['🪵', 'la de madera'], ['🧱', 'la de ladrillos']], right: 2, yes: 'Sí, la casa de ladrillos es la más fuerte.' } },
    { art: ['🐺', '🌾', '🪵'], bg: 'dusk', text: 'Pero un día llegó el lobo.', act: { type: 'tap', who: 0, n: 3, ask: 'Toca al lobo tres veces para que sople.', done: 'El lobo sopló y sopló, y las casas de paja y de madera se cayeron.', fx: '💨' } },
    { art: ['🐷', '🐷', '🧱', '🐺'], bg: 'dusk', text: 'Los cerditos corrieron a la casa de ladrillos. El lobo sopló y sopló, pero la casa no se movió.' },
    { art: ['🐷', '🐷', '🐷', '🏠'], bg: 'meadow', text: 'El lobo se cansó y se marchó corriendo. Los tres cerditos vivieron muy felices en la casa de ladrillos.' },
  ] },
  { id: 'caperucita', title: 'Caperucita Roja', emoji: '👧', color: '#ffd9d9', pages: [
    { art: ['👧', '🏡'], bg: 'meadow', text: 'Había una vez una niña a la que llamaban Caperucita Roja, porque siempre llevaba una caperuza roja.', act: { type: 'choice', ask: '¿De qué color es la caperuza?', opts: [['🔴', 'roja'], ['🔵', 'azul'], ['🟢', 'verde']], right: 0, yes: 'Sí, es roja.' } },
    { art: ['👧', '🧺', '🍞'], bg: 'meadow', text: 'Su mamá le dio una cesta con pan y fruta para su abuelita, que vivía al otro lado del bosque.' },
    { art: ['👧', '🌲', '🌲', '🌳'], bg: 'forest', text: 'Caperucita entró en el bosque. Cantaba una canción y cogía flores por el camino.' },
    { art: ['👧', '🐺'], bg: 'forest', text: 'En el bosque se encontró con el lobo. Caperucita le contó adónde iba. El lobo tuvo una idea y se fue corriendo por un camino más corto.' },
    { art: ['🐺', '🏡'], bg: 'dusk', text: 'El lobo llegó primero a la casa de la abuelita y llamó a la puerta.', act: { type: 'tap', who: 1, n: 3, ask: 'Toca la casa tres veces: toc, toc, toc.', done: 'Toc, toc, toc. ¿Quién será?', fx: '🚪' } },
    { art: ['👧', '🐺', '🛏️'], bg: 'house', text: 'Cuando llegó Caperucita, vio que en la cama había alguien con unas orejas muy grandes, unos ojos muy grandes y una boca muy grande.', act: { type: 'choice', ask: '¿Quién estaba en la cama?', opts: [['👵', 'la abuelita'], ['🐺', 'el lobo']], right: 1, yes: 'Sí, era el lobo disfrazado.' } },
    { art: ['👧', '👵', '🧑', '🍞'], bg: 'house', text: 'Caperucita gritó y un leñador que pasaba asustó al lobo, que se fue corriendo y no volvió nunca más. La abuelita salió del armario, y los tres merendaron juntos.' },
  ] },
  { id: 'ricitos', title: 'Ricitos de Oro', emoji: '🐻', color: '#ffe9b8', pages: [
    { art: ['👧', '🌲', '🌳'], bg: 'forest', text: 'Había una vez una niña de pelo rubio y rizado. Todos la llamaban Ricitos de Oro.' },
    { art: ['🐻', '🐻', '🐻'], bg: 'house', text: 'En una casita del bosque vivían tres osos: el oso papá, la osa mamá y el osito pequeño.' },
    { art: ['🥣', '🥣', '🥣'], bg: 'house', text: 'Una mañana prepararon la papilla y salieron a pasear mientras se enfriaba.' },
    { art: ['👧', '🏡'], bg: 'forest', text: 'Ricitos de Oro vio la casita y entró. En la mesa había tres cuencos de papilla.', act: { type: 'choice', ask: '¿Cuál es el cuenco del osito pequeño?', opts: [['🥣', 'el grande', 2], ['🥣', 'el mediano', 1.4], ['🥣', 'el pequeño', 0.8]], right: 2, yes: 'Sí, el cuenco pequeño era del osito. Ricitos se lo comió todo.' } },
    { art: ['👧', '🪑'], bg: 'house', text: 'Después vio tres sillas. Se sentó en la silla del osito.', act: { type: 'tap', who: 1, n: 1, ask: 'Toca la silla para sentarte.', done: '¡Crac! La silla se rompió.', fx: '💥' } },
    { art: ['👧', '🛏️'], bg: 'house', text: 'Cansada, subió al dormitorio. Probó la cama grande y la mediana, y en la cama pequeña se quedó dormida.' },
    { art: ['🐻', '🐻', '🐻', '👧'], bg: 'house', text: 'Los osos volvieron y encontraron a Ricitos dormida. Ella se despertó, se asustó y salió corriendo hasta su casa. Desde entonces, pide permiso antes de entrar en una casa.' },
  ] },
  { id: 'patito', title: 'El patito feo', emoji: '🦢', color: '#d8f0ff', pages: [
    { art: ['🦆', '🥚', '🥚'], bg: 'water', text: 'En una granja, una mamá pata empollaba sus huevos. Uno a uno, los patitos fueron saliendo del cascarón.' },
    { art: ['🥚'], bg: 'water', text: 'Por último, se movió un huevo muy grande.', act: { type: 'tap', who: 0, n: 3, ask: 'Toca el huevo tres veces para ayudar a romper el cascarón.', done: 'Crac. Salió un patito grande, gris y distinto a los demás.', fx: '✨' } },
    { art: ['🐥', '🦆', '🐔'], bg: 'water', text: 'Los demás animales se reían de él y le decían feo. El patito se sintió muy triste y se marchó.' },
    { art: ['🐥', '❄️', '🌨️'], bg: 'snow', text: 'Pasó el invierno solo y con frío, pero siguió adelante.' },
    { art: ['🌷', '🦢', '🦢'], bg: 'water', text: 'Cuando llegó la primavera, vio en el lago unos cisnes blancos y hermosos. Se acercó con miedo y miró su reflejo en el agua.', act: { type: 'choice', ask: '¿Qué ves en el agua?', opts: [['🐥', 'un patito feo'], ['🦢', 'un cisne hermoso']], right: 1, yes: 'Sí. Nunca fue un patito feo: era un cisne.' } },
    { art: ['🦢', '🦢', '🦢'], bg: 'water', text: 'Los cisnes lo recibieron con alegría. Por fin había encontrado a su familia, y nunca más se sintió solo.' },
  ] },
  { id: 'liebre', title: 'La liebre y la tortuga', emoji: '🐢', color: '#d9f5d0', pages: [
    { art: ['🐇', '🐢'], bg: 'meadow', text: 'Una liebre muy veloz se reía de una tortuga muy lenta. Un día, la tortuga le dijo: hagamos una carrera.' },
    { art: ['🐇', '🐢', '🏁'], bg: 'meadow', text: 'La liebre aceptó entre risas, y todos los animales fueron a mirar.', act: { type: 'choice', ask: '¿Quién corre más rápido normalmente?', opts: [['🐇', 'la liebre'], ['🐢', 'la tortuga']], right: 0, yes: 'Sí, la liebre es muy rápida.' } },
    { art: ['🏁'], bg: 'meadow', text: 'Preparados, listos, ya.', act: { type: 'tap', who: 0, n: 1, ask: 'Toca la bandera para dar la salida.', done: 'La liebre salió como un rayo.', fx: '💨' } },
    { art: ['🐇', '💤', '🌳'], bg: 'meadow', text: 'La liebre iba tan por delante que se echó a dormir debajo de un árbol.' },
    { art: ['🐢', '🏁'], bg: 'meadow', text: 'La tortuga no se paró. Paso a paso, despacito, fue y fue.', act: { type: 'tap', who: 0, n: 4, ask: 'Toca a la tortuga cuatro veces para que dé cuatro pasitos.', done: 'Uno, dos, tres, cuatro pasitos.', fx: '👣' } },
    { art: ['🐢', '🏆', '🐇'], bg: 'meadow', text: 'Cuando la liebre despertó, la tortuga ya estaba llegando a la meta. La tortuga ganó la carrera. Con paciencia y sin parar, se llega muy lejos.' },
  ] },
  { id: 'cigarra', title: 'La cigarra y la hormiga', emoji: '🐜', color: '#fff0b8', pages: [
    { art: ['🌞', '🦗', '🐜'], bg: 'meadow', text: 'En verano, la cigarra cantaba y bailaba todo el día. La hormiga trabajaba sin parar, llevando comida a su casa.' },
    { art: ['🐜', '🌾'], bg: 'meadow', text: 'La hormiga recogía granos de trigo para el invierno.', act: { type: 'tap', who: 1, n: 5, ask: 'Ayuda a la hormiga: toca el trigo cinco veces.', done: 'Cinco granos. Qué hormiga tan trabajadora.', fx: '🌾' } },
    { art: ['🦗', '🎶'], bg: 'meadow', text: 'La cigarra se reía: para qué trabajar, si hace tanto sol. Vamos a cantar.' },
    { art: ['❄️', '🦗', '🌨️'], bg: 'snow', text: 'Pero llegó el invierno. Hacía mucho frío, y la cigarra no tenía comida ni casa.' },
    { art: ['🦗', '🐜', '🚪'], bg: 'snow', text: 'La cigarra llamó a la puerta de la hormiga.', act: { type: 'choice', ask: '¿Qué crees que hizo la hormiga?', opts: [['🤝', 'la ayudó'], ['🚪', 'cerró la puerta']], right: 0, yes: 'Sí, la hormiga era buena y la ayudó.' } },
    { art: ['🦗', '🐜', '🍲'], bg: 'house', text: 'La hormiga compartió su comida con la cigarra. La cigarra prometió trabajar más el próximo verano, y cantó una canción preciosa para darle las gracias.' },
  ] },

  { id: 'semilla-pipa', title: 'Pipa y la semilla dormida', emoji: '🌱', color: '#d8efcf', pages: [
    { art: ['🦉', '🌰'], bg: 'meadow', text: 'Una mañana, Pipa encontró una semilla junto al camino. La guardó con cuidado entre sus alas.' },
    { art: ['🦉', '🪴', '🌰'], bg: 'meadow', text: 'Pipa preparó una maceta con tierra blandita. Allí podría dormir la semilla.', act: { type: 'tap', who: 2, n: 1, ask: 'Toca la semilla para plantarla.', done: 'Así. Ya está calentita bajo la tierra.', fx: '🌱' } },
    { art: ['🪴', '💧', '🧸'], bg: 'meadow', text: 'Pasaron dos días. La tierra se puso sequita. Pipa miró a su alrededor.', act: { type: 'choice', ask: '¿Con qué podemos regar la tierra?', opts: [['💧', 'agua'], ['🧸', 'peluche']], right: 0, yes: 'Con un poquito de agua. Muy bien.' } },
    { art: ['🌱', '☀️', '🦉'], bg: 'meadow', text: 'Un día asomó un tallo diminuto. Era tan pequeño que Pipa se agachó para saludarlo.' },
    { art: ['🌻', '🐝', '🦉'], bg: 'meadow', text: 'Cuando llegó el verano, la planta abrió una flor enorme. Pipa sonrió al ver que una semilla tan pequeña podía alegrar todo el jardín.' },
  ] },
  { id: 'luz-faro', title: 'La luz del faro', emoji: '⛵', color: '#d4edff', pages: [
    { art: ['⛵', '🌊', '🌆'], bg: 'water', text: 'Lola iba en su pequeño barco. El cielo se hacía oscuro y la orilla quedaba lejos.' },
    { art: ['⛵', '☁️', '🪨'], bg: 'dusk', text: 'Se levantó la niebla. Lola bajó la vela y esperó para encontrar un camino seguro.' },
    { art: ['🏠', '🔦', '⛵'], bg: 'dusk', text: 'Desde el faro, el abuelo vio una sombra entre las olas y encendió su lámpara.', act: { type: 'tap', who: 1, n: 2, ask: 'Toca la luz dos veces para enviar una señal.', done: 'Un destello y otro. Lola ya puede ver la señal.', fx: '✨' } },
    { art: ['⛵', '💡', '🌙'], bg: 'water', text: 'La luz del faro le mostró dónde estaba la costa. Lola se acercó despacio, lejos de las rocas.' },
    { art: ['🫂', '🏠', '⭐'], bg: 'house', text: 'Al llegar al puerto, Lola abrazó al abuelo. Desde aquella noche, cada vez que veía el faro, recordaba que una luz pequeña también puede guiar.' },
  ] },
  { id: 'orquesta-bosque', title: 'La orquesta del bosque', emoji: '🥁', color: '#f5e1c2', pages: [
    { art: ['🦉', '🐸', '🦊'], bg: 'forest', text: 'Los animales querían dar un concierto. La rana iba deprisa, el zorro tocaba muy fuerte y nadie oía al erizo.' },
    { art: ['🦔', '🥁', '🦉'], bg: 'forest', text: 'Pipa levantó un ala y el bosque quedó en silencio. El erizo probó su tambor, suave y despacito.', act: { type: 'tap', who: 1, n: 3, ask: 'Toca el tambor tres veces para marcar el ritmo.', done: 'Uno, dos y tres. Ahora sí podemos tocar juntos.', fx: '🎵' } },
    { art: ['🐸', '🦊', '🦔'], bg: 'forest', text: 'La rana esperó al erizo y el zorro bajó el volumen. Cada animal tuvo su turno para tocar.' },
    { art: ['🎵', '👂', '🕺'], bg: 'meadow', text: 'Pipa preguntó qué había ayudado a la orquesta.', act: { type: 'choice', ask: '¿Qué hicieron para tocar juntos?', opts: [['👂', 'escucharse'], ['📢', 'hacer más ruido']], right: 0, yes: 'Eso es. Se escucharon unos a otros.' } },
    { art: ['🦉', '🌙', '🎶'], bg: 'dusk', text: 'El concierto acabó cuando salió la luna. El bosque siguió escuchando, y esta vez se oía hasta el viento entre las hojas.' },
  ] },
  { id: 'puente-pipa', title: 'Pipa y el puente de papel', emoji: '🌉', color: '#e4daf6', pages: [
    { art: ['🦉', '📄', '🐭'], bg: 'house', text: 'Pipa extendió una hoja entre dos libros. Quería hacer un puente para que su ratón de juguete cruzara la mesa.' },
    { art: ['📄', '🐭', '🦉'], bg: 'house', text: 'En cuanto puso el ratón encima, el papel se dobló. El ratón aterrizó en la mesa y Pipa se quedó con las alas caídas.' },
    { art: ['🦉', '🫂', '💡'], bg: 'house', text: 'Pipa tenía ganas de arrugar el papel. Su amiga Lúa se sentó a su lado y le preguntó si quería probar algo juntas.', act: { type: 'choice', ask: '¿Qué puede hacer Pipa ahora?', opts: [['🫂', 'pedir ayuda'], ['💨', 'soplar muy fuerte']], right: 0, yes: 'Sí. Pipa puede pedir ayuda y volver a probar.' } },
    { art: ['📄', '📚', '🦉'], bg: 'house', text: 'Lúa dobló el papel como un acordeón. Pipa volvió a ponerlo sobre los dos libros y se acercó al ratón.', act: { type: 'tap', who: 0, n: 3, ask: 'Toca el papel tres veces para ayudar a doblarlo.', done: 'Un pliegue, otro y otro. El puente está preparado.', fx: '✨' } },
    { art: ['🐭', '🌉', '🦉'], bg: 'house', text: 'Esta vez el ratón cruzó sin caerse. Pipa dejó el primer papel al lado del puente. Quería recordar la idea que se le había ocurrido al probar de nuevo.' },
  ] },

  { id: 'charco-pipa', title: 'El charco del bosque', emoji: '☔', color: '#cfebff', pages: [
    { art: ['🦉', '☔', '🌳'], bg: 'forest', text: 'Después de la lluvia, Pipa encontró un charco junto al camino. Su amiga Lúa la esperaba al otro lado.' },
    { art: ['🌧️', '🪨', '🌉'], bg: 'water', text: 'Había piedras cerca y un puente un poco más lejos. Pipa miró los dos caminos.', act: { type: 'branch', ask: '¿Por dónde irá Pipa?', opts: [['🪨', 'Por las piedras'], ['🌉', 'Por el puente']], paths: ['Pipa cruzó piedra a piedra. En una pequeña vio su propio reflejo.', 'Pipa abrió su paraguas y cruzó el puente. Desde arriba oyó correr el agua.'] } },
    { art: ['🦉', '🐭', '🌈'], bg: 'meadow', text: 'Lúa vio llegar a Pipa. Se sentaron en un tronco y buscaron colores en el arcoíris.' },
  ] },
  { id: 'mochila-lua', title: 'La mochila de Lúa', emoji: '🎒', color: '#ffe6d7', pages: [
    { art: ['🐭', '🎒', '🏫'], bg: 'house', text: 'Lúa iba al cole y quería llevar su dibujo. Miró dentro de la mochila y la encontró vacía.' },
    { art: ['🐭', '🖼️', '🦉'], bg: 'house', text: 'Lúa se preocupó. Pipa se agachó a su lado y juntas recordaron dónde había dibujado.', act: { type: 'tap', who: 1, n: 1, ask: 'Toca el dibujo para guardarlo en la mochila.', done: 'Ahí está. Lúa lo guardó con cuidado.', fx: '🎒' } },
    { art: ['🐭', '🏫', '🖼️'], bg: 'meadow', text: 'En el cole, Lúa enseñó su dibujo. Más tarde, hizo otro para regalarle a Pipa.' },
  ] },
  { id: 'turno-pipa', title: 'El turno de Pipa', emoji: '🛝', color: '#fff0bd', pages: [
    { art: ['🦉', '🐭', '🛝'], bg: 'meadow', text: 'Pipa y Lúa querían bajar por el tobogán a la vez. A Pipa le costaba esperar.' },
    { art: ['🦉', '🌼', '🛝'], bg: 'meadow', text: 'Mientras Lúa bajaba, Pipa miró alrededor y vio una flor pequeña entre la hierba.' },
    { art: ['🦉', '🐭', '🌼'], bg: 'meadow', text: 'Cuando llegó su turno, Pipa bajó contenta. Después llamó a Lúa para enseñarle dónde estaba la flor.' },
  ] },

  { id: 'carta-lua', title: 'Una carta para Lúa', emoji: '💌', color: '#f5ddee', pages: [
    { art: ['🦉', '🏡', '🌧️'], bg: 'house', text: 'Lúa se había ido a pasar el fin de semana con su abuela. La casa estaba tranquila y Pipa la echaba de menos.' },
    { art: ['🦉', '✏️', '💌'], bg: 'house', text: 'Pipa dibujó las dos sillas de la cocina y dejó la carta junto a la ventana. Podía contarle a Lúa cómo se sentía cuando volviera.' },
    { art: ['🦉', '🐭', '💌'], bg: 'meadow', text: 'Al volver, Lúa leyó la carta y se sentó junto a Pipa. Luego las dos salieron a buscar un sitio para dibujar.' },
  ] },
  { id: 'caja-colores', title: 'Una caja de colores', emoji: '🖍️', color: '#fff1cb', pages: [
    { art: ['🦉', '🐭', '🖍️'], bg: 'house', text: 'Pipa y Lúa querían el mismo lápiz verde. Pipa quería pintar un bosque y Lúa quería pintar una rana.' },
    { art: ['🦉', '🖍️', '🐸'], bg: 'house', text: 'Se contaron qué querían dibujar. Después hicieron un plan juntas. Mientras una usaba el verde, la otra podía preparar el papel.' },
    { art: ['🌳', '🐸', '🖼️'], bg: 'meadow', text: 'Cuando acabaron, unieron las dos hojas. La rana de Lúa vivía ahora en el bosque de Pipa.' },
  ] },
];

export const pageSay = (p) => (p.act ? `${p.text} ${p.act.ask}` : p.text);
