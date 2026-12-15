import { useEffect, useRef, useState } from 'react';
import { WORLDS, ACT_INFO, STICKERS, STICKER_EVERY, PRAISE } from './content.js';
import { useStore, award, DEFAULT_ROUNDS } from './store.js';
import { effectiveLevel } from './adapt.js';
import { speak, sfx, emote } from './audio.js';
import { HomeBtn, Prompt, CarmenChar, Pipa, go } from './ui.jsx';
import { ACTS } from './acts.jsx';
import { S } from './say.js';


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
        <CarmenChar className="welcome-avatar" name={name} />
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
        <button className={`pipa-btn${wave ? ' wave' : ''}`} aria-label={'Saludar a ' + name} onClick={() => { setWave(true); setTimeout(() => setWave(false), 1000); emote('happy'); speak(S.you(name)); }}><CarmenChar className="carmen-friend" name={name} /></button>
        <button className="bubble" onClick={() => speak(hello)} aria-label="Escuchar a Pipa"><span>🔊 Escuchar a Pipa</span></button>
        <Pipa className="bob" onClick={() => { emote('happy'); speak(hello); }} label="Pipa: tócala para saludar" />
      </div>
      <button className="corner l" aria-label="Mis dibujos" onClick={() => go('/gallery')}>🖼️</button>
      <button className="corner m" aria-label="Mis descubrimientos" onClick={() => go('/album')}>📒</button>
      <button className="corner r" aria-label="Zona para adultos" onClick={() => go('/parent')}>🔒</button>
    </main>
  );
}

export function World({ id }) {
  const world = WORLDS.find((item) => item.id === id);
  const { bookmarks, acts } = useStore();
  if (!world) return <Home />;
  return (
    <main className="world" style={{ '--c': world.color }}>
      <header className="bar"><HomeBtn /><Prompt say={world.name} show={world.emoji + ' ' + world.name} /></header>
      <nav className="cards" aria-label="Actividades">
        {world.acts.map((activity) => (
          <button key={activity} className="act-card" onClick={() => go('/a/' + activity)}>
            <span className="ae" aria-hidden="true">{ACT_INFO[activity][1]}</span>
            <b>{ACT_INFO[activity][0]}</b>
            {bookmarks[activity] > 0 && <small>Continuar cuento</small>}
            {ACTS[activity] && acts[activity] && <span className="game-growth" aria-label={'Reto ' + (acts[activity].level + 1) + ' de 3'}>{'✦'.repeat(acts[activity].level + 1)}{'·'.repeat(2 - acts[activity].level)}</span>}
          </button>
        ))}
        {id === 'atelier' && <button className="act-card" onClick={() => go('/gallery')}><span className="ae" aria-hidden="true">🖼️</span><b>Mis dibujos</b></button>}
      </nav>
    </main>
  );
}

export function Activity({ id }) {
  const w = WORLDS.find((x) => x.acts.includes(id));
  const st = useStore();
  const currentLevel = effectiveLevel(st.settings, st.acts[id]);
  const [level, setLevel] = useState(currentLevel);
  const [rounds] = useState(() => st.settings.rounds ?? DEFAULT_ROUNDS);
  const [n, setN] = useState(0);
  const [res, setRes] = useState(null);
  const Comp = ACTS[id];
  const stage = ['Semilla', 'Brote', 'Flor'][level];
  const completion = useRef(false);
  const pending = useRef();
  useEffect(() => () => clearTimeout(pending.current), []);
  const solved = (result) => {
    if (completion.current) return;
    completion.current = true;
    const info = award(id, result);
    pending.current = setTimeout(() => {
      sfx.win();
      const p = S.praise(PRAISE[Math.floor(Math.random() * PRAISE.length)], st.settings.name || 'Carmen');
      speak(info.sticker !== null ? S.sticker(p) : p);
      setRes({ ...info, p, grew: st.settings.difficulty === 'auto' && info.level > level });
    }, 500);
  };
  if (!Comp) return <Home />;
  if (n >= rounds) {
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
      <header className="bar"><HomeBtn to={`/w/${w.id}`} /><div className="activity-progress"><span>{stage} · Nivel {level + 1} de 3</span><span>Ronda {n + 1} de {rounds}</span><div className="dots" aria-label={`Ronda ${n + 1} de ${rounds}`}>{Array.from({ length: rounds }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}</div></div></header>
      <Comp key={n} level={level} onSolved={solved} />
      <Pipa className="buddy" />
      {res && (
        <div className="modal praise" role="status">
          <div className="card">
            <h1>{res.p}</h1>
            {res.grew && <p className="level-up">¡El próximo reto crece!</p>}
            <div className="star">⭐</div>
            {res.sticker !== null && <div className="newst">{STICKERS[res.sticker % STICKERS.length][0]}<small>¡Pegatina nueva!</small></div>}
            <button className="btn go" aria-label="Siguiente" onClick={() => { completion.current = false; setRes(null); setLevel(currentLevel); setN(n + 1); }}>➜</button>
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
    <main className="page album">
      <header className="bar"><HomeBtn /><Prompt say={`Tienes ${st.stars} estrellas y ${Math.min(got, STICKERS.length)} pegatinas.`} show={`⭐ ${st.stars}`} /></header>
      <section className="collection-heading">
        <h1>Mi álbum</h1>
        <p>{Math.min(got, STICKERS.length)} de {STICKERS.length} pegatinas</p>
        <progress value={Math.min(got, STICKERS.length)} max={STICKERS.length} aria-label="Pegatinas descubiertas" />
      </section>
      <div className="stickers">
        {STICKERS.map(([e, name], i) => <div key={name} className={`sticker${i < got ? ' got' : ''}`} aria-label={i < got ? name : 'Pegatina por descubrir'}>{i < got ? e : '❔'}</div>)}
      </div>
    </main>
  );
}
