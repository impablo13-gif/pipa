// Cuentos narrados e interactivos: Pipa lee cada página (las palabras se iluminan) y la niña toca, elige y ayuda.
import { useEffect, useState } from 'react';
import { STORIES, pageSay } from './stories.js';
import { award, bookmarkStory, useStore, breakDue, saveCheckpoint, nextSessionItem } from './store.js';
import { HomeBtn, Pipa, go } from './ui.jsx';
import { speak, speakPipa, sfx, emote, useUi } from './audio.js';
import { Favorite, PauseOffer } from './HomeChoices.jsx';
import { S } from './say.js';

function Page({ p, onSolved, branch, onBranch }) {
  const a = p.act;
  const [taps, setTaps] = useState(0);
  const [pick, setPick] = useState(branch ?? null);
  const [shake, setShake] = useState(null);
  const [fx, setFx] = useState(false);
  const { speaking } = useUi();
  const words = p.text.split(' ');
  const [wi, setWi] = useState(-1);
  const solved = !a || (a.type === 'tap' ? taps >= a.n : a.type === 'branch' ? pick !== null : pick === a.right);

  useEffect(() => { speak(branch !== undefined ? a.paths[branch] : pageSay(p), { pace: 'story' }); }, [p]);
  useEffect(() => { // las palabras se iluminan al ritmo de la voz (aproximado)
    if (!speaking) { setWi(-1); return undefined; }
    setWi(0);
    const t = setInterval(() => setWi((v) => (v < words.length - 1 ? v + 1 : v)), 380);
    return () => clearInterval(t);
  }, [speaking]);
  useEffect(() => { if (solved && a) onSolved(); }, [solved]);

  const tapArt = (i) => {
    setShake(i); setTimeout(() => setShake(null), 450);
    if (a?.type === 'tap' && i === a.who && taps < a.n) {
      const t = taps + 1; setTaps(t); sfx.pop();
      if (t >= a.n) { setFx(true); emote('happy'); speak(a.done); setTimeout(() => setFx(false), 1600); }
    } else sfx.pop();
  };
  const choose = (i) => {
    if (pick !== null) return;
    if (a.type === 'branch') { setPick(i); onBranch(i); speak(a.paths[i], { pace: 'story' }); return; }
    if (i === a.right) { setPick(i); sfx.good(); speak(a.yes); } else { sfx.soft(); speak(S.retry); }
  };

  return (
    <div className="spage">
      <div className={`art${solved && a?.type === 'tap' ? ' solved' : ''}`}>
        {p.art.map((e, i) => (
          <button key={i} className={`ch${shake === i ? ' shake' : ''}${a?.type === 'tap' && i === a.who && !solved ? ' ask' : ''}`} aria-label={e} onClick={() => tapArt(i)} style={{ animationDelay: `${i * 0.25}s` }}>{e}</button>
        ))}
        {fx && <span className="storyfx" aria-hidden="true">{a.fx}</span>}
      </div>
      <p className="stext">{words.map((w, i) => <span key={i} className={i <= wi ? 'lit' : ''}>{w} </span>)}</p>
      {a?.type === 'tap' && !solved && <p className="sask">👆 {a.ask}{taps > 0 && ` (${taps}/${a.n})`}</p>}
      {a?.type === 'tap' && solved && <p className="sask ok">{a.done}</p>}
      {(a?.type === 'choice' || a?.type === 'branch') && (
        <>
          <p className="sask">{a.ask}</p>
          <div className="schoices">
            {a.opts.map(([e, name, sc], i) => (
              <button key={name} className={`schoice${pick === i ? ' yes' : ''}`} aria-label={name} onClick={() => choose(i)}>
                <span style={sc ? { fontSize: `${sc * 3}rem` } : undefined}>{e}</span><small>{name}</small>
              </button>
            ))}
          </div>
          {pick !== null && <p className="sask ok">{a.type === 'branch' ? a.paths[pick] : a.yes}</p>}
        </>
      )}
    </div>
  );
}

