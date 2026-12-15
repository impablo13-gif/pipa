// Mapa interactivo: Atlas (explorar), «¿De dónde es?» (ubicar cosas típicas) y línea del tiempo (historia ↔ mapa).
import { useEffect, useRef, useState } from 'react';
import { CONTINENTS, COUNTRIES, ANIMALS, ERAS } from './content.js';
import { LAND, PLACES, WORLD_VB, vbFor, placeXY, proj, ERA_EXTRA, ubicaRound } from './world.js';
import { Flag, Prompt, HomeBtn, useTry } from './ui.jsx';
import { speak, sfx } from './audio.js';
import { S } from './say.js';

const cont = (id) => CONTINENTS.find((c) => c.id === id);
const flagOf = (p) => COUNTRIES.find((c) => c.id === p.id);

// El zoom se anima en JS (un viewBox no se puede animar con CSS).
function useVB(target, still) {
  const key = target.join();
  const [vb, setVb] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    if (still) { cur.current = target; setVb(target); return undefined; }
    const from = [...cur.current], t0 = performance.now();
    let raf;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 700), e = 1 - (1 - k) ** 3;
      const v = from.map((a, i) => a + (target[i] - a) * e);
      cur.current = v; setVb(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [key, still]);
  return vb;
}

export function WorldMap({ view, places = [], sel, hint, onCont, onPlace, neutral, still, active, labels }) {
  const [x, y, w, h] = useVB(view, still);
  const r = w / 62;
  return (
    <svg className="map" viewBox={`${x} ${y} ${w} ${h}`} role="img" aria-label="Mapa del mundo">
      <rect x={-1000} y={-1000} width={3000} height={2500} fill="#a8dcf5" />
      {LAND.map((l, i) => (
        <path key={i} d={l.d} className={`land${active === l.cont ? ' on' : ''}`} fill={cont(l.cont).color} stroke="#fff" strokeWidth={w / 220} strokeLinejoin="round" onClick={() => onCont?.(l.cont)} />
      ))}
      {labels && LAND.filter((l) => l.label).map((l) => {
        const [lx, ly] = proj(l.label), c = cont(l.cont);
        return <text key={l.cont + lx} x={lx} y={ly} className="clabel" fontSize={w / 30} textAnchor="middle" onClick={() => onCont?.(l.cont)}>{c.emoji} {c.name}</text>;
      })}
      {places.map((p) => {
        const [px, py] = placeXY(p);
        return (
          <g key={p.id} transform={`translate(${px} ${py})`} onClick={() => onPlace?.(p.id)} role="button" aria-label={neutral ? 'Chincheta' : p.name} className="pinhit">
            <circle r={r * 1.7} fill="transparent" />
            <g className={`pin${sel === p.id ? ' on' : ''}${hint === p.id ? ' hint' : ''}`}>
              <circle r={r} fill="#fff" stroke={sel === p.id ? '#ff6b6b' : '#4a4560'} strokeWidth={r / 6} />
              <text fontSize={r * 1.25} textAnchor="middle" dominantBaseline="central">{neutral ? '📍' : p.things[0][0]}</text>
              {!neutral && sel === p.id && <text y={r * 2.2} fontSize={r * 0.95} textAnchor="middle" className="plabel">{p.name}</text>}
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function Atlas() {
  const [c, setC] = useState(null);
  const [sel, setSel] = useState(null);
  const [pop, setPop] = useState(null);
  const p = PLACES.find((x) => x.id === sel);
  const list = c ? PLACES.filter((x) => x.cont === c) : [];
  const animals = c ? ANIMALS.filter((a) => a.continent === c) : [];
  const choose = (id) => { setC(PLACES.find((x) => x.id === id).cont); setSel(id); sfx.pop(); };
  const reset = () => { setC(null); setSel(null); };
  return (
    <main className="atlas">
      <header className="bar">
        <HomeBtn to="/w/geo" />
        <Prompt say={p ? S.place(p) : c ? S.cont(cont(c)) : S.atlas} show={p ? p.name : c ? cont(c).name : 'Toca un continente'} />
        {c && <button className="round-btn" aria-label="Todo el mundo" onClick={reset}>🌍</button>}
      </header>
      <div className="mapbox">
        <WorldMap view={vbFor(c)} places={list} sel={sel} active={c} labels={!c} onCont={(id) => { setC(id); setSel(null); sfx.pop(); }} onPlace={choose} />
      </div>
      <section className="info" aria-live="polite">
        {p && (
          <div className="pcard">
            {flagOf(p) && <Flag f={flagOf(p)} />}
            <div className="things">
              {p.things.map(([e, n]) => <button key={n} className={`thing${pop === n ? ' pop' : ''}`} aria-label={n} onClick={() => { setPop(n); setTimeout(() => setPop(null), 600); sfx.pop(); speak(S.thing(n, p)); }}><span>{e}</span><small>{n}</small></button>)}
            </div>
          </div>
        )}
        {!p && animals.map((a) => <button key={a.id} className="thing" onClick={() => { sfx.pop(); speak(S.home(a, cont(c))); }}><span>{a.emoji}</span><small>{a.say}</small></button>)}
        <div className="chips-row" role="list" aria-label="Países">
          {(c ? list : PLACES).map((q) => (
            <button key={q.id} role="listitem" className={`pchip${sel === q.id ? ' on' : ''}`} aria-label={q.name} onClick={() => choose(q.id)}>
              {flagOf(q) ? <Flag f={flagOf(q)} /> : <span className="pe">{q.things[0][0]}</span>}<small>{q.name}</small>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

// «¿De dónde es?»: ubica en el mapa el país de una cosa típica.
export function Ubica({ level, onSolved }) {
  const [r] = useState(() => ubicaRound(level));
  const { check, hint } = useTry(onSolved);
  const [won, setWon] = useState(false);
  const tap = (id) => {
    if (won) return;
    if (check(id === r.place.id)) setWon(true);
    else speak(S.wrong(PLACES.find((p) => p.id === id).name));
  };
  return (
    <div className="stage">
      <Prompt say={S.where(r.thing[1])} show="¿De dónde es?" />
      <div className="subject"><span className="big">{r.thing[0]}</span></div>
      <div className="mapbox small">
        <WorldMap view={vbFor(r.view)} places={r.pins} neutral={!won} hint={hint ? r.place.id : null} sel={won ? r.place.id : null} onPlace={tap} still />
      </div>
    </div>
  );
}

// Historia: cada época con su dato y el lugar donde pasó.
export function Linea() {
  const [open, setOpen] = useState(null);
  return (
    <main className="page linea">
      <header className="bar"><HomeBtn to="/w/time" /><Prompt say={S.linea} show="Viaja por la historia" /></header>
      <div className="rail">
        {ERAS.map((e, i) => {
          const x = ERA_EXTRA[e.id], p = x.where && PLACES.find((q) => q.id === x.where);
          return (
            <article key={e.id} className={`era${open === e.id ? ' on' : ''}`} onClick={() => { setOpen(e.id); sfx.pop(); speak(S.era(e, x)); }} tabIndex={0} aria-label={e.name}>
              <div className="era-n">{i + 1}</div>
              <div className="era-e">{e.emoji}</div>
              <h2>{e.name}</h2>
              <p>{x.fact}</p>
              <div className="mini"><WorldMap view={p ? vbFor(p.cont) : WORLD_VB} places={p ? [p] : []} sel={p?.id} still /></div>
              <small>{p ? `📍 ${p.name}` : '🌍 En todo el mundo'}</small>
            </article>
          );
        })}
      </div>
    </main>
  );
}
