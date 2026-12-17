import { useEffect, useRef, useState } from 'react';
import { useRoundRandom, useRoundRecord } from './roundSession.js';
import { useStore } from './store.js';
import { Choice, Prompt, useTry } from './ui.jsx';
import { challengeRound, CHALLENGE_IDS } from './challenges.js';
import { sfx, speak } from './audio.js';

function Challenge({ id, level, onSolved }) {
  const { settings } = useStore();
  const random = useRoundRandom();
  const [steps] = useState(() => challengeRound(id, level, random, settings.name));
  const [record, setRecord] = useRoundRecord('challenge', { index: 0, clean: true, mistakes: 0, hints: 0 });
  const { index } = record;
  const step = steps[index];
  const next = (result) => {
    const score = { index: index + 1, clean: record.clean && result.clean,
      mistakes: record.mistakes + result.mistakes, hints: record.hints + result.hints };
    if (index + 1 === steps.length) onSolved({ ...score, praise: id === 'primeros-sonidos' ? 'Has encontrado palabras que empiezan igual.' : undefined });
    else setRecord(score);
  };
  return (
    <Choice key={index} hintText={id === 'primeros-sonidos' ? 'Escucha cómo empieza. Busca otra palabra que empiece por ' + step.subject.caption.slice(0, 2) + '.' : undefined} say={step.say} show={step.show} onSolved={next}
      subject={<div className="challenge-picture">
        {step.subject && <span className="challenge-figure" aria-label={step.subject.name}>{step.subject.icon}</span>}
        {step.subject?.caption && <strong>{step.subject.cue && <mark>{step.subject.cue}</mark>}{step.subject.cue ? step.subject.caption.slice(2) : step.subject.caption}</strong>}
        {steps.length > 1 && <small aria-label={'Paso ' + (index + 1) + ' de ' + steps.length}>{index + 1} / {steps.length}</small>}
      </div>}
      options={step.options.map((choice) => ({
        id: choice.id, label: choice.name, correct: choice.id === step.answer, say: null,
        view: choice.count
          ? <span className="count-option">{Array.from({ length: choice.count }, (_, i) => <span key={i} aria-hidden="true">🍓</span>)}</span>
          : <><span className="oemoji" aria-hidden="true">{choice.icon}</span>{typeof choice.id === 'string' && <b>{choice.name}</b>}</>,
      }))} />
  );
}

const NOTES = [
  { icon: '🌙', label: 'Luna', pitch: 392 },
  { icon: '🌼', label: 'Flor', pitch: 494 },
  { icon: '⭐', label: 'Estrella', pitch: 587 },
  { icon: '🐚', label: 'Concha', pitch: 698 },
];

function Echo({ level, onSolved }) {
  const notes = NOTES.slice(0, level + 2);
  const random = useRoundRandom();
  const [pattern] = useState(() => Array.from({ length: [2, 3, 5][level] }, () => Math.floor(random() * notes.length)));
  const [active, setActive] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useRoundRecord('echo-index', 0);
  const [heard, setHeard] = useRoundRecord('echo-heard', false);
  const replayed = useRef(false);
  const timer = useRef([]);
  const { check, hint } = useTry((result) => onSolved({ ...result, clean: result.clean && !replayed.current, hints: result.hints + Number(replayed.current) }));
  useEffect(() => () => timer.current.forEach(clearTimeout), []);

  const play = () => {
    if (playing) return;
    if (heard) replayed.current = true;
    setPlaying(true);
    setIndex(0);
    const interval = [730, 640, 570][level];
    timer.current = pattern.flatMap((note, position) => [
      setTimeout(() => { setActive(note); sfx.note(notes[note].pitch); }, position * interval),
      setTimeout(() => setActive(null), (position + 0.65) * interval),
    ]);
    timer.current.push(setTimeout(() => { setPlaying(false); setHeard(true); speak('Ahora tú.'); }, pattern.length * interval));
  };

  const select = (note) => {
    if (!heard || playing || index >= pattern.length) return;
    const correct = note === pattern[index];
    if (correct && index + 1 < pattern.length) setIndex(index + 1);
    if (check(correct, index + 1 === pattern.length)) sfx.note(notes[note].pitch);
  };

  return <div className="stage">
    <Prompt say="Mira y escucha la secuencia. Después, toca los dibujos en el mismo orden." show="El eco de Pipa" />
    <button className="btn" onClick={play} disabled={playing || index >= pattern.length}>{heard ? 'Repetir ejemplo' : 'Ver y escuchar'}</button>
    <div className="dots echo-dots" aria-label={index + ' de ' + pattern.length + ' sonidos'}>
      {pattern.map((_, i) => <i key={i} className={index > i ? 'on' : ''} />)}
    </div>
    <div className="opts">{notes.map((note, i) => <button key={note.label}
      className={'opt echo-note' + (active === i ? ' yes' : '') + (heard && !playing && hint && pattern[index] === i ? ' hint' : '')}
      aria-label={note.label} disabled={playing || !heard || index >= pattern.length} onClick={() => select(i)}>
      <span className="oemoji" aria-hidden="true">{note.icon}</span>
    </button>)}</div>
  </div>;
}

