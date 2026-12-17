// Estado + persistencia local (IndexedDB). Nada sale del dispositivo.
import { useSyncExternalStore } from 'react';
import { applyResult } from './adapt.js';
import { setAudio } from './audio.js';
import { ACT_INFO, STICKER_EVERY } from './content.js';
import { journalEntry, REFUGE_STEPS } from './journal.js';

export const ROUND_OPTIONS = [3, 5, 8];
export const DEFAULT_ROUNDS = 5;
const PRIMARY = 'carmen';
const EMPTY_REFUGE = { step: 0, sign: null };
const DEFAULT = { v: 1, profileId: PRIMARY, profiles: {}, settings: { name: 'Carmen', voiceName: '', recorded: true, voiceAccent: 'spain', voiceRate: 1.08, voiceTone: 'sweet', pipaTips: true, reduceMotion: false, rounds: DEFAULT_ROUNDS, voice: true, sound: true, volume: 0.8, difficulty: 'auto', activityLevels: {}, sessionMinutes: 10, preferredMode: 'jugar', quiet: false, largeText: false, microphone: true }, stars: 0, acts: {}, bookmarks: {}, recent: null, favorites: [], checkpoints: {}, drafts: {}, history: [], pictureBooks: [], favoriteTemplates: [], careVisits: {}, refuge: EMPTY_REFUGE, journal: [] };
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
  favorites: Array.isArray(s?.favorites) ? s.favorites : [],
  profiles: s?.profiles ?? {},
  checkpoints: s?.checkpoints ?? {},
  drafts: s?.drafts ?? {},
  history: Array.isArray(s?.history) ? s.history : [],
  favoriteTemplates: Array.isArray(s?.favoriteTemplates) ? s.favoriteTemplates : [],
  careVisits: s?.careVisits ?? {},
  pictureBooks: Array.isArray(s?.pictureBooks) ? s.pictureBooks : [],
  refuge: Number.isInteger(s?.refuge?.step) && s.refuge.step >= 0 && s.refuge.step <= REFUGE_STEPS.length
    ? { step: s.refuge.step, sign: /^data:image\/png;base64,/.test(s.refuge.sign) ? s.refuge.sign : null } : EMPTY_REFUGE,
  journal: Array.isArray(s?.journal) ? s.journal.filter((entry) => entry?.id && Number.isFinite(entry.date) && journalEntry(entry)) : [],
});

