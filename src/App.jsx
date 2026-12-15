import { useEffect, useState } from 'react';
import { Home, World, Activity, Album } from './Screens.jsx';
import { Atelier, Gallery } from './Atelier.jsx';
import { Parent } from './Parent.jsx';
import { Atlas, Linea } from './Atlas.jsx';
import { Story } from './Stories.jsx';
import { STORIES } from './stories.js';

export default function App() {
  const [h, setH] = useState(location.hash.slice(1) || '/');
  useEffect(() => {
    const f = () => { setH(location.hash.slice(1) || '/'); window.speechSynthesis?.cancel(); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const [, a, b] = h.split('/');
  if (a === 'w') return <World id={b} />;
  if (a === 'a') {
    if (b === 'libre' || b === 'colorear') return <Atelier mode={b} />;
    if (b === 'atlas') return <Atlas />;
    if (b === 'linea') return <Linea />;
    if (STORIES.some((s) => s.id === b)) return <Story id={b} />;
    return <Activity id={b} />;
  }
  if (a === 'album') return <Album />;
  if (a === 'gallery') return <Gallery />;
  if (a === 'parent') return <Parent />;
  return <Home />;
}
