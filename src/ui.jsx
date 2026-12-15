import { useEffect, useRef, useState } from 'react';
import { speak, sfx, repeat, useUi } from './audio.js';
import { shuffle } from './gen.js';
import { S } from './say.js';

export const go = (p) => { location.hash = p; };

export function HomeBtn({ to = '/' }) {
  return <button className="round-btn" aria-label="Volver" onClick={() => go(to)}>{to === '/' ? '🏠' : '⬅️'}</button>;
}

// Frase hablada + botón para repetirla. Texto corto para quien ya lee.
export function Prompt({ say, show }) {
  useEffect(() => { speak(say); }, [say]);
  return (
    <button className="prompt" onClick={() => speak(say)} aria-label={`Escuchar otra vez: ${say}`}>
      <span className="spk" aria-hidden="true">🔊</span>
      <span>{show ?? say}</span>
    </button>
  );
}

// Errores sin penalización: 1º intento fallido = aviso suave; desde el 2º aparece una pista visual.
export function useTry(onSolved) {
  const m = useRef(0);
  const used = useRef(false);
  const [hint, setHint] = useState(false);
  const check = (ok, last = true) => {
    if (ok) {
      sfx.good();
      if (last) onSolved({ clean: m.current === 0 && !used.current, mistakes: m.current, hints: used.current ? 1 : 0 });
    } else {
      m.current++;
      sfx.soft();
      if (m.current >= 2) { used.current = true; setHint(true); }
    }
    return ok;
  };
  return { check, hint };
}

