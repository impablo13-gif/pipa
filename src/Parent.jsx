import { useEffect, useState } from 'react';
import { localVoices, speak, pickVoice, hasClips } from './audio.js';
import { WORLDS, ACT_INFO } from './content.js';
import { useStore, setSettings, exportAll, importAll, eraseAll } from './store.js';
import { Gate, HomeBtn, go } from './ui.jsx';
import { S } from './say.js';

const NAMES = ['Exploradora (~4 años)', 'Descubridora (~5)', 'Aventurera (~6)'];

export function Parent() {
  const [ok, setOk] = useState(false);
  const [msg, setMsg] = useState('');
  const [confirm, setConfirm] = useState(false);
  const st = useStore();
  const s = st.settings;
  const [, tick] = useState(0);
  useEffect(() => { const f = () => tick((n) => n + 1); speechSynthesis.addEventListener?.('voiceschanged', f); return () => speechSynthesis.removeEventListener?.('voiceschanged', f); }, []);
  const voices = localVoices();
  if (!ok) return <Gate onOk={() => setOk(true)} onCancel={() => go('/')} />;

  const doExport = async () => {
    const url = URL.createObjectURL(new Blob([await exportAll()], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `pipa-copia-${new Date().toISOString().slice(0, 10)}.json` });
    a.click(); URL.revokeObjectURL(url);
    setMsg('Copia exportada. Guárdala en un lugar seguro: contiene sus dibujos.');
  };
  const doImport = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { await importAll(await f.text()); setMsg('Copia restaurada.'); } catch (err) { setMsg(`No se pudo restaurar: ${err.message}`); }
    e.target.value = '';
  };

  return (
    <main className="page parent">
      <header className="bar"><HomeBtn /><h1>Zona para adultos</h1></header>
      <section className="card">
        <h2>Preferencias</h2>
        <label>Nombre de la niña <input value={s.name} maxLength={20} onChange={(e) => setSettings({ name: e.target.value })} aria-label="Nombre" /></label>
        <p className="note">Solo se guarda en este dispositivo y se usa para saludarla («¡Hola, {s.name || 'Carmen'}!»).</p>
        <label><input type="checkbox" checked={s.voice} onChange={(e) => setSettings({ voice: e.target.checked })} /> Voz que lee las instrucciones</label>
        <label><input type="checkbox" checked={s.sound} onChange={(e) => setSettings({ sound: e.target.checked })} /> Sonidos de juego</label>
        {hasClips() && <label><input type="checkbox" checked={s.recorded} onChange={(e) => setSettings({ recorded: e.target.checked })} /> Usar la voz grabada de Pipa</label>}
        <label>Voz del sistema{' '}
          <select value={s.voiceName} onChange={(e) => setSettings({ voiceName: e.target.value })}>
            <option value="">Automática{pickVoice() ? ` (${pickVoice().name})` : ''}</option>
            {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
          </select>
          <button className="btn ghost" onClick={() => speak(S.welcome(s.name || 'Carmen'))}>🔊 Probar</button>
        </label>
        {!voices.length && <p className="note">Este dispositivo no tiene voz en español instalada: Pipa funcionará con texto y sonidos. En Windows: Configuración → Hora e idioma → Voz → Agregar voces.</p>}
        <p className="note">Solo se ofrecen voces instaladas en el dispositivo; las «en línea» no se usan porque enviarían el texto a un servidor. Para una voz más natural, añade una voz española en los ajustes del sistema.</p>
        <label>Volumen <input type="range" min="0" max="1" step="0.1" value={s.volume} onChange={(e) => setSettings({ volume: Number(e.target.value) })} /></label>
        <label>Dificultad{' '}
          <select value={String(s.difficulty)} onChange={(e) => setSettings({ difficulty: e.target.value === 'auto' ? 'auto' : Number(e.target.value) })}>
            <option value="auto">Automática (según cómo juega)</option>
            {NAMES.map((n, i) => <option key={n} value={i}>Fija: {n}</option>)}
          </select>
        </label>
      </section>
      <section className="card">
        <h2>Progreso</h2>
        <p>⭐ {st.stars} estrellas. El nivel es solo una referencia de juego, no un diagnóstico.</p>
        <table><thead><tr><th>Actividad</th><th>Rondas</th><th>Sin ayuda</th><th>Nivel</th></tr></thead>
          <tbody>{WORLDS.flatMap((w) => w.acts).filter((a) => st.acts[a]).map((a) => (
            <tr key={a}><td>{ACT_INFO[a][1]} {ACT_INFO[a][0]}</td><td>{st.acts[a].rounds}</td><td>{st.acts[a].clean}</td><td>{NAMES[st.acts[a].level].split(' ')[0]}</td></tr>
          ))}</tbody></table>
        {!Object.keys(st.acts).length && <p>Aún no hay actividad registrada.</p>}
      </section>
      <section className="card">
        <h2>Datos y privacidad</h2>
        <p>Todo se guarda solo en este dispositivo. No hay cuentas, anuncios, rastreadores, chat ni enlaces externos, y los dibujos nunca se envían a ningún servidor.</p>
        <div className="row">
          <button className="btn" onClick={doExport}>Exportar copia</button>
          <label className="btn ghost">Restaurar copia<input type="file" accept="application/json" hidden onChange={doImport} /></label>
          {!confirm ? <button className="btn danger" onClick={() => setConfirm(true)}>Borrar todo…</button>
            : <button className="btn danger" onClick={async () => { await eraseAll(); setConfirm(false); setMsg('Todos los datos se han borrado.'); }}>Sí, borrar dibujos y progreso</button>}
        </div>
        {msg && <p role="status">{msg}</p>}
      </section>
    </main>
  );
}
