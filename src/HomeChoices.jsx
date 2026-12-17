import { useState } from 'react';
import { ACT_INFO } from './content.js';
import { beginSession, useStore, toggleFavorite, finishSession, extendSession } from './store.js';
import { MODES, experienceType, nextPractice } from './experience.js';
import { go } from './ui.jsx';
import { speak } from './audio.js';

export function Favorite({ id }) {
  const { favorites } = useStore();
  const saved = favorites.includes(id);
  return <button className="chip" aria-pressed={saved} onClick={() => toggleFavorite(id)}>{saved ? '♥ En favoritos' : '♡ Guardar en favoritos'}</button>;
}

const activityHref = (id, suffix) => '/a/' + id + (suffix ? '/' + suffix : '');

export function HomeChoices() {
  const { settings, favorites, recent, checkpoints, drafts, bookmarks, history } = useStore();
  const [mode, setMode] = useState(settings.preferredMode);
  const review = nextPractice(history);
  const resume = [recent, ...Object.keys(checkpoints), ...Object.keys(bookmarks), ...Object.keys(drafts)].find((id) =>
    ACT_INFO[id] && (checkpoints[id] || bookmarks[id] || drafts[id]));
  const modeInfo = MODES.find((entry) => entry.id === mode) ?? MODES[2];
  const sessionSize = settings.sessionMinutes >= 15 ? 3 : settings.sessionMinutes >= 10 ? 2 : 1;
  const sessionItems = [...new Set([modeInfo.items[0], mode === 'tranquilo' ? 'colorear' : 'primeros-sonidos', 'libre', ...modeInfo.items])].slice(0, sessionSize);
  return <section className="home-options" aria-label="Elige qué hacer">
    <div className="chips-row home-modes" aria-label="Mis proyectos">
      <button className="chip" onClick={() => go('/refugio')}>🐰 El refugio de Pipa</button>
      <button className="chip" onClick={() => go('/cuaderno')}>📒 Mi cuaderno</button>
    </div>
    {resume && <button className="btn resume-button" onClick={() => go(activityHref(resume, checkpoints[resume]?.variant))}>
      {ACT_INFO[resume][1]} Seguir · {ACT_INFO[resume][0]}{bookmarks[resume] ? ' · Página ' + (bookmarks[resume] + 1) : ''}
    </button>}
    <div className="chips-row home-modes" role="group" aria-label="Cómo quieres jugar">
      {MODES.map((entry) => <button key={entry.id} className="chip" aria-pressed={mode === entry.id} onClick={() => {
        setMode(entry.id);
        beginSession(entry.id, settings.sessionMinutes);
      }}>{entry.icon} {entry.label}</button>)}
    </div>
    <div className="chips-row home-modes" aria-label={modeInfo.label}>
      {modeInfo.items.filter((id) => ACT_INFO[id]).map((id) => <button key={id} className="chip" onClick={() => {
        beginSession(modeInfo.id, settings.sessionMinutes);
        go(activityHref(id));
      }}>{ACT_INFO[id][1]} {ACT_INFO[id][0]}</button>)}
    </div>
    <details className="home-favorites">
      <summary>Mi rato de {settings.sessionMinutes} minutos</summary>
      <p>{sessionItems.map((id) => ACT_INFO[id]?.[0]).join(' → ')}</p>
      <button className="chip" onClick={() => {
        beginSession(mode, settings.sessionMinutes, sessionItems);
        go(activityHref(sessionItems[0]));
      }}>Empezar este rato</button>
    </details>
    {review && <button className="chip" onClick={() => go(activityHref(review))}>↻ Volver a practicar {ACT_INFO[review]?.[0]}</button>}
    {favorites.length > 0 && <details className="home-favorites"><summary>♥ Mis favoritos</summary>
      <div className="chips-row home-modes">{favorites.filter((id) => ACT_INFO[id]).map((id) => <button key={id} className="chip" onClick={() => go(activityHref(id))}>
        {ACT_INFO[id][1]} {ACT_INFO[id][0]}
      </button>)}</div>
    </details>}
  </section>;
}

export function PauseOffer({ id, onContinue }) {
  const noun = experienceType(id) === 'cuento' ? 'cuento' : 'juego';
  return <section className="break-offer" aria-label="Hora de descansar">
    <strong>¿Guardamos el {noun} para otro día?</strong>
    <div className="row">
      <button className="chip" onClick={() => {
        finishSession();
        go('/');
        setTimeout(() => speak('Lo dejamos aquí. Cuando vuelvas, podemos seguir juntas.'), 150);
      }}>Guardar y despedirnos</button>
      <button className="chip" onClick={() => {
        extendSession();
        onContinue();
      }}>Seguir jugando</button>
    </div>
  </section>;
}
