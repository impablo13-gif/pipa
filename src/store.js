// Estado + persistencia local (IndexedDB). Nada sale del dispositivo.
import { useSyncExternalStore } from 'react';
import { applyResult } from './adapt.js';
import { setAudio } from './audio.js';
import { ACT_INFO, STICKER_EVERY } from './content.js';

export const ROUND_OPTIONS = [3, 5, 8];
export const DEFAULT_ROUNDS = 5;
const DEFAULT = { v: 1, settings: { name: 'Carmen', voiceName: '', recorded: true, voiceAccent: 'spain', voiceRate: 1.08, voiceTone: 'sweet', pipaTips: true, reduceMotion: false, rounds: DEFAULT_ROUNDS, voice: true, sound: true, volume: 0.8, difficulty: 'auto' }, stars: 0, acts: {}, bookmarks: {}, recent: null };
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

const merge = (s) => ({
  ...DEFAULT,
  ...s,
  settings: { ...DEFAULT.settings, ...s?.settings },
  acts: s?.acts ?? {},
  bookmarks: s?.bookmarks ?? {},
});

function set(next, persist = true) {
  state = next;
  setAudio(state.settings);
  subs.forEach((f) => f());
  if (ready && persist) run('kv', 'readwrite', (s) => s.put(next, 'state')).catch(console.error);
}

export async function hydrate() {
  try { state = merge(await run('kv', 'readonly', (s) => s.get('state'))); } catch (e) { console.error(e); }
  ready = true;
  setAudio(state.settings);
}

export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state);
export const setSettings = (p) => set({ ...state, settings: { ...state.settings, ...p } });

export function rememberActivity(id) {
  if (id !== state.recent && Object.hasOwn(ACT_INFO, id)) set({ ...state, recent: id });
}

export function bookmarkStory(id, page) {
  const bookmarks = { ...state.bookmarks };
  if (page > 0) bookmarks[id] = page;
  else delete bookmarks[id];
  if (state.bookmarks[id] !== bookmarks[id]) set({ ...state, bookmarks });
}

export function award(actId, result) {
  const stars = state.stars + 1;
  const acts = actId ? { ...state.acts, [actId]: applyResult(state.acts[actId], result) } : state.acts;
  set({ ...state, stars, acts });
  return { stars, level: acts[actId]?.level ?? 0, sticker: stars % STICKER_EVERY === 0 ? stars / STICKER_EVERY - 1 : null };
}

export const saveDrawing = (data) => run('drawings', 'readwrite', (s) => s.add({ created: Date.now(), data }));
export const listDrawings = () => run('drawings', 'readonly', (s) => s.getAll());
export const deleteDrawing = (id) => run('drawings', 'readwrite', (s) => s.delete(id));

export async function exportAll() {
  const drawings = (await listDrawings()).map(({ created, data }) => ({ created, data }));
  return JSON.stringify({ app: 'carmen', v: 1, state, drawings });
}

const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
const validResult = (result) => isRecord(result)
  && [0, 1, 2].includes(result.level)
  && Array.isArray(result.hist)
  && result.hist.every((item) => typeof item === 'boolean')
  && isCount(result.rounds) && isCount(result.clean) && result.clean <= result.rounds;

export function parseBackup(txt) {
  const o = JSON.parse(txt);
  if (o?.app !== 'carmen' || o.v !== 1 || !isRecord(o.state) || !Array.isArray(o.drawings)) throw new Error('Archivo no válido');
  if (!o.drawings.every((d) => typeof d?.data === 'string' && d.data.startsWith('data:image/png;base64,'))) throw new Error('Dibujos no válidos');
  const { stars, acts, settings, bookmarks } = o.state;
  if (stars !== undefined && !isCount(stars)) throw new Error('Total de estrellas no válido');
  if (acts !== undefined && (!isRecord(acts) || !Object.values(acts).every(validResult))) {
    throw new Error('Progreso no válido');
  }
  if (settings !== undefined && !isRecord(settings)) throw new Error('Ajustes no válidos');
  if (bookmarks !== undefined && (!isRecord(bookmarks) || !Object.values(bookmarks).every(isCount))) {
    throw new Error('Marcapáginas no válidos');
  }
  return o;
}

async function restore(next, list) {
  const database = await db();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(['kv', 'drawings'], 'readwrite');
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error || new Error('Operación interrumpida'));
    transaction.objectStore('kv').put(next, 'state');
    const drawings = transaction.objectStore('drawings');
    drawings.clear();
    for (const { created, data } of list) {
      drawings.add({ created: Number.isFinite(created) ? created : Date.now(), data });
    }
  });
  set(next, false);
}

export async function importAll(text) {
  const backup = parseBackup(text);
  await restore(merge(backup.state), backup.drawings);
}

export function eraseAll() {
  return restore(DEFAULT, []);
}
