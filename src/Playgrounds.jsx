import { useEffect, useRef, useState } from 'react';
import { HomeBtn, Choice, Prompt, go } from './ui.jsx';
import { addPictureBook, listDrawings, saveDrawing, useStore, saveDraft } from './store.js';
import { WorldMap } from './Atlas.jsx';
import { vbFor } from './world.js';
import { speak, sfx } from './audio.js';

const ITEMS = {
  bosque: ['🌳', '🦊', '🌼', '🦉', '🍄', '🐿️'],
  granja: ['🏡', '🐓', '🐑', '🌻', '🚜', '🐄'],
  ciudad: ['🏠', '🏫', '🚌', '🚲', '🌳', '🚦'],
};

const COLORS = ['#e4f6db', '#fff0bd', '#f4d9ed', '#d2ecff'];
const COLOR_NAMES = ['Verde', 'Amarillo', 'Rosa', 'Azul'];

export function SceneBuilder() {
  const { drafts, profileId } = useStore();
  const saved = drafts['escenas-pipa']?.scene;
  const [theme, setTheme] = useState(saved?.theme ?? 'bosque');
  const [pieces, setPieces] = useState(saved?.pieces ?? []);
  const [pick, setPick] = useState('🦉');
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const selectedPiece = pieces.find((piece) => piece.cell === selected);
  const update = (next, type = theme) => {
    setPieces(next);
    saveDraft('escenas-pipa', null, type, profileId, { theme: type, pieces: next });
  };
  const cellClick = (cell) => {
    const existing = pieces.find((piece) => piece.cell === cell);
    if (existing) { setSelected(cell); return; }
    if (selectedPiece) {
      update(pieces.map((piece) => piece === selectedPiece ? { ...piece, cell } : piece));
    } else {
      update([...pieces, { cell, icon: pick, turn: 0, size: 1, color: null }]);
    }
    setSelected(cell);
    sfx.pop();
  };
  const edit = (changes) => update(pieces.map((piece) => piece.cell === selected ? { ...piece, ...changes } : piece));
  const save = async () => {
    setSaving(true);
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 720;
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff9e9';
    context.fillRect(0, 0, 960, 720);
    for (const piece of pieces) {
      const x = (piece.cell % 4) * 240;
      const y = Math.floor(piece.cell / 4) * 240;
      if (piece.color) {
        context.fillStyle = piece.color;
        context.fillRect(x, y, 240, 240);
      }
      context.save();
      context.translate(x + 120, y + 120);
      context.rotate(piece.turn * Math.PI / 180);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.font = 100 * piece.size + 'px "Segoe UI Emoji", sans-serif';
      context.fillText(piece.icon, 0, 0);
      context.restore();
    }
    try { await saveDrawing(canvas.toDataURL()); setNotice('Escena guardada en Mis dibujos.'); }
    catch { setNotice('No se pudo guardar la escena.'); }
    finally { setSaving(false); }
  };
  return <main className="page">
    <header className="bar"><HomeBtn to="/w/atelier" /><h1>Construye una escena</h1></header>
    <div className="stage">
      <Prompt say="Escoge una pieza y toca dónde quieres ponerla. Toca una pieza para moverla o cambiarla." show="Elige una pieza y ponla en una casilla" />
      <div className="row">{Object.keys(ITEMS).map((id) => <button key={id} className="chip" aria-pressed={theme === id}
        onClick={() => { setTheme(id); setPick(ITEMS[id][0]); setSelected(null); update(pieces, id); }}>{id}</button>)}</div>
      <div className="row">{ITEMS[theme].map((icon) => <button key={icon} className="chip piece-option" aria-pressed={pick === icon && selected === null}
        onClick={() => { setPick(icon); setSelected(null); }}>{icon}</button>)}</div>
      <div className="scene-grid" role="group" aria-label="Escena de 12 casillas">
        {Array.from({ length: 12 }, (_, cell) => {
          const piece = pieces.find((item) => item.cell === cell);
          return <button key={cell} aria-label={'Casilla ' + (cell + 1) + (piece ? ' ' + piece.icon : ' vacía')} aria-pressed={selected === cell} onClick={() => cellClick(cell)}
            style={{ backgroundColor: piece?.color }}>
            {piece && <span style={{ transform: 'rotate(' + piece.turn + 'deg) scale(' + piece.size + ')' }}>{piece.icon}</span>}
          </button>;
        })}
      </div>
      {selectedPiece && <div className="row" aria-label="Cambiar la pieza">
        <button className="chip" onClick={() => edit({ turn: (selectedPiece.turn + 45) % 360 })}>Girar</button>
        <button className="chip" onClick={() => edit({ size: selectedPiece.size === 1 ? 1.4 : 1 })}>Cambiar tamaño</button>
        {COLORS.map((color, i) => <button key={color} className="chip" style={{ backgroundColor: color }} onClick={() => edit({ color })}>{COLOR_NAMES[i]}</button>)}
        <button className="chip" onClick={() => { update(pieces.filter((piece) => piece.cell !== selected)); setSelected(null); }}>Quitar</button>
      </div>}
      <button className="btn" disabled={!pieces.length || saving} onClick={save}>Guardar escena</button>
      <p role="status">{notice}</p>
    </div>
  </main>;
}