export function Story({ id }) {
  const s = STORIES.find((x) => x.id === id);
  const { bookmarks, checkpoints } = useStore();
  const [i, setI] = useState(() => Math.min(bookmarks[id] ?? 0, (s?.pages.length ?? 1) - 1));
  const [end, setEnd] = useState(null);
  const [ready, setReady] = useState(false);
  const [pause, setPause] = useState(false);
  const [recap, setRecap] = useState([]);
  if (!s) return null;
  const p = s.pages[i];
  const last = i === s.pages.length - 1;
  const goToPage = (page) => {
    setReady(false);
    setI(page);
    bookmarkStory(id, page);
  };
  const next = () => {
    if (end) return;
    if (!last) { goToPage(i + 1); return; }
    bookmarkStory(id, 0);
    const info = award(s.id, { clean: true, mistakes: 0, hints: 0 }, null);
    sfx.win(); speak(S.storyEnd); setEnd(info);
  };
  const again = () => { setEnd(null); setRecap([]); goToPage(0); };
  const following = nextSessionItem(id);
  const branch = checkpoints[id]?.branches?.[i];
  const recapPages = [0, Math.floor(s.pages.length / 2), s.pages.length - 1];
  return (
    <main className={`story bg-${p.bg}`} style={{ '--c': s.color }}>
      <header className="bar">
        <HomeBtn to="/w/lib" />
        <Favorite id={id} />
        <div className="stitle">{s.emoji} {s.title}</div>
        <div className="dots" aria-label={`Página ${i + 1} de ${s.pages.length}`}>{s.pages.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
      </header>
      <Page key={s.id + i} p={p} branch={branch} onBranch={(choice) => saveCheckpoint(id, { branches: { ...checkpoints[id]?.branches, [i]: choice } })} onSolved={() => setReady(true)} />
      {i === 0 && p.bg === 'house' && <button className="chip story-question" onClick={() => speakPipa('cuento', 'story')}>🔊 Una pregunta de Pipa</button>}
      {pause && <PauseOffer id={id} onContinue={() => setPause(false)} />}
      <footer className="snav">
        <span className="story-page-count">{i + 1} / {s.pages.length}</span>
        <button className="round-btn" aria-label="Página anterior" disabled={i === 0} onClick={() => goToPage(i - 1)}>⬅️</button>
        <button className="round-btn" aria-label="Escuchar otra vez" onClick={() => speak(branch === undefined ? pageSay(p) : p.act.paths[branch], { pace: 'story' })}>🔊</button>
        <button className={`btn go${ready || !p.act ? ' pulse' : ''}`} aria-label={last ? 'Terminar' : 'Siguiente página'} disabled={pause} onClick={() => { next(); if (!last && breakDue()) setPause(true); }}>{last ? '🎉' : '➜'}</button>
      </footer>
      <Pipa className="buddy" />
      {end && (
        <div className="modal praise" role="status">
          <div className="card">
            <h1>🎉 Fin</h1>
            {following && <button className="btn" onClick={() => go('/a/' + following)}>Continuar mi rato</button>}
            <button className="chip" onClick={() => go('/cuaderno/' + id)}>📒 Guardar en mi cuaderno</button>
            <div className="star">⭐</div>
            <p>Recuerda el cuento. Toca qué pasó primero, después y al final.</p>
            <div className="row">{[1, 0, 2].map((position) => <button key={position} className="chip" disabled={recap.includes(position)}
              aria-label={s.pages[recapPages[position]].text} onClick={() => {
                if (position === recap.length) { setRecap([...recap, position]); speak(s.pages[recapPages[position]].text, { pace: 'story' }); }
                else speak('¿Qué pasó antes? Prueba con otra imagen.');
              }}>{s.pages[recapPages[position]].art.join(' ')}</button>)}</div>
            <div className="row">
              <button className="btn ghost" onClick={again}>🔁 Otra vez</button>
              <button className="btn go" aria-label="Más cuentos" onClick={() => go('/w/lib')}>📚</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
