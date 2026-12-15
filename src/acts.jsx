// Las 10 actividades de rondas (las 2 del Atelier están en Atelier.jsx).
import { useRef, useState } from 'react';
import { Choice, Flag, Prompt, useTry } from './ui.jsx';
import { speak, sfx } from './audio.js';
import { PAINTS, WORDS } from './content.js';
import { S } from './say.js';
import { EXTRA_ACTS } from './ExtraGames.jsx';
import { Ubica, Encuentra } from './Atlas.jsx';
import { animalRound, flagRound, sumRound, patternRound, mixRound, mixOf, eraOrderRound, eraClueRound, appleRound, plantRound } from './gen.js';

const once = (f, level) => useState(() => f(level))[0];

export function Animales({ level, onSolved }) {
  const r = once(animalRound, level);
  return (
    <Choice say={S.animalQ(r.animal)} show="¿Dónde vive?" onSolved={onSolved}
      subject={<span className="big">{r.animal.emoji}</span>}
      options={r.options.map((c) => ({ id: c.id, label: c.name, color: c.color, correct: c === r.right, view: <><span className="oemoji">{c.emoji}</span><b>{c.name}</b></> }))} />
  );
}

export function Banderas({ level, onSolved }) {
  const r = once(flagRound, level);
  return (
    <Choice say={S.flagQ(r.right)} show={r.right.name} onSolved={onSolved}
      subject={<span className="big txt">{r.right.name}</span>}
      options={r.options.map((c) => ({ id: c.id, label: c.name, say: S.flagName(c), correct: c === r.right, view: <Flag f={c} /> }))} />
  );
}

const ITEMS = ['🍎', '🍪', '🐟', '🌸', '⭐'];
const Group = ({ n, sym, gone = 0 }) => (
  <span className="group">{Array.from({ length: n }, (_, i) => <i key={i} className={i >= n - gone ? 'gone' : ''}>{sym}</i>)}</span>
);

export function Sumas({ level, onSolved }) {
  const r = once(sumRound, level);
  const [sym] = useState(() => ITEMS[Math.floor(Math.random() * ITEMS.length)]);
  return (
    <Choice say={S.sumQ(r.op, r.a, r.b)} show={r.op === '+' ? `${r.a} + ${r.b}` : `${r.a} − ${r.b}`} onSolved={onSolved}
      subject={r.op === '+' ? <><Group n={r.a} sym={sym} /><b className="op">+</b><Group n={r.b} sym={sym} /></> : <Group n={r.a} sym={sym} gone={r.b} />}
      options={r.options.map((n) => ({ id: n, label: WORDS[n], correct: n === r.answer, view: <span className="digit">{n}</span> }))} />
  );
}

export function Manzanas({ level, onSolved }) {
  const n = once(appleRound, level);
  const basket = useRef(null);
  const bad = useRef(0);
  const [taken, setTaken] = useState([]);
  const [drag, setDrag] = useState(null);
  const put = (i) => {
    if (taken.length >= n) { bad.current++; sfx.soft(); speak(S.applesMax(n)); return; }
    const t = [...taken, i];
    setTaken(t); sfx.pop(); speak(WORDS[t.length]);
    if (t.length === n) onSolved({ clean: bad.current === 0, mistakes: bad.current, hints: 0 });
  };
  const up = (e) => {
    if (!drag) return;
    const moved = Math.hypot(drag.dx, drag.dy) > 8;
    const b = basket.current.getBoundingClientRect();
    const inside = e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom;
    const i = drag.i;
    setDrag(null);
    if (inside || !moved) put(i);
  };
  return (
    <div className="stage">
      <Prompt say={S.apples(n)} show={`${n} 🍎`} />
      <div className="tree" onPointerMove={(e) => drag && setDrag({ ...drag, dx: e.clientX - drag.sx, dy: e.clientY - drag.sy })} onPointerUp={up} onPointerCancel={() => setDrag(null)}>
        {Array.from({ length: 10 }, (_, i) => taken.includes(i) ? <span key={i} className="slot" /> : (
          <button key={i} className="apple" aria-label="Manzana"
            style={drag?.i === i ? { transform: `translate(${drag.dx}px,${drag.dy}px) scale(1.2)`, zIndex: 9 } : undefined}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ i, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0 }); }}>🍎</button>
        ))}
      </div>
      <div className="basket" ref={basket} aria-label={`Cesta con ${taken.length} manzanas`}>
        <span className="count">{taken.length}</span>
        <span className="in">{taken.map((i) => <i key={i}>🍎</i>)}</span>🧺
      </div>
    </div>
  );
}