export function PictureBooks() {
  const { pictureBooks } = useStore();
  const [drawings, setDrawings] = useState([]);
  const [selection, setSelection] = useState([]);
  const [title, setTitle] = useState('');
  const [selectedBook, setBook] = useState(null);
  const [page, setPage] = useState(0);
  useEffect(() => {
    let open = true;
    listDrawings().then((items) => { if (open) setDrawings(items); }).catch(() => {});
    return () => { open = false; };
  }, []);
  return <main className="page">
    <header className="bar"><HomeBtn to="/gallery" /><h1>Mis libros de dibujos</h1></header>
    <div className="stage">
      {selectedBook ? <>
        <h2>{selectedBook.title}</h2><img className="book-page" src={selectedBook.pages[page]} alt={page === 0 ? 'Portada' : 'Página ' + (page + 1)} />
        <div className="row"><button className="chip" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
          <button className="chip" disabled={page + 1 === selectedBook.pages.length} onClick={() => setPage(page + 1)}>Siguiente</button>
          <button className="chip" onClick={() => setBook(null)}>Cerrar libro</button></div>
      </> : <>
        {pictureBooks.map((book) => <button className="chip" key={book.id} onClick={() => { setPage(0); setBook(book); }}>{book.title}</button>)}
        <p>Selecciona hasta tres dibujos. El primero será la portada.</p>
        <div className="book-picker">{drawings.map((item, index) => <button key={item.id} aria-pressed={selection.includes(item)} onClick={() => {
          setSelection(selection.includes(item) ? selection.filter((drawing) => drawing !== item) : selection.length < 3 ? [...selection, item] : selection);
        }} aria-label={'Dibujo ' + (index + 1)}><img src={item.data} alt="" />{selection.includes(item) && <span>{selection.indexOf(item) + 1}</span>}</button>)}</div>
        <label>Título del libro <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={40} /></label>
        <button className="btn" disabled={!title.trim() || !selection.length} onClick={() => {
          addPictureBook(title, selection.map(({ data }) => data)); setTitle(''); setSelection([]);
        }}>Guardar libro</button>
      </>}
    </div>
  </main>;
}