export function Choice({ say, show, subject, options, onSolved }) {
  const { check, hint } = useTry(onSolved);
  const [bad, setBad] = useState(null);
  const [won, setWon] = useState(null);
  const tap = (o) => {
    if (won) return;
    if (check(o.correct)) { setWon(o.id); return; }
    setBad(o.id);
    setTimeout(() => setBad(null), 500);
    speak(o.say === null ? S.retry : S.wrong(o.say ?? o.label));
  };
  return (
    <div className="stage">
      <Prompt say={say} show={show} />
      <div className="subject">{subject}</div>
      <div className="opts">
        {options.map((o) => (
          <button key={o.id} className={`opt${bad === o.id ? ' nope' : ''}${hint && o.correct ? ' hint' : ''}${won === o.id ? ' yes' : ''}`}
            style={o.color ? { background: o.color } : undefined} aria-label={o.label} onClick={() => tap(o)}>
            {o.view}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Flag({ f }) {
  const W = 150, H = 100;
  let body;
  if (f.t === 'circle') body = <><rect width={W} height={H} fill="#fff" /><circle cx="75" cy="50" r="28" fill="#bc002d" /></>;
  else if (f.t === 'galicia') body = <><rect width={W} height={H} fill="#fff" /><polygon points="0,0 32,0 150,68 150,100 118,100 0,32" fill="#1e88d0" /></>;
  else if (f.t === 'gb') body = <><rect width={W} height={H} fill="#012169" /><path d="M0 0L150 100M150 0L0 100" stroke="#fff" strokeWidth="18" /><path d="M0 0L150 100M150 0L0 100" stroke="#c8102e" strokeWidth="7" /><path d="M75 0V100M0 50H150" stroke="#fff" strokeWidth="30" /><path d="M75 0V100M0 50H150" stroke="#c8102e" strokeWidth="18" /></>;
  else if (f.t === 'br') body = <><rect width={W} height={H} fill="#009c3b" /><polygon points="75,10 140,50 75,90 10,50" fill="#ffdf00" /><circle cx="75" cy="50" r="22" fill="#002776" /></>;
  else if (f.t === 'cn') {
    const star = (cx, cy, o, i) => Array.from({ length: 10 }, (_, k) => { const a = (k * Math.PI) / 5 - Math.PI / 2, r = k % 2 ? i : o; return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; }).join(' ');
    body = <><rect width={W} height={H} fill="#de2910" /><polygon points={star(28, 28, 16, 6.5)} fill="#ffde00" />{[[58, 10], [68, 22], [68, 38], [58, 50]].map(([x, y]) => <polygon key={x + y} points={star(x, y, 5, 2)} fill="#ffde00" />)}</>;
  } else {
    const w = f.w ?? f.c.map(() => 1);
    const tot = w.reduce((a, b) => a + b);
    let acc = 0;
    body = f.c.map((c, i) => {
      const a = acc / tot; acc += w[i];
      const s = w[i] / tot;
      return f.t === 'h' ? <rect key={i} x="0" y={a * H} width={W} height={s * H + 0.5} fill={c} /> : <rect key={i} x={a * W} y="0" width={s * W + 0.5} height={H} fill={c} />;
    });
  }
  return <svg className="flag" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bandera de ${f.name}`}>{body}{f.e && <text x="75" y="64" textAnchor="middle" fontSize="38">{f.e}</text>}<rect width={W} height={H} fill="none" stroke="#0002" strokeWidth="3" /></svg>;
}

export function CarmenChar({ className = '' }) {
  return (
    <svg className={`char carmen ${className}`} viewBox="0 0 120 160" role="img" aria-label="Carmen">
      <circle cx="22" cy="72" r="14" fill="#6b4226" /><circle cx="98" cy="72" r="14" fill="#6b4226" />
      <circle cx="22" cy="58" r="6" fill="#ff8fab" /><circle cx="98" cy="58" r="6" fill="#ff8fab" />
      <circle cx="60" cy="56" r="38" fill="#6b4226" />
      <path d="M28 150Q30 102 60 100Q90 102 92 150Z" fill="#ff8fab" />
      <rect x="52" y="86" width="16" height="16" rx="6" fill="#ffe0c2" />
      <circle cx="60" cy="60" r="30" fill="#ffe0c2" />
      <path d="M30 52Q60 14 90 52Q60 36 30 52Z" fill="#6b4226" />
      <g className="eyes"><circle cx="49" cy="62" r="3.6" fill="#3b3552" /><circle cx="71" cy="62" r="3.6" fill="#3b3552" /></g>
      <circle cx="41" cy="72" r="5" fill="#ff8fab" opacity=".55" /><circle cx="79" cy="72" r="5" fill="#ff8fab" opacity=".55" />
      <path d="M52 73Q60 81 68 73" stroke="#3b3552" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <ellipse cx="26" cy="128" rx="9" ry="14" fill="#ffe0c2" transform="rotate(12 26 128)" /><ellipse cx="94" cy="128" rx="9" ry="14" fill="#ffe0c2" transform="rotate(-12 94 128)" />
    </svg>
  );
}

export function PipaChar({ className = '', onClick }) {
  return (
    <svg className={`char pipa ${className}`} viewBox="0 0 100 110" role="img" aria-label="Pipa, el búho" onClick={onClick}>
      <path d="M22 26L30 10L42 24Z" fill="#a994ff" /><path d="M78 26L70 10L58 24Z" fill="#a994ff" />
      <ellipse cx="50" cy="62" rx="38" ry="42" fill="#b9a7ff" /><ellipse cx="50" cy="74" rx="24" ry="28" fill="#efe7ff" />
      <circle cx="35" cy="48" r="14" fill="#fff" /><circle cx="65" cy="48" r="14" fill="#fff" />
      <g className="eyes"><circle cx="37" cy="49" r="6.5" fill="#3b3552" /><circle cx="63" cy="49" r="6.5" fill="#3b3552" />
        <circle cx="39" cy="46.5" r="2" fill="#fff" /><circle cx="65" cy="46.5" r="2" fill="#fff" /></g>
      <path className="beak" d="M44 58L56 58L50 69Z" fill="#ffb347" />
      <path className="wing l" d="M14 66Q4 84 20 96Q22 78 22 66Z" fill="#a994ff" /><path className="wing r" d="M86 66Q96 84 80 96Q78 78 78 66Z" fill="#a994ff" />
      <path d="M38 102l-4 7M44 103l-2 7M62 102l4 7M56 103l2 7" stroke="#ffb347" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Pipa integrada: mueve el pico al hablar, salta al acertar, ladea la cabeza al fallar; al tocarla repite lo último.
export function Pipa({ className = '', onClick = repeat, label = 'Pipa: escuchar otra vez' }) {
  const { speaking, mood } = useUi();
  return (
    <button className={`pipa-btn ${className}`} aria-label={label} onClick={onClick}>
      <PipaChar className={`${speaking ? 'talk' : ''} ${mood}`} />
    </button>
  );
}

// Comprobación para adultos: multiplicación que una niña de 4-6 años no resuelve.
export function Gate({ onOk, onCancel, why = 'Zona para adultos' }) {
  const [q] = useState(() => { const [a, b] = shuffle([6, 7, 8, 9]).slice(0, 2); return { a, b }; });
  const [v, setV] = useState('');
  const [err, setErr] = useState(false);
  const submit = (e) => { e.preventDefault(); if (Number(v) === q.a * q.b) onOk(); else { setErr(true); setV(''); } };
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={why}>
      <form className="card gate" onSubmit={submit}>
        <h2>🔒 {why}</h2>
        <p>Para continuar, resuelve: <b>{q.a} × {q.b}</b></p>
        <input autoFocus inputMode="numeric" pattern="[0-9]*" value={v} onChange={(e) => { setV(e.target.value); setErr(false); }} aria-label="Respuesta" />
        {err && <p role="alert" className="err">Respuesta incorrecta. Inténtalo de nuevo.</p>}
        <div className="row"><button type="button" className="btn ghost" onClick={onCancel}>Cancelar</button><button className="btn">Entrar</button></div>
      </form>
    </div>
  );
}
