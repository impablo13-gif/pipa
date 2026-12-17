import { useEffect, useRef, useState } from 'react';
import { HomeBtn, Prompt, Gate, go } from './ui.jsx';
import { award, saveDrawing, listDrawings, deleteDrawing, useStore, saveDraft, toggleTemplate } from './store.js';
import { speak, sfx } from './audio.js';
import { Favorite } from './HomeChoices.jsx';
import { S } from './say.js';
import { CATS, DRAWINGS, DRAWING_DETAILS, drawingDetail, drawOutline, floodFill } from './drawings.js';

const W = 1200, H = 800;
const COLORS = ['#3b3552', '#ff6b6b', '#ff9f45', '#ffd93d', '#5bc97a', '#4d96ff', '#9b6bff', '#ff8fab', '#8d5a3b', '#ffffff', '#b5ead7', '#7fdbff', '#c3a6ff', '#f4a261', '#2a9d8f', '#bdbdbd'];
const COLOR_NAMES = ['Tinta', 'Rojo', 'Naranja', 'Amarillo', 'Verde', 'Azul', 'Violeta', 'Rosa', 'Marrón', 'Blanco', 'Menta', 'Celeste', 'Lila', 'Melocotón', 'Verde azulado', 'Gris'];
const SIZES = [6, 16, 34];
const FILL = ['fill', '🪣', 'Rellenar'];
const TOOLS = [['pencil', '✏️', 'Lápiz'], ['marker', '🖊️', 'Rotulador'], ['brush', '🖌️', 'Pincel'], ['eraser', '🧽', 'Goma'], ['stamp', '⭐', 'Sellos']];
const STAMPS = ['⭐', '❤️', '●', '■', '▲', '🐶', '🐱', '🦋', '🌈', '🌸', '🐟', '🏠'];



function paint(g, o) {
  if (o.t === 'clear') { g.clearRect(0, 0, W, H); return; }
  g.save();
  if (o.t === 'fill' || o.t === 'restore') g.drawImage(o.img, 0, 0);
  else if (o.t === 'stroke') {
    g.lineCap = g.lineJoin = 'round'; g.lineWidth = o.w;
    if (o.tool === 'eraser') g.globalCompositeOperation = 'destination-out';
    else { g.strokeStyle = o.c; if (o.tool === 'brush') { g.globalAlpha = 0.6; g.shadowBlur = o.w / 2; g.shadowColor = o.c; } }
    g.beginPath();
    o.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (o.p.length === 1) g.lineTo(o.p[0][0] + 0.01, o.p[0][1]);
    g.stroke();
  } else {
    const s = o.w * 3;
    g.fillStyle = o.c; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (o.k === '●') { g.beginPath(); g.arc(o.x, o.y, s / 2, 0, 7); g.fill(); }
    else if (o.k === '■') g.fillRect(o.x - s / 2, o.y - s / 2, s, s);
    else if (o.k === '▲') { g.beginPath(); g.moveTo(o.x, o.y - s / 2); g.lineTo(o.x + s / 2, o.y + s / 2); g.lineTo(o.x - s / 2, o.y + s / 2); g.fill(); }
    else { g.font = `${s}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`; g.fillText(o.k, o.x, o.y); }
  }
  g.restore();
}

function Thumb({ d, on, pick }) {
  const ref = useRef();
  useEffect(() => { const g = ref.current.getContext('2d'); g.clearRect(0, 0, 240, 160); g.save(); g.scale(0.2, 0.2); drawOutline(g, d.id, 16); g.restore(); }, [d.id]);
  return <button className={`thumbd${on ? ' on' : ''}`} aria-label={d.name} onClick={pick}><canvas ref={ref} width={240} height={160} /><span>{d.name}</span></button>;
}