const PLACES = [
  { icon: '🌊', label: 'A Coruña', clue: 'En A Coruña, el faro de la Torre de Hércules mira al mar.', answer: 'faro', place: 'Galicia' },
  { icon: '🐚', label: 'Vigo', clue: 'En la ría de Vigo, el mar entra entre dos orillas.', answer: 'ría', place: 'Galicia' },
  { icon: '🥾', label: 'Santiago de Compostela', clue: 'Muchos peregrinos llegan a Santiago siguiendo el Camino.', answer: 'camino', place: 'Galicia' },
  { icon: '🧱', label: 'Segovia', clue: 'En Segovia hay un acueducto romano de piedra.', answer: 'acueducto', place: 'España' },
  { icon: '🗼', label: 'París', clue: 'La Torre Eiffel está en París.', answer: 'torre', place: 'Francia' },
  { icon: '🐼', label: 'China', clue: 'El panda gigante vive en bosques de China.', answer: 'panda', place: 'Asia' },
];

export function Expedition({ level, roundIndex = 0, onSolved }) {
  const [step, setStep] = useState(0);
  const clean = useRef(true);
  const limit = level + 1;
  const currentPlace = (roundIndex + step) % (level === 0 ? 3 : PLACES.length);
  const place = PLACES[currentPlace];
  const coordinates = [[-8.4, 43.37], [-8.72, 42.24], [-8.54, 42.88], [-4.12, 40.95], [2.35, 48.86], [104.2, 34]];
  const continent = place.place === 'Asia' ? 'asia' : 'europa';
  const pin = { id: place.label, name: place.label, things: [[place.icon]], ll: coordinates[currentPlace], cont: continent };
  const other = PLACES.filter((item) => item !== place).slice(0, level + 1);
  const options = step % 2 ? [...other, place] : [place, ...other];
  return <Choice key={step} say={place.clue + ' ¿Qué encontraremos allí?'} show="¿Qué encontraremos allí?"
    subject={<div className="trip-card"><div className="mapbox small trip-map">
      <WorldMap view={vbFor(continent)} places={[pin]} sel={pin.id} still />
    </div><span>{place.icon}</span><b>{place.label} · {place.place}</b><small>Parada {step + 1} de {limit}</small></div>}
    options={options.map((item) => ({ id: item.answer, label: item.answer, view: <><span className="oemoji">{item.icon}</span>{item.answer}</>, correct: item === place }))}
    onSolved={(result) => {
      clean.current &&= result.clean;
      if (step + 1 === limit) onSolved({ ...result, clean: clean.current, praise: 'Has usado las pistas para encontrar cada lugar.' });
      else setStep(step + 1);
    }} />;
}

const FLOATING = [
  { icon: '🪵', label: 'un trozo de corcho', floats: true },
  { icon: '🪨', label: 'una piedra', floats: false },
  { icon: '🧊', label: 'un cubito de hielo', floats: true },
  { icon: '🪙', label: 'una moneda', floats: false },
];

export function FloatLab({ level, roundIndex = 0, onSolved }) {
  const [experiment, setExperiment] = useState(0);
  const [outcome, setOutcome] = useState(null);
  const [observed, setObserved] = useState(null);
  const correct = useRef(true);
  const limit = level + 1;
  const item = FLOATING[(roundIndex + experiment) % FLOATING.length];
  const test = (prediction) => {
    if (prediction !== item.floats) correct.current = false;
    setOutcome(item.floats ? 'Flota en la superficie.' : 'Se hunde hasta el fondo.');
    speak(outcomeFor(item.floats));
  };
  return <div className="stage">
    <Prompt say={'Vamos a probar con ' + item.label + '. ¿Flotará o se hundirá?'} show={'¿Qué pasará con ' + item.label + '?'} />
    <div className={'water-tank ' + (outcome ? item.floats ? 'float-top' : 'float-bottom' : '')} aria-label="Recipiente con agua"><span>{item.icon}</span></div>
    {!outcome && <div className="row">
      <button className="chip" onClick={() => { setObserved('El corcho queda en la superficie.'); speak('El corcho flota. Se queda encima.'); }}>Probar con corcho</button>
      <button className="chip" onClick={() => { setObserved('La piedra llega al fondo.'); speak('La piedra se hunde. Llega al fondo.'); }}>Probar con piedra</button>
    </div>}
    {observed && !outcome && <p role="status">{observed}</p>}
    {!outcome ? <div className="row"><button className="chip" onClick={() => test(true)}>Flota</button><button className="chip" onClick={() => test(false)}>Se hunde</button></div>
      : <><p role="status">{outcome}</p><button className="btn" onClick={() => {
        if (experiment + 1 >= limit) onSolved({ clean: correct.current, mistakes: Number(!correct.current), hints: 0, praise: 'Has observado qué se queda arriba y qué cae al fondo.' });
        else { setExperiment(experiment + 1); setOutcome(null); }
      }}>{experiment + 1 >= limit ? 'Terminar' : 'Probar otro objeto'}</button></>}
  </div>;
}

