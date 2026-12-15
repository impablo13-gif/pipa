import { useEffect, useState } from 'react';
import { Home, World, Activity, Album } from './Screens.jsx';
import { Atelier, Gallery } from './Atelier.jsx';
import { Parent } from './Parent.jsx';
import { Atlas, Linea } from './Atlas.jsx';
import { Story } from './Stories.jsx';
import { stopSpeech } from './audio.js';
import { ACT_INFO } from './content.js';
import { useStore, rememberActivity } from './store.js';
import { STORIES } from './stories.js';

export default function App() {
  const [h, setH] = useState(location.hash.slice(1) || '/');
  useEffect(() => {
    const f = () => { stopSpeech(); setH(location.hash.slice(1) || '/'); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const [, a, b, variant] = h.split('/');
  const { settings } = useStore();
  useEffect(() => {
    document.documentElement.dataset.motion = settings.reduceMotion ? 'reduced' : 'system';
  }, [settings.reduceMotion]);
  useEffect(() => {
    if (a === 'a' && Object.hasOwn(ACT_INFO, b)) rememberActivity(b);
  }, [a, b]);
  if (a === 'w') return <World id={b} />;
  if (a === 'a') {
    if (b === 'libre' || b === 'colorear') return <Atelier key={b} mode={b} />;
    if (b === 'atlas') return <Atlas />;
    if (b === 'linea') return <Linea />;
    if (STORIES.some((s) => s.id === b)) return <Story key={b} id={b} />;
    return <Activity key={b + ':' + (variant ?? '')} id={b} variant={variant} />;
  }
  if (a === 'album') return <Album />;
  if (a === 'gallery') return <Gallery />;
  if (a === 'parent') return <Parent />;
  return <Home />;
}
