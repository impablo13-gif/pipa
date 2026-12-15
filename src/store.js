// Estado + persistencia local (IndexedDB). Nada sale del dispositivo.
import { useSyncExternalStore } from 'react';
import { applyResult } from './adapt.js';
import { setAudio } from './audio.js';
import { STICKER_EVERY } from './content.js';

const DEFAULT = { v: 1, settings: { name: 'Carmen', voiceName: '', recorded: true, voice: true, sound: true, volume: 0.8, difficulty: 'auto' }, stars: 0, acts: {} };
let state = DEFAULT;
let ready = false;
const subs = new Set();

let dbp;
const db = () => (dbp ??= new Promise((res, rej) => {
  const r = indexedDB.open('carmen', 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore('kv');
    r.result.createObjectStore('drawings', { keyPath: 'id', autoIncrement: true });
  };
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
}));
const run = (store, mode, fn) => db().then((d) => new Promise((res, rej) => {
  const t = d.transaction(store, mode);
  const q = fn(t.objectStore(store));
  t.oncomplete = () => res(q?.result);
  t.onerror = t.onabort = () => rej(t.error);
}));

const merge = (s) => ({ ...DEFAULT, ...s, settings: { ...DEFAULT.settings, ...s?.settings }, acts: s?.acts ?? {} });

function set(next) {
  state = next;
  setAudio(state.settings);
  subs.forEach((f) => f());
  if (ready) run('kv', 'readwrite', (s) => s.put(state, 'state')).catch(console.error);
}

export async function hydrate() {
  try { state = merge(await run('kv', 'readonly', (s) => s.get('state'))); } catch (e) { console.error(e); }
  ready = true;
  setAudio(state.settings);
}

export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const setSettings = (p) => set({ ...state, settings: { ...state.settings, ...p } });

export function award(actId, result) {
  const stars = state.stars + 1;
  const acts = actId ? { ...state.acts, [actId]: applyResult(state.acts[actId], result) } : state.acts;
  set({ ...state, stars, acts });
  return { stars, sticker: stars % STICKER_EVERY === 0 ? stars / STICKER_EVERY - 1 : null };
}

export const saveDrawing = (data) => run('drawings', 'readwrite', (s) => s.add({ created: Date.now(), data }));
export const listDrawings = () => run('drawings', 'readonly', (s) => s.getAll());
export const deleteDrawing = (id) => run('drawings', 'readwrite', (s) => s.delete(id));

export async function exportAll() {
  const drawings = (await listDrawings()).map(({ created, data }) => ({ created, data }));
  return JSON.stringify({ app: 'carmen', v: 1, state, drawings });
}

export function parseBackup(txt) {
  const o = JSON.parse(txt);
  if (o?.app !== 'carmen' || o.v !== 1 || typeof o.state !== 'object' || !Array.isArray(o.drawings)) throw new Error('Archivo no válido');
  if (!o.drawings.every((d) => typeof d.data === 'string' && d.data.startsWith('data:image/png;base64,'))) throw new Error('Dibujos no válidos');
  return o;
}

async function replaceDrawings(list) {
  await run('drawings', 'readwrite', (s) => s.clear());
  for (const d of list) await saveDrawing(d.data);
}
export async function importAll(txt) {
  const o = parseBackup(txt);
  await replaceDrawings(o.drawings);
  set(merge(o.state));
}
export async function eraseAll() {
  await replaceDrawings([]);
  set(DEFAULT);
}
