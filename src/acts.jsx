// Las 10 actividades de rondas (las 2 del Atelier están en Atelier.jsx).
import { useRef, useState } from 'react';
import { Choice, Flag, Prompt, useTry } from './ui.jsx';
import { speak, sfx } from './audio.js';
import { MEMORY_SYMS, PAINTS, WORDS } from './content.js';
import { S } from './say.js';
import { AnimalCare, PlantCare } from './LabCare.jsx';
import { Expedition, FloatLab, RhythmPlay, ShadowLab, Together, WaterMaterials } from './Playgrounds.jsx';
import { useRoundRandom, useRoundRecord } from './roundSession.js';
import { EXTRA_ACTS } from './ExtraGames.jsx';
import { Ubica, Encuentra } from './Atlas.jsx';
import { shuffle, animalRound, flagRound, sumRound, patternRound, colorRound, mixOf, eraOrderRound, eraClueRound, appleRound } from './gen.js';

const useOnce = (f, level) => { const random = useRoundRandom(); return useState(() => f(level, random))[0]; };

export function Animales({ level, onSolved }) {
  const r = useOnce(animalRound, level);
  return (
    <Choice say={S.animalQ(r.animal)} show="¿Dónde vive?" onSolved={onSolved}
      subject={<span className="big">{r.animal.emoji}</span>}
      options={r.options.map((c) => ({ id: c.id, label: c.name, color: c.color, correct: c === r.right, view: <><span className="oemoji">{c.emoji}</span><b>{c.name}</b></> }))} />
  );
}

export function Banderas({ level, onSolved }) {
  const r = useOnce(flagRound, level);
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
  const r = useOnce(sumRound, level);
  const random = useRoundRandom();
  const [sym] = useState(() => ITEMS[Math.floor(random() * ITEMS.length)]);
  return (
    <Choice say={S.sumQ(r.op, r.a, r.b)} show={r.op === '+' ? `${r.a} + ${r.b}` : `${r.a} − ${r.b}`} onSolved={onSolved}
      subject={r.op === '+' ? <><Group n={r.a} sym={sym} /><b className="op">+</b><Group n={r.b} sym={sym} /></> : <Group n={r.a} sym={sym} gone={r.b} />}
      options={r.options.map((n) => ({ id: n, label: WORDS[n], correct: n === r.answer, view: <span className="digit">{n}</span> }))} />
  );
}

