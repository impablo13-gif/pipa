import { useState } from 'react';
import { useStore, setSettings, addProfile, switchProfile, listDrawings } from './store.js';
import { WORLDS, ACT_INFO } from './content.js';
import { MODES, experienceType, lesson, familyIdea } from './experience.js';
import { STORIES, pageSay } from './stories.js';
import { ReplyBox } from './ReplyBox.jsx';
import { speaksLocally, speak, recordedCount, recordedTexts } from './audio.js';

const DAY = 86400000;

export function FamilySettings() {
  const { profileId, profiles, settings } = useStore();
  const [name, setName] = useState('');
  const [newActivity, setNewActivity] = useState('primeros-sonidos');
  return <section className="card parent-section">
    <h2>Familia y sesiones</h2>
    <label>Perfil activo <select value={profileId} onChange={(e) => switchProfile(e.target.value)}>
      <option value={profileId}>{settings.name}</option>
      {Object.entries(profiles).map(([id, profile]) => <option key={id} value={id}>{profile.settings.name}</option>)}
    </select></label>
    <form className="row" onSubmit={(e) => { e.preventDefault(); if (addProfile(name)) setName(''); }}>
      <input aria-label="Nombre del nuevo perfil" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Nombre del nuevo perfil" />
      <button className="chip" disabled={!name.trim()}>Añadir perfil</button>
    </form>
    <label>Duración orientativa <select value={settings.sessionMinutes} onChange={(e) => setSettings({ sessionMinutes: Number(e.target.value) })}>
      {[5, 10, 15].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutos</option>)}
    </select></label>
    <label>Propuesta al entrar <select value={settings.preferredMode} onChange={(e) => setSettings({ preferredMode: e.target.value })}>
      {MODES.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
    </select></label>
    <label><input type="checkbox" checked={settings.quiet} onChange={(e) => setSettings({ quiet: e.target.checked })} /> Modo tranquilo, con menos movimiento y sin efectos</label>
    <label><input type="checkbox" checked={settings.largeText} onChange={(e) => setSettings({ largeText: e.target.checked })} /> Letras más grandes</label>
    <label>Juego <select value={newActivity} onChange={(e) => setNewActivity(e.target.value)}>
      {WORLDS.flatMap((world) => world.acts).filter((id) => experienceType(id) === 'práctica').map((id) => <option key={id} value={id}>{ACT_INFO[id][0]}</option>)}
    </select></label>
    <label>Dificultad de ese juego <select value={settings.activityLevels?.[newActivity] ?? 'general'} onChange={(e) => {
      const activityLevels = { ...settings.activityLevels };
      if (e.target.value === 'general') delete activityLevels[newActivity];
      else activityLevels[newActivity] = e.target.value === 'auto' ? 'auto' : Number(e.target.value);
      setSettings({ activityLevels });
    }}>
      <option value="general">Usar el ajuste general</option><option value="auto">Automática</option>
      <option value="0">Semilla</option><option value="1">Brote</option><option value="2">Flor</option>
    </select></label>
    <p>{lesson(newActivity)[0]}</p>
  </section>;
}

export function WeeklyProgress() {
  const { history } = useStore();
  const week = history.filter((event) => event.date >= Date.now() - 7 * DAY);
  const visits = week.filter((event) => event.type === 'visit');
  const rounds = week.filter((event) => event.type === 'round');
  const repeated = [...new Set(visits.filter((event, index) => visits.findIndex(({ id }) => id === event.id) < index).map(({ id }) => id))];
  const assisted = [...new Set(rounds.filter(({ hints }) => hints > 0).map(({ id }) => id))];
  const advances = [...new Set(rounds.filter((event) => event.level > (rounds.find(({ id }) => id === event.id)?.level ?? 0)).map(({ id }) => id))];
  const names = (ids) => ids.map((id) => ACT_INFO[id]?.[0]).filter(Boolean).join(', ');
  return <section className="card parent-section">
    <h2>Esta semana</h2>
    {week.length ? <>
      <ul>{['cuento', 'exploración', 'práctica'].map((type) => <li key={type}>
        {type === 'cuento' ? 'Cuentos terminados' : type === 'exploración' ? 'Exploraciones abiertas' : 'Rondas de práctica'} · {type === 'exploración' ? visits.filter(({ id }) => experienceType(id) === type).length : rounds.filter(({ id }) => experienceType(id) === type).length}
      </li>)}</ul>
      {repeated.length > 0 && <p>Volvió a jugar a {names(repeated)}.</p>}
      {assisted.length > 0 && <p>Usó pistas en {names(assisted)}.</p>}
      {advances.length > 0 && <p>Subió de nivel en {names(advances)}.</p>}
      {rounds.length > 0 && <p>Para hacer juntos · {familyIdea(rounds.at(-1).id)}</p>}
    </> : <p>Aquí aparecerán las actividades conforme Carmen juegue.</p>}
  </section>;
}

