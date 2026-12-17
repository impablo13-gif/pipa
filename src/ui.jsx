import { useEffect, useRef, useState } from 'react';
import { speak, sfx, repeat, useUi } from './audio.js';
import { shuffle } from './gen.js';
import { S } from './say.js';
import { useRoundRecord } from './roundSession.js';

export const go = (p) => { location.hash = p; };

export function HomeBtn({ to = '/' }) {
  return <div className="nav-actions">
    <button className="round-btn" aria-label="Volver" onClick={() => go(to)}>{to === '/' ? '🏠' : '⬅️'}</button>
    {to !== '/' && <button className="chip home-direct" aria-label="Ir a casa" onClick={() => go('/')}>🏠</button>}
  </div>;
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
export function useTry(onSolved, key = 'intentos') {
  const [attempts, setAttempts] = useRoundRecord(key, 0);
  const m = useRef(attempts);
  const hint = attempts >= 2;
  const check = (ok, last = true) => {
    if (ok) {
      sfx.good();
      if (last) onSolved({ clean: m.current === 0, mistakes: m.current, hints: Number(m.current >= 2) });
    } else {
      m.current++;
      sfx.soft();
      setAttempts(m.current);
    }
    return ok;
  };
  return { check, hint, needsExample: () => m.current >= 2 };
}

export function Choice({ say, show, subject, options, onSolved, hintText }) {
  const { check, hint, needsExample } = useTry(onSolved, 'choice:' + say + ':' + options.find((option) => option.correct)?.id);
  const [bad, setBad] = useState(null);
  const [won, setWon] = useState(null);
  const example = options.find((option) => option.correct);
  const guidance = hintText ?? (example ? 'Vamos juntas. Fíjate en «' + example.label + '». Toca la opción que brilla.' : 'Mira la opción que brilla.');
  const tap = (o) => {
    if (won) return;
    if (check(o.correct)) { setWon(o.id); return; }
    setBad(o.id);
    setTimeout(() => setBad(null), 500);
    speak(needsExample() ? guidance : (o.say === null ? S.retry : S.wrong(o.say ?? o.label)));
  };
  return (
    <div className="stage">
      <Prompt say={say} show={show} />
      <div className="subject">{subject}</div>
      {hint && !won && <div className="round-guide" role="status">
        <p>{guidance}</p>
        <button className="chip" onClick={() => speak(guidance)}>Escuchar el ejemplo</button>
      </div>}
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

export function CarmenChar({ className = '', name = 'Carmen' }) {
  return (
    <img className={className} src={import.meta.env.BASE_URL + 'carmen-avatar.png'} alt={'Avatar de ' + name} width="104" height="104" />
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