function set(next, persist = true) {
  state = next;
  setAudio({ ...state.settings, quiet: state.settings.quiet || session?.mode === 'tranquilo' });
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

export function advanceRefuge(step, profile, sign = null) {
  if (profile !== state.profileId || step !== state.refuge.step || step >= REFUGE_STEPS.length) return;
  set({ ...state, refuge: { step: step + 1, sign } });
}

export function addJournalEntry(input, profile) {
  const entry = journalEntry(input);
  if (!entry || profile !== state.profileId) return false;
  set({ ...state, journal: [{ ...entry, id: crypto.randomUUID(), date: Date.now() }, ...state.journal] });
  return true;
}

export function removeJournalEntry(id) {
  if (state.journal.some((entry) => entry.id === id)) set({ ...state, journal: state.journal.filter((entry) => entry.id !== id) });
}


function addEvent(event) {
  return [...state.history, { ...event, date: Date.now() }]
    .filter((entry) => entry.date > Date.now() - 31 * 86400000).slice(-600);
}

const snapshot = ({ profileId, profiles, ...progress }) => progress;

export function switchProfile(id) {
  if (id === state.profileId || !Object.hasOwn(state.profiles, id)) return;
  const profiles = { ...state.profiles, [state.profileId]: snapshot(state) };
  const target = profiles[id];
  delete profiles[id];
  set(merge({ ...target, profileId: id, profiles }));
}

export function addProfile(name) {
  const clean = name.trim().slice(0, 20);
  if (!clean) return;
  const id = globalThis.crypto.randomUUID();
  const profiles = { ...state.profiles, [id]: snapshot(merge({ settings: { name: clean } })) };
  set({ ...state, profiles });
  return id;
}

export function toggleFavorite(id) {
  if (!Object.hasOwn(ACT_INFO, id)) return;
  const favorites = state.favorites.includes(id) ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
  set({ ...state, favorites });
}

export function toggleTemplate(id) {
  const favoriteTemplates = state.favoriteTemplates.includes(id)
    ? state.favoriteTemplates.filter((item) => item !== id)
    : [...state.favoriteTemplates, id];
  set({ ...state, favoriteTemplates });
}

export function careVisit(id) {
  set({ ...state, careVisits: { ...state.careVisits, [id]: (state.careVisits[id] ?? 0) + 1 } });
}

export function saveCheckpoint(id, value) {
  const checkpoints = { ...state.checkpoints };
  if (value) checkpoints[id] = value;
  else delete checkpoints[id];
  set({ ...state, checkpoints });
}

export function saveDraft(id, data, template, profile = state.profileId, scene) {
  if (state.profileId !== profile) return;
  set({ ...state, drafts: { ...state.drafts, [id]: { data, template, scene } } });
}

export function addPictureBook(title, pages) {
  const name = title.trim().slice(0, 40);
  if (!name || !pages.length) return;
  set({ ...state, pictureBooks: [...state.pictureBooks, { id: crypto.randomUUID(), title: name, pages }] });
}

let session = null;
export function beginSession(mode = state.settings.preferredMode, minutes = state.settings.sessionMinutes, queue = []) {
  session = { mode, deadline: Date.now() + minutes * 60000, queue };
  set(state, false);
  document.documentElement.dataset.motion = mode === 'tranquilo' || state.settings.quiet || state.settings.reduceMotion ? 'reduced' : 'system';
}
export function nextSessionItem(id) {
  const index = session?.queue.indexOf(id) ?? -1;
  return index < 0 ? null : session.queue[index + 1] ?? null;
}
export function extendSession() {
  if (session) session.deadline = Date.now() + state.settings.sessionMinutes * 60000;
}
export function breakDue() { return !!session && Date.now() >= session.deadline; }
export function finishSession() {
  session = null;
  set(state, false);
  document.documentElement.dataset.motion = state.settings.quiet || state.settings.reduceMotion ? 'reduced' : 'system';
}

export function rememberActivity(id) {
  if (Object.hasOwn(ACT_INFO, id)) set({ ...state, recent: id, history: addEvent({ id, type: 'visit' }) });
}

export function bookmarkStory(id, page) {
  const bookmarks = { ...state.bookmarks };
  if (page > 0) bookmarks[id] = page;
  else delete bookmarks[id];
  if (state.bookmarks[id] !== bookmarks[id]) set({ ...state, bookmarks });
}

export function award(actId, result, checkpoint) {
  const stars = state.stars + 1;
  const acts = actId ? { ...state.acts, [actId]: applyResult(state.acts[actId], result) } : state.acts;
  const checkpoints = { ...state.checkpoints };
  if (checkpoint) checkpoints[actId] = checkpoint;
  else if (checkpoint === null) delete checkpoints[actId];
  set({ ...state, stars, acts, checkpoints, history: actId ? addEvent({ id: actId, type: 'round', clean: !!result?.clean, hints: result?.hints ?? 0, level: acts[actId].level }) : state.history });
  return { stars, level: acts[actId]?.level ?? 0, sticker: stars % STICKER_EVERY === 0 ? stars / STICKER_EVERY - 1 : null };
}

export const saveDrawing = (data) => {
  const profile = state.profileId;
  return run('drawings', 'readwrite', (store) => store.add({ created: Date.now(), data, profile }));
};
const allDrawings = () => run('drawings', 'readonly', (store) => store.getAll());
export async function listDrawings() {
  const profile = state.profileId;
  return (await allDrawings()).filter((drawing) => (drawing.profile ?? PRIMARY) === profile);
}
export const deleteDrawing = (id) => run('drawings', 'readwrite', (store) => store.delete(id));

export async function exportAll() {
  const current = state;
  const drawings = (await allDrawings()).map(({ created, data, profile }) => ({ created, data, profile }));
  return JSON.stringify({ app: 'carmen', v: 1, exported: new Date().toISOString(), state: current, drawings });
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
  const { stars, acts, settings, bookmarks, profileId, profiles } = o.state;
  if (profileId !== undefined && (typeof profileId !== 'string' || !profileId)) throw new Error('Perfil no válido');
  if (profiles !== undefined && (!isRecord(profiles) || !Object.values(profiles).every((profile) => isRecord(profile) && isRecord(profile.settings)))) {
    throw new Error('Perfiles no válidos');
  }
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
    for (const { created, data, profile } of list) {
      drawings.add({ created: Number.isFinite(created) ? created : Date.now(), data, profile });
    }
  });
  set(next, false);
}

export async function importAll(text, drawingsOnly = false) {
  const backup = parseBackup(text);
  if (drawingsOnly) {
    const profile = state.profileId;
    const source = backup.state.profileId ?? PRIMARY;
    const drawings = backup.drawings.filter((drawing) => (drawing.profile ?? PRIMARY) === source);
    if (!drawings.length) return { count: 0 };
    await run('drawings', 'readwrite', (store) => {
      for (const { data, created } of drawings) store.add({ data, created: created ?? Date.now(), profile });
    });
    return { count: drawings.length };
  }
  await restore(merge(backup.state), backup.drawings);
  return { count: backup.drawings.length };
}

export function eraseAll() {
  return restore(DEFAULT, []);
}