export function DeviceCheck() {
  const { settings, bookmarks } = useStore();
  const [message, setMessage] = useState('');
  const [localText, setLocalText] = useState('');
  async function check() {
    try {
      const scope = (await navigator.serviceWorker?.getRegistration())?.scope;
      const cacheNames = await globalThis.caches?.keys() ?? [];
      const match = scope && cacheNames.find((key) => key.startsWith('pipa-offline:' + scope));
      const cache = match && await caches.open(match);
      const html = cache && await cache.match(new URL('index.html', scope).href);
      const index = cache && await cache.match(new URL('voice/index.json', scope).href);
      const clips = index ? Object.keys(await index.json()) : [];
      const files = html ? Array.from((await html.text()).matchAll(/(?:src|href)="(\.\/[^"]+)"/g), (result) => result[1]) : [];
      const cached = await Promise.all([...files, ...clips.map((id) => './voice/' + id + '.mp3')].map((path) => cache.match(new URL(path, scope).href)));
      setMessage(html && navigator.serviceWorker?.controller && cached.every(Boolean)
        ? 'Pipa está preparada para jugar sin internet. Hay ' + clips.length + ' grabaciones disponibles.'
        : 'Pipa está preparando el contenido local. Vuelve a comprobarlo tras abrir la aplicación.');
    } catch { setMessage('No se pudo comprobar el contenido local en este navegador.'); }
  }
  return <section className="card parent-section">
    <h2>Comprobar el dispositivo</h2>
    <details><summary>Primeros pasos para la familia</summary>
      <ol><li>Elige la duración y la dificultad en Familia y sesiones.</li>
        <li>Escucha una muestra y ajusta el volumen en Voz y sonido.</li>
        <li>Activa el micrófono para este perfil si queréis usarlo. Después, comprueba los juegos sin internet.</li></ol>
    </details>
    <p>{recordedCount()} grabaciones de Pipa. {speaksLocally() ? 'La voz instalada puede narrar frases nuevas.' : 'Las frases nuevas necesitan una voz de español instalada.'}</p>
    <details><summary>Audio de los cuentos</summary><ul>{STORIES.map((story) => {
      const covered = recordedTexts(story.pages.map(pageSay));
      return <li key={story.id}>{story.title} · {covered} de {story.pages.length} páginas grabadas{covered < story.pages.length && (speaksLocally() ? ', el resto usa la voz instalada' : ', el resto se puede leer')}</li>;
    })}</ul></details>
    <button className="chip" onClick={check}>Comprobar juegos y audio sin internet</button>
    <label><input type="checkbox" checked={settings.microphone} onChange={(e) => setSettings({ microphone: e.target.checked })} /> Permitir que este perfil use el micrófono</label>
    {settings.microphone && <details>
      <summary>Probar micrófono y voz</summary>
      <p>Pulsa Hablar y di «hola Pipa». Puedes comparar la frase con la respuesta que aparece abajo.</p>
      <ReplyBox onReply={setLocalText} voiceOnly />
      {localText && <p role="status">Reconocido · {localText}</p>}
      <button className="chip" onClick={() => speak('Hola. ¿Te apetece escuchar un cuento?')}>Escuchar ejemplo de voz</button>
    </details>}
    <details>
      <summary>Cambiar de dispositivo</summary>
      <p>Exporta una copia al equipo anterior. En el nuevo, abre Pipa, importa la copia y comprueba la galería y los cuentos que estaban empezados.</p>
      <button className="chip" onClick={async () => {
        try {
          const drawings = await listDrawings();
          setMessage(drawings.length + ' dibujos y ' + Object.keys(bookmarks).length + ' marcapáginas en este perfil.');
        } catch { setMessage('No se pudo leer la galería de este perfil.'); }
      }}>Comprobar dibujos y marcapáginas</button>
    </details>
    <p role="status">{message}</p>
  </section>;
}
