import { useState } from 'react';
import { careCase } from './labCare.js';
import { Prompt, useTry } from './ui.jsx';
import { speak } from './audio.js';
import { useStore, careVisit } from './store.js';
import { useRoundRecord } from './roundSession.js';

function Care({ kind, level, roundIndex, sessionSeed, variant, onSolved, refuge = false }) {
  const [index, setIndex] = useRoundRecord('care-step', 0);
  const [helped, setHelped] = useRoundRecord('care-helped', false);
  const { careVisits } = useStore();
  const firstRabbit = refuge || (variant === 'nube-rincon' && roundIndex === 0);
  const [scene] = useState(() => firstRabbit
    ? careCase('animal', 0, 0, 0, 'nube')
    : careCase(kind, level, roundIndex, sessionSeed, variant === 'nube-rincon' ? 'nube' : variant, careVisits));
  const step = scene.steps[index];
  const last = index + 1 === scene.steps.length;
  const { check, hint, needsExample } = useTry(onSolved);
  const example = step.options.find((action) => action.id === step.answer).label;

  function choose(action) {
    if (helped) return;
    if (check(action === step.answer, false)) {
      setHelped(true);
      speak(step.feedback);
    } else {
      if (needsExample()) speak('Fíjate en «' + example + '».');
      else speak('Mira lo que está pasando y prueba otra cosa.');
    }
  }

  return <div className="stage care-stage">
    <Prompt say={step.clue + ' ¿Qué podemos hacer?'} show={step.clue} />
    <div className="care-scene">
      <span className="care-subject" aria-hidden="true">{scene.icon}</span>
      <div>
        <h2>{scene.name}</h2>
        <span className="care-state" aria-hidden="true">{helped ? step.result : step.scene}</span>
        {scene.steps.length > 1 && <small>Paso {index + 1} de {scene.steps.length}</small>}
      </div>
    </div>
    {helped && <p className="care-feedback" role="status">{step.feedback}</p>}
    {hint && !helped && <p className="round-guide" role="status">Vamos juntas. Fíjate en «{example}».</p>}
    {helped
      ? <button className="btn" onClick={() => {
        if (last) { if (scene.id) careVisit(scene.id); check(true); }
        else { setIndex(index + 1); setHelped(false); }
      }}>{last ? 'Terminar cuidado' : 'Siguiente cuidado →'}</button>
      : <div className="opts" aria-label="Qué podemos hacer">{step.options.map((action) => (
        <button key={action.id} disabled={helped} className={'opt care-action' + (hint && action.id === step.answer ? ' hint' : '')}
          onClick={() => choose(action.id)}>
          <span className="oemoji" aria-hidden="true">{action.icon}</span><b>{action.label}</b>
        </button>
      ))}</div>}
  </div>;
}

export const PlantCare = (props) => <Care kind="plant" {...props} />;
export const AnimalCare = (props) => <Care kind="animal" {...props} />;