export function Orden({ level, onSolved }) {
  const r = once(eraOrderRound, level);
  const [placed, setPlaced] = useState([]);
  const [bad, setBad] = useState(null);
  const { check, hint } = useTry(onSolved);
  const next = r.order[placed.length];
  const tap = (c) => {
    if (placed.includes(c) || placed.length === r.order.length) return;
    if (check(c === next, placed.length + 1 === r.order.length)) { setPlaced([...placed, c]); speak(c.name); }
    else { setBad(c.id); setTimeout(() => setBad(null), 500); speak(S.orderWrong); }
  };
  return (
    <div className="stage">
      <Prompt say={S.order} show="⏳ Del más antiguo al más nuevo" />
      <div className="timeline">
        {r.order.map((c, i) => <div key={c.id} className={`tl${placed[i] ? ' filled' : ''}`}>{placed[i] ? placed[i].emoji : i + 1}</div>)}
      </div>
      <div className="opts">
        {r.cards.filter((c) => !placed.includes(c)).map((c) => (
          <button key={c.id} className={`opt${bad === c.id ? ' nope' : ''}${hint && c === next ? ' hint' : ''}`} onClick={() => tap(c)}>
            <span className="oemoji">{c.emoji}</span><b>{c.name}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Epoca({ level, onSolved }) {
  const r = once(eraClueRound, level);
  return (
    <Choice say={S.eraQ(r.right)} show={r.right.clue} onSolved={onSolved}
      subject={<span className="big">❓</span>}
      options={r.options.map((e) => ({ id: e.id, label: e.name, correct: e === r.right, view: <><span className="oemoji">{e.emoji}</span><b>{e.name}</b></> }))} />
  );
}

export function Planta({ level, onSolved }) {
  const items = once(plantRound, level);
  const [given, setGiven] = useState([]);
  const [bad, setBad] = useState(null);
  const { check } = useTry(onSolved);
  const tap = (it) => {
    if (given.includes(it.id)) return;
    if (check(!!it.good, given.length + 1 === 2)) { setGiven([...given, it.id]); speak(S.plantYes(it.name)); }
    else { setBad(it.id); setTimeout(() => setBad(null), 500); speak(S.plantNo(it.name)); }
  };
  const stage = ['🌰', '🌱', '🌻'][given.length];
  return (
    <div className="stage">
      <Prompt say={S.plant} show="¿Qué necesita la planta?" />
      <div className="subject"><span key={stage} className="big grow">{stage}</span></div>
      <div className="opts">
        {items.map((it) => (
          <button key={it.id} className={`opt${bad === it.id ? ' nope' : ''}${given.includes(it.id) ? ' yes' : ''}`} aria-label={it.name} onClick={() => tap(it)}>
            <span className="oemoji">{it.emoji}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Colores({ level, onSolved }) {
  const target = once(mixRound, level);
  const [picks, setPicks] = useState([]);
  const [result, setResult] = useState(null);
  const { check, hint } = useTry(onSolved);
  const tap = (k) => {
    if (result || picks.includes(k)) return;
    const p = [...picks, k];
    setPicks(p); sfx.pop();
    if (p.length < 2) return;
    const res = mixOf(p[0], p[1]);
    setResult(res);
    if (check(res === target.res)) { speak(S.mixOk(PAINTS[p[0]].name, PAINTS[p[1]].name, PAINTS[res].name)); return; }
    speak(S.mixNo(PAINTS[res].name));
    setTimeout(() => { setPicks([]); setResult(null); }, 1600);
  };
  return (
    <div className="stage">
      <Prompt say={S.mix(PAINTS[target.res].name)} show="Mezcla dos colores" />
      <div className="mixrow">
        <span className="blob" style={{ background: PAINTS[target.res].hex }} aria-label={`Color objetivo: ${PAINTS[target.res].name}`} />
        <b className="op">=</b>
        <span className="blob small" style={{ background: picks[0] ? PAINTS[picks[0]].hex : '#fff' }} />
        <b className="op">+</b>
        <span className="blob small" style={{ background: picks[1] ? PAINTS[picks[1]].hex : '#fff' }} />
        <b className="op">→</b>
        <span className="blob" style={{ background: result ? PAINTS[result].hex : '#fff' }} />
      </div>
      <div className="opts">
        {['red', 'yellow', 'blue'].map((k) => (
          <button key={k} className={`opt paint${hint && (k === target.a || k === target.b) ? ' hint' : ''}`} aria-label={PAINTS[k].name} onClick={() => tap(k)}>
            <span className="blob" style={{ background: PAINTS[k].hex }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function Memoria({ level, onSolved }) {
  const pairs = [3, 4, 6][level];
  const [cards] = useState(() => {
    const syms = ['🐶', '🐱', '🐸', '🦊', '🐼', '🦁', '🐮', '🐰'].sort(() => Math.random() - 0.5).slice(0, pairs);
    return [...syms, ...syms].sort(() => Math.random() - 0.5).map((s, i) => ({ id: i, s }));
  });
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const miss = useRef(0);
  const flip = (c) => {
    if (open.length === 2 || open.includes(c.id) || done.includes(c.id)) return;
    sfx.pop();
    const o = [...open, c.id];
    setOpen(o);
    if (o.length < 2) return;
    const [a, b] = o.map((id) => cards[id]);
    if (a.s === b.s) {
      const d = [...done, ...o];
      setTimeout(() => { setDone(d); setOpen([]); sfx.good(); if (d.length === cards.length) onSolved({ clean: miss.current <= pairs, mistakes: miss.current, hints: 0 }); }, 500);
    } else { miss.current++; setTimeout(() => setOpen([]), 900); }
  };
  return (
    <div className="stage">
      <Prompt say={S.memory} show="Encuentra las parejas" />
      <div className={`memory m${pairs}`}>
        {cards.map((c) => {
          const up = open.includes(c.id) || done.includes(c.id);
          return <button key={c.id} className={`card-flip${up ? ' up' : ''}${done.includes(c.id) ? ' ok' : ''}`} aria-label={up ? c.s : 'Carta boca abajo'} onClick={() => flip(c)}>{up ? c.s : '❔'}</button>;
        })}
      </div>
    </div>
  );
}

export function Serie({ level, onSolved }) {
  const r = once(patternRound, level);
  return (
    <Choice say={S.series} show="¿Qué sigue?" onSolved={onSolved}
      subject={<span className="seq">{r.shown.map((s, i) => <i key={i}>{s}</i>)}<i className="q">❓</i></span>}
      options={r.options.map((s) => ({ id: s, label: s, say: null, correct: s === r.answer, view: <span className="oemoji">{s}</span> }))} />
  );
}

export const ACTS = { ...EXTRA_ACTS, encuentra: Encuentra, ubica: Ubica, animales: Animales, banderas: Banderas, manzanas: Manzanas, sumas: Sumas, orden: Orden, epoca: Epoca, planta: Planta, colores: Colores, memoria: Memoria, serie: Serie };
