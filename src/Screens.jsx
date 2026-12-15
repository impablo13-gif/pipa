import { useState } from 'react';
import { WORLDS, ACT_INFO, STICKERS, STICKER_EVERY, PRAISE } from './content.js';
import { useStore, award } from './store.js';
import { effectiveLevel } from './adapt.js';
import { speak, sfx, emote } from './audio.js';
import { HomeBtn, Prompt, CarmenChar, PipaChar, Pipa, go } from './ui.jsx';
import { ACTS } from './acts.jsx';
import { S } from './say.js';

const ROUNDS = 5;
let welcomed = false; // la bienvenida se muestra una vez por apertura (y da el primer toque para el audio)

export function Home() {
  const st = useStore();
  const name = st.settings.name || 'Carmen';
  const [ready, setReady] = useState(welcomed);
  const [wave, setWave] = useState(false);
  if (!ready) {
    return (
      <main className="welcome">
        <div className="sun" /><div className="cloud c1" /><div className="cloud c2" />
        <PipaChar className="hero bob" />
        <h1>Pipa</h1>
        <p className="sub">Mi pequeño mundo</p>
        <h2>¡Hola, {name}!</h2>
        <button className="btn go play" aria-label="Entrar a jugar" onClick={() => { welcomed = true; setReady(true); emote('happy'); speak(S.welcome(name)); }}>▶</button>
      </main>
    );
  }
  const played = (w) => w.acts.reduce((n, a) => n + (st.acts[a]?.rounds ?? 0), 0);
  const sug = WORLDS.filter((w) => w.id !== 'atelier').sort((a, b) => played(a) - played(b))[0];
  const hello = S.hello(name, sug.name);
  return (
    <main className="home">
      <div className="sun" /><div className="cloud c1" /><div className="cloud c2" /><div className="cloud c3" />
      <svg className="hills" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 140Q180 40 360 130T720 110T1000 90V300H0Z" fill="#bfe8b8" /><path d="M0 200Q250 120 500 190T1000 170V300H0Z" fill="#a4dba0" />
      </svg>
      <h1 className="logo">¡Hola, {name}!<small>Pipa · Mi pequeño mundo</small></h1>
      <nav className="portals" aria-label="Mundos">
        {WORLDS.map((w) => (
          <button key={w.id} className="portal" style={{ '--c': w.color }} aria-label={w.name} onClick={() => go(`/w/${w.id}`)}>
            <span className="pe">{w.emoji}</span><span className="pn">{w.name}</span>
          </button>
        ))}
      </nav>
      <div className="friends">
        <button className={`pipa-btn${wave ? ' wave' : ''}`} aria-label={`${name}`} onClick={() => { setWave(true); setTimeout(() => setWave(false), 1000); emote('happy'); speak(S.you(name)); }}><CarmenChar /></button>
        <button className="bubble" onClick={() => speak(hello)} aria-label="Escuchar a Pipa"><span>¿Probamos {sug.emoji}?</span></button>
        <Pipa className="bob" onClick={() => { emote('happy'); speak(hello); }} label="Pipa: tócala para saludar" />
      </div>
      <button className="corner l" aria-label="Mis dibujos" onClick={() => go('/gallery')}>🖼️</button>
      <button className="corner m" aria-label="Mis descubrimientos" onClick={() => go('/album')}>📒</button>
      <button className="corner r" aria-label="Zona para adultos" onClick={() => go('/parent')}>🔒</button>
    </main>
  );
}

export function World({ id }) {
  const w = WORLDS.find((x) => x.id === id);
  if (!w) return <Home />;
  return (
    <main className="world" style={{ '--c': w.color }}>
      <header className="bar"><HomeBtn /><Prompt say={w.name} show={`${w.emoji} ${w.name}`} /></header>
      <div className="cards">
        {w.acts.map((a) => (
          <button key={a} className="act-card" onClick={() => go(`/a/${a}`)}>
            <span className="ae">{ACT_INFO[a][1]}</span><b>{ACT_INFO[a][0]}</b>
          </button>
        ))}
        {id === 'atelier' && <button className="act-card" onClick={() => go('/gallery')}><span className="ae">🖼️</span><b>Mis dibujos</b></button>}
      </div>
    </main>
  );
}

export function Activity({ id }) {
  const w = WORLDS.find((x) => x.acts.includes(id));
  const st = useStore();
  const level = effectiveLevel(st.settings, st.acts[id]);
  const [n, setN] = useState(0);
  const [res, setRes] = useState(null);
  const Comp = ACTS[id];
  const solved = (r) => setTimeout(() => {
    const info = award(id, r);
    sfx.win();
    const p = S.praise(PRAISE[Math.floor(Math.random() * PRAISE.length)], st.settings.name || 'Carmen');
    speak(info.sticker !== null ? S.sticker(p) : p);
    setRes({ ...info, p });
  }, 800);
  if (!Comp) return <Home />;
  if (n >= ROUNDS) {
    return (
      <main className="world end" style={{ '--c': w.color }}>
        <h1>🎉 ¡Has terminado!</h1>
        <div className="row big-row">
          <button className="act-card" onClick={() => setN(0)}><span className="ae">🔁</span><b>Otra vez</b></button>
          <button className="act-card" onClick={() => go(`/w/${w.id}`)}><span className="ae">{w.emoji}</span><b>Seguir</b></button>
          <button className="act-card" onClick={() => go('/')}><span className="ae">🏠</span><b>Casa</b></button>
        </div>
      </main>
    );
  }
  return (
    <main className="act" style={{ '--c': w.color }}>
      <header className="bar"><HomeBtn to={`/w/${w.id}`} /><div className="dots" aria-label={`Ronda ${n + 1} de ${ROUNDS}`}>{Array.from({ length: ROUNDS }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}</div></header>
      <Comp key={n} level={level} onSolved={solved} />
      <Pipa className="buddy" />
      {res && (
        <div className="modal praise" role="status">
          <div className="card">
            <h1>{res.p}</h1>
            <div className="star">⭐</div>
            {res.sticker !== null && <div className="newst">{STICKERS[res.sticker % STICKERS.length][0]}<small>¡Pegatina nueva!</small></div>}
            <button className="btn go" aria-label="Siguiente" onClick={() => { setRes(null); setN(n + 1); }}>➜</button>
          </div>
        </div>
      )}
    </main>
  );
}

export function Album() {
  const st = useStore();
  const got = Math.floor(st.stars / STICKER_EVERY);
  return (
    <main className="page">
      <header className="bar"><HomeBtn /><Prompt say={`Tienes ${st.stars} estrellas y ${Math.min(got, STICKERS.length)} pegatinas.`} show={`⭐ ${st.stars}`} /></header>
      <div className="stickers">
        {STICKERS.map(([e, name], i) => <div key={name} className={`sticker${i < got ? ' got' : ''}`} aria-label={i < got ? name : 'Pegatina por descubrir'}>{i < got ? e : '❔'}</div>)}
      </div>
    </main>
  );
}