export function Manzanas({ level, onSolved }) {
  const n = useOnce(appleRound, level);
  const basket = useRef(null);
  const bad = useRef(0);
  const [taken, setTaken] = useRoundRecord('apples', []);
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
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setDrag({ i, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0 }); }} onClick={(event) => { if (event.detail === 0) put(i); }}>🍎</button>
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
  const r = useOnce(eraOrderRound, level);
  const [placed, setPlaced] = useRoundRecord('eras', []);
  const [bad, setBad] = useState(null);
  const { check, hint } = useTry(onSolved);
  const next = r.order[placed.length];
  const tap = (c) => {
    if (placed.includes(c.id) || placed.length === r.order.length) return;
    if (check(c === next, placed.length + 1 === r.order.length)) { setPlaced([...placed, c.id]); speak(c.name); }
    else { setBad(c.id); setTimeout(() => setBad(null), 500); speak(S.orderWrong); }
  };
  return (
    <div className="stage">
      <Prompt say={S.order} show="⏳ Del más antiguo al más nuevo" />
      <div className="timeline">
        {r.order.map((c, i) => <div key={c.id} className={`tl${placed[i] ? ' filled' : ''}`}>{placed[i] ? r.order[i].emoji : i + 1}</div>)}
      </div>
      <div className="opts">
        {r.cards.filter((c) => !placed.includes(c.id)).map((c) => (
          <button key={c.id} className={`opt${bad === c.id ? ' nope' : ''}${hint && c === next ? ' hint' : ''}`} onClick={() => tap(c)}>
            <span className="oemoji">{c.emoji}</span><b>{c.name}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Epoca({ level, onSolved }) {
  const r = useOnce(eraClueRound, level);
  return (
    <Choice say={S.eraQ(r.right)} show={r.right.clue} onSolved={onSolved}
      subject={<span className="big">❓</span>}
      options={r.options.map((e) => ({ id: e.id, label: e.name, correct: e === r.right, view: <><span className="oemoji">{e.emoji}</span><b>{e.name}</b></> }))} />
  );
}

const blob = (k, extra = '') => <span className={`blob ${extra}`} style={{ background: PAINTS[k].hex }} />;
const colorOpts = (keys, answer) => keys.map((k) => ({ id: k, label: PAINTS[k].name, correct: k === answer, view: blob(k) }));
let lastColorMode;
let recentColors = [];

// Cuatro juegos de color: hacer un color, ver qué sale, qué color falta y de qué color es algo.
export function Colores({ level, onSolved }) {
  const random = useRoundRandom();
  const [r] = useState(() => { const x = colorRound(level, random, lastColorMode, recentColors); lastColorMode = x.mode; recentColors = [x.res ?? x.answer, ...recentColors].slice(0, 3); return x; });
  const N = (k) => PAINTS[k].name;
  if (r.mode === 'resultado') return <Choice say={S.mixResult(N(r.a), N(r.b))} show="¿Qué color sale?" onSolved={onSolved}
    subject={<span className="mixrow">{blob(r.a)}<b className="op">+</b>{blob(r.b)}<b className="op">=</b><b className="op">❓</b></span>}
    options={colorOpts(r.options, r.answer)} />;
  if (r.mode === 'falta') return <Choice say={S.mixMissing(N(r.a), N(r.res))} show="¿Qué color falta?" onSolved={onSolved}
    subject={<span className="mixrow">{blob(r.a)}<b className="op">+</b><b className="op">❓</b><b className="op">=</b>{blob(r.res)}</span>}
    options={colorOpts(r.options, r.answer)} />;
  if (r.mode === 'objeto') return <Choice say={S.colorOf(r.thing.say)} show={`¿De qué color es ${r.thing.say}?`} onSolved={onSolved}
    subject={<span className="big">{r.thing.emoji}</span>} options={colorOpts(r.options, r.answer)} />;
  return <MezclaLibre r={r} onSolved={onSolved} />;
}

function MezclaLibre({ r, onSolved }) {
  const [picks, setPicks] = useState([]);
  const [result, setResult] = useState(null);
  const { check, hint } = useTry(onSolved);
  const tap = (k) => {
    if (result || picks.includes(k)) return;
    const p = [...picks, k];
    setPicks(p); sfx.pop();
    if (p.length < 2) return;
    const res = mixOf(p[0], p[1]) ?? 'none';
    setResult(res);
    if (check(res === r.res)) { speak(S.mixOk(PAINTS[p[0]].name, PAINTS[p[1]].name, PAINTS[res].name)); return; }
    speak(res === 'none' ? S.mixNone : S.mixNo(PAINTS[res].name));
    setTimeout(() => { setPicks([]); setResult(null); }, 1600);
  };
  return (
    <div className="stage">
      <Prompt say={S.mix(PAINTS[r.res].name)} show="Mezcla dos colores" />
      <div className="mixrow">
        <span className="blob" style={{ background: PAINTS[r.res].hex }} aria-label={`Color objetivo: ${PAINTS[r.res].name}`} />
        <b className="op">=</b>
        <span className="blob small" style={{ background: picks[0] ? PAINTS[picks[0]].hex : '#fff' }} />
        <b className="op">+</b>
        <span className="blob small" style={{ background: picks[1] ? PAINTS[picks[1]].hex : '#fff' }} />
        <b className="op">→</b>
        <span className="blob" style={{ background: result ? (PAINTS[result]?.hex ?? '#d9d2c5') : '#fff' }} />
      </div>
      <div className="opts">
        {r.palette.map((k) => (
          <button key={k} className={`opt paint${hint && (k === r.a || k === r.b) ? ' hint' : ''}`} aria-label={PAINTS[k].name} onClick={() => tap(k)}>
            <span className="blob" style={{ background: PAINTS[k].hex }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function Memoria({ level, onSolved }) {
  const random = useRoundRandom();
  const pairs = [3, 4, 6][level];
  const [cards] = useState(() => {
    const syms = shuffle(MEMORY_SYMS, random).slice(0, pairs);
    return shuffle([...syms, ...syms], random).map((s, i) => ({ id: i, s }));
  });
  const [open, setOpen] = useState([]);
  const [done, setDone] = useRoundRecord('memory-pairs', []);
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
      setTimeout(() => { if (d.length < cards.length) setDone(d); setOpen([]); sfx.good(); if (d.length === cards.length) onSolved({ clean: miss.current <= pairs, mistakes: miss.current, hints: 0 }); }, 500);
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
  const r = useOnce(patternRound, level);
  return (
    <Choice say={S.series} show="¿Qué sigue?" onSolved={onSolved}
      subject={<span className="seq">{r.shown.map((s, i) => <i key={i}>{s}</i>)}<i className="q">❓</i></span>}
      options={r.options.map((s) => ({ id: s, label: s, say: null, correct: s === r.answer, view: <span className="oemoji">{s}</span> }))} />
  );
}

export const ACTS = { ...EXTRA_ACTS, expedicion: Expedition, flota: FloatLab, absorbe: WaterMaterials, sombras: ShadowLab, ritmos: RhythmPlay, 'jugar-juntos': Together, encuentra: Encuentra, ubica: Ubica, animales: Animales, banderas: Banderas, manzanas: Manzanas, sumas: Sumas, orden: Orden, epoca: Epoca, planta: PlantCare, cuidados: AnimalCare, colores: Colores, memoria: Memoria, serie: Serie };
