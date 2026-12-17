import { useEffect, useRef, useState } from 'react';
import { localVoices, speak, recordedTexts, pickVoice, stopSpeech, useUi } from './audio.js';
import { ANIMALS, WORLDS, ACT_INFO } from './content.js';
import { useStore, setSettings, exportAll, importAll, eraseAll, parseBackup, ROUND_OPTIONS } from './store.js';
import { Gate, HomeBtn, go } from './ui.jsx';
import { FamilySettings, WeeklyProgress, DeviceCheck } from './FamilySettings.jsx';
import { S } from './say.js';
import { JournalEntries } from './Notebook.jsx';
import { PIPA_LINES } from './pipaLines.js';

const LEVEL_NAMES = ['Exploradora', 'Descubridora', 'Aventurera'];

export function Parent() {
  const [unlocked, setUnlocked] = useState(false);
  const [message, setMessage] = useState('');
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [voices, setVoices] = useState(localVoices);
  const [sample, setSample] = useState('cuento');
  const fileInput = useRef();
  const { settings, stars, acts, profileId } = useStore();
  const { recordings, voiceSource, speaking } = useUi();
  const fromSpain = voices.filter((voice) => voice.lang.toLowerCase() === 'es-es');
  const choices = settings.voiceAccent === 'spain' && fromSpain.length ? fromSpain : voices;
  const sampleText = {
    saludo: PIPA_LINES.saludo,
    pista: PIPA_LINES.conejo_pista,
    cuento: PIPA_LINES.cuento,
    cerrada: '¿Te apetece escuchar un cuento?',
    mapa: S.animalQ(ANIMALS[0]),
    grabado: S.welcome('Carmen'),
  }[sample];
  const canPlayRecording = settings.recorded && recordedTexts([sampleText]) > 0;
  const samplePace = sample === 'cuento' ? 'story' : undefined;
  const played = WORLDS.flatMap((world) => world.acts).filter((id) => acts[id]);

  useEffect(() => {
    const synth = window.speechSynthesis;
    const update = () => setVoices(localVoices());
    synth?.addEventListener?.('voiceschanged', update);
    update();
    return () => synth?.removeEventListener?.('voiceschanged', update);
  }, []);

  if (!unlocked) return <Gate onOk={() => setUnlocked(true)} onCancel={() => go('/')} />;

  const run = async (operation, success) => {
    setBusy(true);
    setMessage('');
    try {
      await operation();
      setAction(null);
      setMessage(success);
    } catch (error) {
      setMessage(error?.message || 'No se pudo completar la operación.');
    } finally {
      setBusy(false);
    }
  };

  const download = () => run(async () => {
    const url = URL.createObjectURL(new Blob([await exportAll()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pipa-copia-' + new Date().toISOString().slice(0, 10) + '.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'Copia exportada. Incluye los dibujos, los ajustes y el progreso.');

  const pickBackup = async ({ target }) => {
    const file = target.files[0];
    target.value = '';
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const text = await file.text();
      const backup = parseBackup(text);
      setAction({ kind: 'restore', text, date: backup.exported, drawings: backup.drawings.length, stars: backup.state.stars ?? 0 });
    } catch (error) {
      setMessage('No se pudo abrir la copia. ' + error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page parent">
      <header className="bar"><HomeBtn /><h1>Zona para adultos</h1></header>
      <FamilySettings />
      <section className="card parent-section">
        <h2>Juego y accesibilidad</h2>
        <fieldset disabled={busy}>
          <label>Nombre <input value={settings.name} maxLength={20} autoComplete="off" onChange={(e) => setSettings({ name: e.target.value })} /></label>
          <label>Dificultad <select value={settings.difficulty} onChange={(e) => setSettings({ difficulty: e.target.value === 'auto' ? 'auto' : Number(e.target.value) })}>
            <option value="auto">Automática</option>
            {LEVEL_NAMES.map((name, index) => <option key={name} value={index}>{name}</option>)}
          </select></label>
          <label>Rondas por actividad <select value={settings.rounds} onChange={(e) => setSettings({ rounds: Number(e.target.value) })}>
            {ROUND_OPTIONS.map((rounds) => <option key={rounds} value={rounds}>{rounds} rondas</option>)}
          </select></label>
          <label><input type="checkbox" checked={settings.pipaTips} onChange={(e) => setSettings({ pipaTips: e.target.checked })} /> Pipa propone ideas al entrar</label>
          <label><input type="checkbox" checked={settings.reduceMotion} onChange={(e) => setSettings({ reduceMotion: e.target.checked })} /> Reducir el movimiento</label>
        </fieldset>
        <p className="note">En modo automático, las ayudas y los aciertos ajustan el nivel a medida que juega.</p>
      </section>
      <section className="card parent-section">
        <h2>Voz y sonido</h2>
        <fieldset disabled={busy}>
          <label><input type="checkbox" checked={settings.voice} onChange={(e) => setSettings({ voice: e.target.checked })} /> Leer en voz alta</label>
          <label><input type="checkbox" checked={settings.sound} onChange={(e) => setSettings({ sound: e.target.checked })} /> Sonidos del juego</label>
          <label>Preferencia de acento <select value={settings.voiceAccent} onChange={(e) => setSettings({ voiceAccent: e.target.value })}>
            <option value="spain">Español de España</option>
            <option value="recordings">Priorizar grabaciones de Pipa</option>
          </select></label>
          <label><input type="checkbox" checked={settings.recorded} onChange={(e) => setSettings({ recorded: e.target.checked })} /> Permitir grabaciones de Pipa</label>
          <label>Voz del dispositivo <select value={choices.some((voice) => voice.name === settings.voiceName) ? settings.voiceName : ''} onChange={(e) => setSettings({ voiceName: e.target.value })}>
            <option value="">Automática{pickVoice(settings.voiceAccent) ? " · " + pickVoice(settings.voiceAccent).name : ""}</option>
            {choices.map((voice) => <option key={voice.voiceURI} value={voice.name}>{voice.name} ({voice.lang})</option>)}
          </select></label>
          <label>Tono de Pipa <select value={settings.voiceTone} onChange={(e) => setSettings({ voiceTone: e.target.value })}>
            <option value="sweet">Dulce</option>
            <option value="natural">Natural</option>
          </select></label>
          <label>Ritmo de la voz <select value={settings.voiceRate} onChange={(e) => setSettings({ voiceRate: Number(e.target.value) })}>
            <option value="0.95">Tranquilo</option>
            <option value="1.08">Ágil</option>
            <option value="1.18">Rápido</option>
          </select></label>
          <label>Volumen <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} /> <output>{Math.round(settings.volume * 100)} %</output></label>
          <label>Frase de prueba <select value={sample} onChange={(e) => { stopSpeech(); setSample(e.target.value); }}>
            <option value="saludo">Saludo de Pipa</option>
            <option value="pista">Pregunta con dos opciones</option>
            <option value="cuento">Pregunta de cuento</option>
            <option value="cerrada">Pregunta de sí o no</option>
            <option value="mapa">Pregunta del mapa</option>
            <option value="grabado">Saludo de las grabaciones</option>
          </select></label>
          <p>{sampleText}</p>
          <div className="row" role="group" aria-label="Comparar la misma frase">
            <button type="button" className="chip" disabled={!settings.voice || !choices.length}
              onClick={() => speak(sampleText, { source: 'local', tone: 'sweet', pace: samplePace })}>Tono dulce</button>
            <button type="button" className="chip" disabled={!settings.voice || !choices.length}
              onClick={() => speak(sampleText, { source: 'local', tone: 'natural', pace: samplePace })}>Tono natural</button>
            <button type="button" className="chip" disabled={!settings.voice || !canPlayRecording}
              onClick={() => speak(sampleText, { source: 'recorded', pace: samplePace })}>Escuchar grabación</button>
            <button type="button" className="chip" disabled={!speaking} onClick={stopSpeech}>Parar voz</button>
          </div>
          <p role="status">{voiceSource ? 'Última reproducción · ' + voiceSource : canPlayRecording ? 'Esta frase tiene grabación.' : 'Esta frase se lee con la voz del dispositivo.'}</p>
        </fieldset>
        <p className="note">{fromSpain.length
          ? 'La opción Español de España da prioridad a las voces castellanas instaladas.'
          : 'Para usar el acento de España, instala una voz es-ES en los ajustes de voz de este dispositivo.'} {recordings > 0 && `${recordings} grabaciones incluidas.`}</p>
      </section>
      <DeviceCheck />
      <WeeklyProgress />
      <section className="card parent-section">
        <h2>Cuaderno para mirar juntos</h2>
        <JournalEntries key={profileId} family />
      </section>
      <section className="card parent-section">
        <h2>Progreso</h2>
        <p>⭐ {stars} estrellas · {played.length} actividades exploradas</p>
        {played.length > 0 ? <div className="table-scroll"><table>
          <thead><tr><th>Actividad</th><th>Completadas</th><th>Sin ayuda</th><th>Nivel</th></tr></thead>
          <tbody>{played.map((id) => <tr key={id}><td>{ACT_INFO[id][1]} {ACT_INFO[id][0]}</td><td>{acts[id].rounds}</td><td>{acts[id].clean}</td><td>{LEVEL_NAMES[acts[id].level]}</td></tr>)}</tbody>
        </table></div> : <p className="note">Aquí aparecerá el progreso al completar una actividad o un cuento.</p>}
      </section>
      <section className="card parent-section">
        <h2>Copias y privacidad</h2>
        <p className="note">Los dibujos, el nombre y el progreso se guardan en este dispositivo.</p>
        <div className="row">
          <button className="btn" disabled={busy} onClick={download}>Exportar copia</button>
          <button className="btn ghost" disabled={busy} onClick={() => fileInput.current.click()}>Restaurar copia</button>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={pickBackup} />
          <button className="btn danger" disabled={busy} onClick={() => { setMessage(''); setAction({ kind: 'erase' }); }}>Borrar datos</button>
        </div>
        {action && <div className="data-confirm" role="group" aria-label="Confirmación">
          {action.date && <p>Fecha de la copia · {new Date(action.date).toLocaleDateString('es-ES')}</p>}
          <p>{action.kind === 'restore'
            ? 'La copia contiene ' + action.drawings + ' dibujos y ' + action.stars + ' estrellas. Reemplazará los datos actuales.'
            : 'Se eliminarán los dibujos, el progreso y los ajustes de este dispositivo.'}</p>
          <div className="row">
            <button className="btn ghost" disabled={busy} onClick={() => setAction(null)}>Cancelar</button>
            {action.kind === 'restore'
              ? <button className="btn" disabled={busy} onClick={() => run(() => importAll(action.text), 'Copia restaurada.')}>Confirmar restauración</button>
              : <button className="btn danger" disabled={busy} onClick={() => run(eraseAll, 'Datos borrados.')}>Confirmar borrado</button>}
            {action.kind === 'restore' && <button className="chip" disabled={busy} onClick={() => run(() => importAll(action.text, true), 'Importación de dibujos terminada.')}>Traer solo los dibujos</button>}
          </div>
        </div>}
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  );
}
