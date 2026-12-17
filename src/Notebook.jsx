import { useEffect, useState } from 'react';
import { addJournalEntry, listDrawings, removeJournalEntry, useStore } from './store.js';
import { DISCOVERY_NOTES, DRAWING_NOTES, discoveryOptions, journalIdea, journalTitle } from './journal.js';
import { speak } from './audio.js';
import { HomeBtn } from './ui.jsx';

export function JournalEntries({ family = false }) {
  const { journal } = useStore();
  const [removing, setRemoving] = useState(null);
  if (!journal.length) return <p>Aquí aparecerán los dibujos y descubrimientos que guardes.</p>;
  return <div className="journal-entries">
    {journal.map((entry) => <article className="card journal-entry" key={entry.id}>
      <h3>{journalTitle(entry)}</h3>
      {entry.kind === 'drawing' && <img className="journal-image" src={entry.image} alt="Dibujo elegido para el cuaderno" />}
      <p>{entry.note}</p>
      {family ? <>
        <time dateTime={new Date(entry.date).toISOString()}>{new Date(entry.date).toLocaleDateString('es-ES')}</time>
        {journalIdea(entry) && <p><strong>Para hacer juntos.</strong> {journalIdea(entry)}</p>}
        {removing === entry.id ? <div className="row">
          <button className="chip" onClick={() => { removeJournalEntry(entry.id); setRemoving(null); }}>Quitar esta página</button>
          <button className="chip" onClick={() => setRemoving(null)}>Cancelar</button>
        </div> : <button className="chip" onClick={() => setRemoving(entry.id)}>Quitar del cuaderno</button>}
      </> : <button className="chip" onClick={() => speak(entry.note)}>🔊 Escuchar mi frase</button>}
    </article>)}
  </div>;
}

function smallImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        const ratio = Math.min(1, 480 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch (error) { reject(error); }
    };
    image.onerror = reject;
    image.src = source;
  });
}

export function Notebook({ activity }) {
  const { acts, refuge, profileId } = useStore();
  const discoveries = discoveryOptions(acts, refuge);
  const [kind, setKind] = useState('discovery');
  const [selected, setSelected] = useState(discoveries.includes(activity) ? activity : '');
  const [drawings, setDrawings] = useState([]);
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    listDrawings().then((items) => { if (active) setDrawings(items); })
      .catch(() => { if (active) setMessage('No se pudieron abrir los dibujos.'); });
    return () => { active = false; };
  }, [profileId]);
  function chooseKind(value) {
    setKind(value);
    setSelected('');
    setNote('');
    setMessage('');
  }
  async function save(event) {
    event.preventDefault();
    if (!selected || !note.trim() || busy) return;
    setBusy(true);
    try {
      const input = kind === 'drawing'
        ? { kind, image: await smallImage(drawings.find((drawing) => drawing.id === selected).data), note }
        : { kind, activity: selected, note };
      if (!addJournalEntry(input, profileId)) return;
      setSelected('');
      setNote('');
      setMessage('¡Página guardada!');
    } catch { setMessage('No se pudo guardar la página.'); }
    finally { setBusy(false); }
  }
  return <main className="page notebook">
    <header className="bar"><HomeBtn /><h1>Mi cuaderno</h1></header>
    <form className="card notebook-form" onSubmit={save}>
      <h2>Añadir una página</h2>
      <div className="row" role="group" aria-label="Qué guardar">
        <button type="button" className="chip" aria-pressed={kind === 'discovery'} disabled={busy} onClick={() => chooseKind('discovery')}>🔎 Un descubrimiento</button>
        <button type="button" className="chip" aria-pressed={kind === 'drawing'} disabled={busy} onClick={() => chooseKind('drawing')}>🎨 Un dibujo</button>
      </div>
      {kind === 'discovery' ? (discoveries.length ? <label>¿Qué descubriste?
        <select value={selected} disabled={busy} onChange={(event) => setSelected(event.target.value)}>
          <option value="">Elige una actividad</option>
          {discoveries.map((id) => <option key={id} value={id}>{journalTitle({ kind, activity: id })}</option>)}
        </select>
      </label> : <p>Cuando completes un juego, un cuento o el refugio, podrás guardarlo aquí.</p>)
        : (drawings.length ? <div className="book-picker" aria-label="Tus dibujos">
          {drawings.map((item, index) => <button key={item.id} type="button" aria-label={'Dibujo ' + (index + 1)}
            aria-pressed={selected === item.id} disabled={busy} onClick={() => setSelected(item.id)}><img src={item.data} alt="" /></button>)}
        </div> : <p>Guarda un dibujo en el taller para añadirlo al cuaderno.</p>)}
      {selected && <>
        <div className="row" role="group" aria-label="Frases para elegir">
          {(kind === 'drawing' ? DRAWING_NOTES : DISCOVERY_NOTES).map((text) => <button type="button" className="chip"
            key={text} aria-pressed={note === text} disabled={busy} onClick={() => { setNote(text); speak(text); }}>{text}</button>)}
        </div>
        <label>Mi frase <input value={note} maxLength={120} disabled={busy} onChange={(event) => setNote(event.target.value)} /></label>
        <button className="btn" disabled={!note.trim() || busy}>Guardar página</button>
      </>}
      <p role="status">{message}</p>
    </form>
    <JournalEntries />
  </main>;
}