const PATHS = [
  [
    { icon: '🌿', points: [[50, 156], [215, 83], [385, 156]] },
    { icon: '⛵', points: [[80, 175], [222, 52], [365, 175]] },
    { icon: '🐛', points: [[65, 110], [220, 110], [375, 110]] },
  ],
  [
    { icon: '🏠', points: [[100, 177], [100, 100], [220, 43], [340, 100], [340, 177]] },
    { icon: '🌊', points: [[46, 156], [131, 76], [220, 156], [307, 76], [392, 156]] },
    { icon: '🪁', points: [[220, 41], [345, 109], [220, 177], [95, 109], [220, 41]] },
  ],
  [
    { icon: '⚡', points: [[49, 161], [106, 59], [164, 161], [220, 59], [276, 161], [334, 59], [391, 161]] },
    { icon: '🐌', points: [[55, 144], [104, 49], [229, 42], [350, 60], [382, 160], [264, 189], [172, 138]] },
    { icon: '🛤️', points: [[55, 162], [80, 67], [160, 42], [229, 88], [269, 171], [351, 169], [386, 77]] },
  ],
];

function Trace({ level, onSolved }) {
  const random = useRoundRandom();
  const [puzzle] = useState(() => PATHS[level][Math.floor(random() * PATHS[level].length)]);
  const { points, icon } = puzzle;
  const [index, setIndex] = useRoundRecord('trace-index', 1);
  const { check, hint } = useTry(onSolved);
  const select = (i) => {
    if (index >= points.length || i < index) return;
    if (i === index && i < points.length - 1) setIndex(i + 1);
    check(i === index, i === points.length - 1);
  };
  const path = points.map(([x, y]) => x + ',' + y).join(' ');
  return <div className="stage">
    <Prompt say="Vamos a unir los puntos. Toca el siguiente número para continuar el dibujo." show={'Une los puntos ' + icon} />
    <svg className="trace-board" viewBox="0 0 440 225" role="group" aria-label="Puntos numerados">
      {level < 2 && <polyline points={path} className="trace-guide" />}
      <polyline points={points.slice(0, index).map((p) => p.join(',')).join(' ')} className="trace-line" />
      {points.map(([x, y], i) => {
        if (i === points.length - 1 && x === points[0][0] && y === points[0][1] && index < i) return null;
        return <g key={i} transform={'translate(' + x + ' ' + y + ')'} role="button" aria-label={'Punto ' + (i + 1)}
          tabIndex={i >= index ? 0 : -1} aria-disabled={i < index} className={i < index ? 'passed' : i === index && (hint || level === 0) ? 'next' : ''}
          onClick={() => select(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } }}>
          <circle r="19" /><text textAnchor="middle" dominantBaseline="central">{i + 1}</text>
        </g>;
      })}
    </svg>
  </div>;
}

export const EXTRA_ACTS = {
  ...Object.fromEntries(CHALLENGE_IDS.map((id) => [id, (props) => <Challenge id={id} {...props} />])),
  eco: Echo,
  traza: Trace,
};