const outcomeFor = (floats) => floats ? 'Mira. Se queda encima del agua. Eso es flotar.' : 'Mira. Baja hasta el fondo. Eso es hundirse.';

export function WaterMaterials({ level, roundIndex = 0, onSolved }) {
  const cases = [
    { icon: '🧽', label: 'esponja', absorbs: true },
    { icon: '🥄', label: 'cuchara de metal', absorbs: false },
    { icon: '🧻', label: 'papel de cocina', absorbs: true },
    { icon: '🪟', label: 'cristal', absorbs: false },
  ];
  const [step, setStep] = useState(0);
  const [result, setResult] = useState(null);
  const score = useRef(true);
  const item = cases[(roundIndex + step) % cases.length];
  const text = item.absorbs ? 'El agua entra y el material se queda húmedo.' : 'La gota sigue en la superficie. El material no la absorbe.';
  const predict = (value) => {
    score.current &&= item.absorbs === value;
    setResult(text);
    speak(text);
  };
  return <div className="stage">
    <Prompt say={'Vamos a poner agua sobre ' + item.label + '. ¿Absorberá la gota?'} show={'Agua sobre ' + item.label} />
    <div className="care-subject">{item.icon} {result && (item.absorbs ? '💦' : '💧')}</div>
    {result ? <><p role="status">{result}</p><button className="btn" onClick={() => {
      if (step === level) onSolved({ clean: score.current, mistakes: Number(!score.current), hints: 0, praise: 'Has observado qué materiales absorben el agua.' });
      else { setStep(step + 1); setResult(null); }
    }}>Continuar</button></> : <div className="row"><button className="chip" onClick={() => predict(true)}>Absorbe</button><button className="chip" onClick={() => predict(false)}>La gota se queda encima</button></div>}
  </div>;
}

export function ShadowLab({ level, onSolved }) {
  const [angle, setAngle] = useState(50);
  const [moves, setMoves] = useState(0);
  const target = level === 0 || level === 2 && moves === 0 ? 'larga' : 'corta';
  return <div className="stage">
    <Prompt say={'Mueve el sol. ¿Puedes hacer la sombra ' + (target === 'larga' ? 'más larga' : 'más corta') + '?'} show={'Haz una sombra ' + target} />
    <div className="shadow-demo" aria-hidden="true"><span style={{ bottom: 30 + angle, left: 80 - angle / 2 }}>☀️</span><strong>🌳</strong><i style={{ width: 100 - angle + '%' }} /></div>
    <label>Altura del sol <input type="range" min="5" max="90" value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></label>
    <button className="btn" onClick={() => {
      if (target === 'larga' ? angle > 30 : angle < 65) { speak('Sigue moviendo el sol y mira cómo cambia la sombra.'); return; }
      if (level !== 2 || moves > 0) onSolved({ clean: true, mistakes: 0, hints: 0, praise: 'Has visto cómo cambia la sombra al mover el sol.' });
      else { setMoves(1); setAngle(50); }
    }}>Ya está</button>
  </div>;
}