export function Atelier({ mode, variant, project }) {
  const color = mode === 'colorear';
  const { drafts: persistedDrafts, profileId, favoriteTemplates } = useStore();
  const draftKey = project?.id ?? mode;
  const initialDraft = useRef(persistedDrafts[draftKey]);
  const [tool, setTool] = useState(color ? 'fill' : 'marker');
  const toolList = [FILL, ...TOOLS];
  const [cat, setCat] = useState('escenas');
  const [detail, setDetail] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [pick, setPick] = useState(false);
  const [col, setCol] = useState(COLORS[1]);
  const [size, setSize] = useState(1);
  const [stamp, setStamp] = useState('⭐');
  const [tpl, setTpl] = useState(() => variant === 'personal' ? 'personal' : initialDraft.current?.template ?? 'bosque-pipa');
  const [n, setN] = useState(0);
  const [canRedo, setCanRedo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const bgRef = useRef(), drawRef = useRef(), outRef = useRef();
  const ops = useRef([]);
  const cur = useRef(null);
  const redoOps = useRef([]);
  const drafts = useRef(new Map());
  const saved = useRef(null);
  const draftDirty = useRef(false);

  function record(operation) {
    ops.current.push(operation);
    draftDirty.current = true;
    redoOps.current = [];
    setCanRedo(false);
  }

  const redraw = () => { const g = drawRef.current.getContext('2d'); g.clearRect(0, 0, W, H); ops.current.forEach((o) => paint(g, o)); setN(ops.current.length); };
  useEffect(() => { const g = bgRef.current.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }, []); // hoja en blanco
  useEffect(() => {
    const g = outRef.current.getContext('2d');
    g.clearRect(0, 0, W, H);
    if (!color) return;
    if (tpl !== 'personal') { drawOutline(g, tpl); return; }
    const source = persistedDrafts['mi-lamina']?.data;
    if (!source) return;
    let active = true;
    const image = new Image();
    image.onload = () => { if (active) g.drawImage(image, 0, 0); };
    image.src = source;
    return () => { active = false; };
  }, [color, tpl, persistedDrafts['mi-lamina']]);

  useEffect(() => {
    const data = initialDraft.current?.data;
    if (!data || variant === 'personal') return;
    let active = true;
    const image = new Image();
    image.onload = () => {
      if (!active || draftDirty.current) return;
      ops.current = [{ t: 'restore', img: image }];
      redraw();
    };
    image.src = data;
    return () => { active = false; };
  }, []);
  const persistDraft = (template = tpl) => {
    if (!draftDirty.current || !drawRef.current) return;
    saveDraft(draftKey, drawRef.current.toDataURL(), template, profileId);
  };

  const pt = (e) => { const r = drawRef.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = pt(e);
    if (tool === 'fill') {
      const rgb = [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
      let walls = outRef.current; // colorear: la línea del dibujo; lienzo libre: lo que ha trazado ella (sin rellenos)
      if (!color) { walls = document.createElement('canvas'); walls.width = W; walls.height = H; const wg = walls.getContext('2d'); ops.current.forEach((o) => o.t !== 'fill' && paint(wg, o)); }
      const img = floodFill(walls.getContext('2d').getImageData(0, 0, W, H).data, W, H, x, y, rgb);
      if (img) { record({ t: 'fill', img }); sfx.pop(); redraw(); persistDraft(); }
      return;
    }
    if (tool === 'stamp') { record({ t: 'stamp', k: stamp, x, y, w: SIZES[size], c: col }); sfx.pop(); redraw(); persistDraft(); return; }
    cur.current = { t: 'stroke', tool, c: col, w: tool === 'eraser' ? SIZES[size] * 1.6 : SIZES[size] * (tool === 'pencil' ? 0.5 : 1), p: [[x, y]] };
    record(cur.current);
    redraw();
  };
  const move = (e) => {
    if (!cur.current) return;
    const co = e.nativeEvent.getCoalescedEvents?.();
    const ev = co?.length ? co : [e.nativeEvent];
    const r = drawRef.current.getBoundingClientRect();
    ev.forEach((q) => cur.current.p.push([((q.clientX - r.left) / r.width) * W, ((q.clientY - r.top) / r.height) * H]));
    redraw();
  };
  const up = () => { if (!cur.current) return; cur.current = null; persistDraft(); };
  const undo = () => {
    if (!ops.current.length) return;
    redoOps.current.push(ops.current.pop());
    setCanRedo(true);
    redraw();
    persistDraft();
  };
  const redo = () => {
    if (!redoOps.current.length) return;
    ops.current.push(redoOps.current.pop());
    setCanRedo(redoOps.current.length > 0);
    redraw();
    persistDraft();
  };
  const clear = () => { record({ t: 'clear' }); redraw(); persistDraft(); };
  const catalog = DRAWINGS.filter((drawing) => (!cat || drawing.cat === cat) && (!detail || drawingDetail(drawing) === detail) && (!onlyFavorites || favoriteTemplates.includes(drawing.id)));

  const chooseTemplate = (id) => {
    if (id !== tpl) {
      drafts.current.set(tpl, { operations: ops.current, redo: redoOps.current });
      const draft = drafts.current.get(id);
      ops.current = draft?.operations ?? [];
      redoOps.current = draft?.redo ?? [];
      setCanRedo(redoOps.current.length > 0);
      setTpl(id);
      redraw();
      persistDraft(id);
    }
    setPick(false);
  };
  const makeTemplate = () => {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const context = canvas.getContext('2d');
    ops.current.forEach((op) => { if (op.t !== 'fill') paint(context, op); });
    const pixels = context.getImageData(0, 0, W, H);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i] = 62; pixels.data[i + 1] = 52; pixels.data[i + 2] = 76;
    }
    context.putImageData(pixels, 0, 0);
    saveDraft('mi-lamina', canvas.toDataURL(), 'personal', profileId);
    go('/a/colorear/personal');
  };
  const save = async () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    [bgRef, drawRef, outRef].forEach((r) => g.drawImage(r.current, 0, 0));
    const image = c.toDataURL('image/png');
    if (image === saved.current) { setMsg('Este dibujo ya está guardado.'); return; }
    setSaving(true);
    try {
      await saveDrawing(image);
      saved.current = image;
      if (project) {
        project.onSaved(image);
        return;
      }
    } catch {
      setMsg('No se pudo guardar.');
      return;
    } finally { setSaving(false); }
    const { stars } = award(null);
    sfx.win(); speak(S.saved); setMsg(`¡Guardado! ⭐ ${stars}`);
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <main className="atelier">
      <header className="bar">
        <HomeBtn to={project?.back ?? '/w/atelier'} />
        <Prompt say={project?.prompt ?? (color ? S.color : S.free)} show={project?.title ?? (color ? 'Colorear' : 'Lienzo libre')} />
        {!project && <Favorite id={mode} />}
        {!project && !color && n > 0 && <button className="chip" onClick={makeTemplate}>Hacer una lámina</button>}
        {color && tpl !== 'personal' && <button className="chip" aria-pressed={favoriteTemplates.includes(tpl)} onClick={() => toggleTemplate(tpl)}>♥ Lámina</button>}
        <button className="round-btn" aria-label="Deshacer" disabled={!n} onClick={undo}>↩️</button>
        <button className="round-btn" aria-label="Rehacer" disabled={!canRedo} onClick={redo}>↪️</button>
        <button className="round-btn" aria-label="Hoja nueva" disabled={!n} onClick={clear}>🗑️</button>
        <button className="round-btn go" aria-label={project ? 'Guardar cartel' : 'Guardar dibujo'} disabled={saving || (!!project && !n)} onClick={save}>💾</button>
      </header>
      <div className="easel">
        <div className="tools" role="toolbar" aria-label="Herramientas">
          {toolList.map(([k, e, name]) => <button key={k} className={`tool${tool === k ? ' on' : ''}`} aria-label={name} aria-pressed={tool === k} onClick={() => setTool(k)}>{e}</button>)}
          {SIZES.map((s, i) => <button key={s} className={`tool${size === i ? ' on' : ''}`} aria-label={`Grosor ${i + 1}`} aria-pressed={size === i} onClick={() => setSize(i)}><i className="dot" style={{ width: 8 + i * 8, height: 8 + i * 8 }} /></button>)}
        </div>
        <div className="paper" style={{ aspectRatio: `${W}/${H}` }}>
          <canvas ref={bgRef} width={W} height={H} />
          <canvas ref={drawRef} width={W} height={H} className="draw" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
          <canvas ref={outRef} width={W} height={H} className="outline" />
          {msg && <div className="toast" role="status">{msg}</div>}
        </div>
        <div className="side">
          <div className="palette" role="group" aria-label="Colores">
            {COLORS.map((c, i) => <button key={c} className={`sw${col === c ? ' on' : ''}`} style={{ background: c }} aria-label={COLOR_NAMES[i]} aria-pressed={col === c} onClick={() => { setCol(c); if (tool === 'eraser') setTool('marker'); }} />)}
          </div>
          {tool === 'stamp' && <div className="stamps">{STAMPS.map((s) => <button key={s} className={`tool${stamp === s ? ' on' : ''}`} onClick={() => setStamp(s)} aria-label={`Sello ${s}`}>{s}</button>)}</div>}
          {color ? (
            <button className="chip" onClick={() => setPick(true)}>Elegir lámina</button>
          ) : null}
        </div>
      </div>
      {pick && (
        <div className="modal" onClick={() => setPick(false)}>
          <div className="card picker" role="dialog" aria-modal="true" aria-label="Elegir lámina" onClick={(e) => e.stopPropagation()}>
            <h2>Elige una lámina</h2>
            <div className="row"><button className="chip" aria-pressed={onlyFavorites} onClick={() => setOnlyFavorites(!onlyFavorites)}>♥ Favoritas</button>
              {persistedDrafts['mi-lamina'] && <button className="chip" onClick={() => chooseTemplate('personal')}>Mi propia lámina</button>}</div><div className="stamps cats" role="group" aria-label="Temas"><button className="chip" aria-pressed={!cat} onClick={() => setCat('')}>Todas</button>{CATS.map((c) => <button key={c.id} className={`chip${cat === c.id ? ' on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.icon} {c.name}</button>)}</div>
            <div className="stamps cats" role="group" aria-label="Detalle de la lámina">
              <button className="chip" aria-pressed={!detail} onClick={() => setDetail('')}>Cualquier detalle</button>
              {DRAWING_DETAILS.map(([id, label]) => <button key={id} className="chip" aria-pressed={detail === id} onClick={() => setDetail(id)}>{label}</button>)}
            </div>
            <p className="catalog-count" aria-live="polite">{catalog.length ? catalog.length + ' láminas' : 'No hay láminas con esa combinación.'}</p>
            <div className="catalog">{catalog.map((d) => <Thumb key={d.id} d={d} on={tpl === d.id} pick={() => chooseTemplate(d.id)} />)}</div>
            <div className="row">
              <button className="btn" disabled={!catalog.length} onClick={() => {
                const choices = catalog.length > 1 ? catalog.filter((drawing) => drawing.id !== tpl) : catalog;
                chooseTemplate(choices[Math.floor(Math.random() * choices.length)].id);
              }}>Sorpréndeme</button>
              <button className="btn ghost" onClick={() => setPick(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export function Gallery() {
  const [list, setList] = useState(null);
  const [view, setView] = useState(null);
  const [ask, setAsk] = useState(null);
  const load = () => listDrawings().then((l) => setList(l.reverse())).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  return (
    <main className="page">
      <header className="bar"><HomeBtn /><Prompt say={S.gallery} show="Mis dibujos" /><button className="chip" onClick={() => go('/libros')}>Crear un libro</button><button className="chip" onClick={() => go('/cuaderno')}>Mi cuaderno</button></header>
      {list && !list.length && <section className="gallery-empty"><h1>Mis dibujos</h1><p>Tus dibujos guardados aparecerán aquí.</p><a className="primary-link" href="#/a/libre">Crear un dibujo</a></section>}
      <div className="gallery">
        {list?.map((d) => <button key={d.id} className="thumb" onClick={() => setView(d)} aria-label={`Ver dibujo del ${new Date(d.created).toLocaleDateString('es-ES')}`}><img src={d.data} alt="" /><small>{new Date(d.created).toLocaleDateString('es-ES')}</small></button>)}
      </div>
      {view && (
        <div className="modal" onClick={() => setView(null)}>
          <div className="card view" onClick={(e) => e.stopPropagation()}>
            <img src={view.data} alt="Dibujo de Carmen" />
            <div className="row">
              <button className="btn ghost" onClick={() => setView(null)}>Cerrar</button>
              <a className="btn" download={`pipa-dibujo-${view.id}.png`} href={view.data}>Descargar PNG</a>
              <button className="btn danger" onClick={() => setAsk(view)} aria-label="Eliminar (solo adultos)">🗑️ Eliminar</button>
            </div>
          </div>
        </div>
      )}
      {ask && <Gate why="Eliminar dibujo" onCancel={() => setAsk(null)} onOk={async () => { await deleteDrawing(ask.id); setAsk(null); setView(null); load(); }} />}
    </main>
  );
}
