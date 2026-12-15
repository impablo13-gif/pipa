import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { hydrate } from './store.js';
import './styles.css';

hydrate().finally(() => createRoot(document.getElementById('root')).render(<App />));

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.error));
}