const BEATS = [{ icon: '🥁', name: 'Tambor', pitch: 262 }, { icon: '🔔', name: 'Campana', pitch: 523 }, { icon: '👏', name: 'Palmas', pitch: 392 }];
export function RhythmPlay({ level, onSolved }) {
  const [notes, setNotes] = useState([]);
  const [lit, setLit] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [copy, setCopy] = useState(false);
  const [patternHint, setPatternHint] = useState(false);
  const example = [0, 1, 0, 2, 1].slice(0, level + 2);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const play = (items) => {
    setPlaying(true);
    timers.current = items.map((index, i) => setTimeout(() => { sfx.note(BEATS[index].pitch); setLit(index); }, 450 * i));
    timers.current.push(setTimeout(() => { setLit(null); setPlaying(false); }, items.length * 450));
  };
  return <div className="stage">
    <Prompt say="Escucha un ritmo o crea el tuyo. Toca los instrumentos para recordar el orden." show="Crea un ritmo" />
    <div className="opts">{BEATS.map((beat, i) => <button key={beat.name} className={'opt' + (i === lit ? ' yes' : '')} disabled={playing}
      onClick={() => { sfx.note(beat.pitch); setNotes([...notes, i].slice(-8)); }}><span className="oemoji">{beat.icon}</span>{beat.name}</button>)}</div>
    <p>{notes.map((index) => BEATS[index].icon).join(' → ')}</p>
    <div className="row">
      <button className="chip" disabled={playing} onClick={() => { setCopy(true); setNotes([]); setPatternHint(false); play(example); }}>Escuchar y copiar</button>
      <button className="chip" disabled={playing || !notes.length} onClick={() => play(notes)}>Oír mi ritmo</button>
      <button className="chip" disabled={playing} onClick={() => { setCopy(false); setPatternHint(false); setNotes([]); }}>Inventar un ritmo</button>
      <button className="chip" disabled={playing || !notes.length} onClick={() => setNotes([])}>Empezar de nuevo</button>
      <button className="btn" disabled={playing || notes.length < level + 2} onClick={() => {
        if (copy && example.join() !== notes.join()) {
          setPatternHint(true);
          speak('Escucha de nuevo y prueba a tocarlo en el mismo orden.');
          setNotes([]);
          return;
        }
        onSolved({ clean: !patternHint, mistakes: Number(patternHint), hints: 0, praise: copy ? 'Has repetido el ritmo en orden.' : 'Has creado tu propio ritmo.' });
      }}>{copy ? 'Comprobar el ritmo' : 'Terminar'}</button>
    </div>
  </div>;
}

const PARTNERS = [
  ['🐇', 'conejo', 'Tiene orejas largas y salta.'], ['🐢', 'tortuga', 'Lleva su caparazón en la espalda.'],
  ['🐘', 'elefante', 'Tiene una trompa muy larga.'], ['🦉', 'búho', 'Suele estar despierto por la noche.'],
];
export function Together({ level, roundIndex = 0, onSolved }) {
  const [ready, setReady] = useState(false);
  const target = roundIndex % PARTNERS.length;
  const ordered = PARTNERS.map((_, i) => PARTNERS[(i + 1 + target) % PARTNERS.length]);
  return !ready ? <div className="stage">
    <h2>{roundIndex % 2 === 0 ? 'El adulto da la pista' : 'Carmen da la pista'}</h2>
    <p>Mirad la pista solo quien tiene el turno de contar.</p><details><summary>Ver la pista</summary><p>{PARTNERS[target][2]}</p></details>
    <button className="btn" onClick={() => setReady(true)}>Pasar el turno</button>
  </div> : <Choice say="Escucha a tu pareja y toca el animal." show="Escucha la pista"
    options={ordered.map(([icon, name]) => ({ id: name, label: name, view: <span className="oemoji">{icon}</span>, correct: name === PARTNERS[target][1] }))
      .filter((_, index) => index < level + 1 || index === PARTNERS.length - 1)}
    onSolved={onSolved} />;
}
