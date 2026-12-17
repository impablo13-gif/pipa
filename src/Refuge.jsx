import { useState } from 'react';
import { Atelier } from './Atelier.jsx';
import { AnimalCare } from './LabCare.jsx';
import { advanceRefuge, useStore } from './store.js';
import { REFUGE_ID, REFUGE_STEPS } from './journal.js';
import { HomeBtn, Choice, Prompt, go } from './ui.jsx';

const TRAILS = [
  { id: 'pond', icon: '🦆', label: 'Charca con huellas de pato' },
  { id: 'tree', icon: '🐾', label: 'Roble con huellas de conejo', correct: true },
  { id: 'hill', icon: '🐦', label: 'Colina con huellas de pájaro' },
];

export function Refuge({ route }) {
  const { profileId, refuge } = useStore();
  const [following, setFollowing] = useState(false);
  const step = refuge.step;
  const complete = step === REFUGE_STEPS.length;
  if (route === 'cartel' && step === 2) {
    return <Atelier key={profileId} mode="libre" project={{
      id: REFUGE_ID,
      back: '/refugio',
      title: 'El cartel de Nube',
      prompt: 'Dibuja un cartel para que todos sepan que aquí descansa Nube. Puedes dibujar un conejo o poner su nombre.',
      onSaved: (image) => {
        advanceRefuge(step, profileId, image);
        go('/refugio');
      },
    }} />;
  }

  return <main className="page refuge">
    <header className="bar"><HomeBtn /><h1>El refugio de Pipa</h1></header>
    <ol className="refuge-steps" aria-label="Pasos del refugio">
      {REFUGE_STEPS.map((title, index) => <li key={title} aria-current={index === step ? 'step' : undefined}>
        <span aria-hidden="true">{index < step ? '✓' : ['🗺️', '🐰', '🎨'][index]}</span> {title}
      </li>)}
    </ol>
    {step === 0 && <section className="refuge-map" aria-label="Mapa del refugio">
      <Choice
        say="Busca el sendero de Nube. Sus huellas van a saltitos. ¿Qué camino lleva al roble?"
        show="¿Por dónde ha pasado Nube?"
        subject={<div className="trail-map" aria-label="Desde Pipa salen tres caminos: a la charca, al roble y a la colina">
          <div className="trail-start" aria-hidden="true">🦉</div>
          <div className="trails" aria-hidden="true"><span>····</span><span>•• ••</span><span>⋰ ⋰</span></div>
          <div className="trail-landmarks" aria-hidden="true"><span>🌊</span><span>🌳</span><span>⛰️</span></div>
        </div>}
        options={TRAILS.map((trail) => ({ ...trail, say: null, view: <><span className="oemoji" aria-hidden="true">{trail.icon}</span><b>{trail.label}</b></> }))}
        hintText="Mira las huellas que van de dos en dos. El camino del roble es el que sigue Nube."
        onSolved={() => setFollowing(true)}
      />
      {following && <div className="refuge-next">
        <p role="status">¡Encontraste el camino de Nube!</p>
        <button className="btn" onClick={() => advanceRefuge(step, profileId)}>Ir al laboratorio</button>
      </div>}
    </section>}
    {step === 1 && <AnimalCare key={profileId} level={0} roundIndex={0} sessionSeed={0} refuge
      onSolved={() => advanceRefuge(step, profileId)} />}
    {step === 2 && <section className="stage">
      <Prompt say="Nube ya tiene un rincón tranquilo. ¿Qué dibujamos para señalarlo?" />
      <button className="btn" onClick={() => go('/refugio/cartel')}>Abrir el taller</button>
    </section>}
    {complete && <section className="stage refuge-done">
      <h2>¡Nube ya tiene refugio!</h2>
      {refuge.sign && <img className="journal-image" src={refuge.sign} alt="El cartel que dibujaste para Nube" />}
      <p>Seguiste las huellas, preparaste su rincón y dibujaste el cartel.</p>
      <button className="btn" onClick={() => go('/cuaderno/' + REFUGE_ID)}>Guardar este descubrimiento en mi cuaderno</button>
    </section>}
  </main>;
}
