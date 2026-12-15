// Audio 100% local: Web Audio para efectos y la voz española instalada en el dispositivo.
// También es el "sistema nervioso" de Pipa: publica si habla y su estado de ánimo.
import { useSyncExternalStore } from 'react';
import { hash } from './say.js';

const prefs = { voice: true, sound: true, volume: 0.8, voiceName: '', recorded: true };
export const setAudio = (s) => Object.assign(prefs, { voice: s.voice, sound: s.sound, volume: s.volume, voiceName: s.voiceName || '', recorded: s.recorded !== false });

let ui = { speaking: false, mood: 'idle' };
const subs = new Set();
const upd = (p) => { ui = { ...ui, ...p }; subs.forEach((f) => f()); };
export const useUi = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => ui);
let moodT;
export function emote(m) { upd({ mood: m }); clearTimeout(moodT); moodT = setTimeout(() => upd({ mood: 'idle' }), 1300); }

let ctx;
function tone(freqs, dur = 0.12) {
  if (!prefs.sound || typeof window === 'undefined') return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx ??= new AC();
  if (ctx.state === 'suspended') ctx.resume();
  freqs.forEach((f, i) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + i * dur;
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25 * prefs.volume + 0.0001, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  });
}
export const sfx = {
  good: () => { emote('happy'); tone([523, 659]); },
  soft: () => { emote('oops'); tone([330], 0.18); },
  pop: () => tone([700], 0.07),
  win: () => { emote('happy'); tone([523, 659, 784, 1047], 0.13); },
};

// Solo voces instaladas en el dispositivo (las "en línea" enviarían el texto a un servidor).
const hasSS = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const localVoices = () => (hasSS() ? speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang) && v.localService) : []);
const WARM = /natural|laura|helena|elvira|elena|paulina|sabina|m[oó]nica|luc[ií]a|marta/i;
export function pickVoice() {
  const vs = localVoices();
  return vs.find((v) => v.name === prefs.voiceName) || vs.find((v) => /natural/i.test(v.name)) ||
    vs.find((v) => /es-ES/i.test(v.lang) && WARM.test(v.name)) || vs.find((v) => /es-ES/i.test(v.lang)) || vs[0];
}
if (hasSS()) speechSynthesis.getVoices(); // precalienta la lista de voces

// Voz grabada (pregenerada con ElevenLabs y guardada en public/voice/): sin red ni claves en la app.
// Si una frase no está grabada (p. ej. el nombre cambió) se usa la voz del sistema.
let clips = null;
if (typeof fetch !== 'undefined') fetch('./voice/index.json').then((r) => (r.ok ? r.json() : null)).then((j) => { clips = j; }).catch(() => {});
export const hasClips = () => !!clips && Object.keys(clips).length > 0;
const blobs = new Map();
let player = null;
let last = '';
let seq = 0;

async function playClip(text, my) {
  const k = hash(text);
  if (!prefs.recorded || !clips?.[k]) return false;
  try {
    if (!blobs.has(k)) { const r = await fetch(`./voice/${k}.mp3`); if (!r.ok) return false; blobs.set(k, URL.createObjectURL(await r.blob())); }
    if (my !== seq) return true; // llegó una frase más nueva
    player?.pause();
    const a = new Audio(blobs.get(k));
    a.volume = prefs.volume;
    a.onplaying = () => upd({ speaking: true });
    a.onended = a.onerror = () => { if (my === seq) upd({ speaking: false }); };
    player = a;
    await a.play();
    return true;
  } catch { return false; }
}

function systemVoice(text, my) {
  if (!hasSS()) return;
  const ss = speechSynthesis;
  ss.cancel();
  const v = pickVoice();
  // Frase a frase, con entonación propia: la pregunta sube, la exclamación se alegra, el resto baja.
  // Hablar todo de un tirón con un único tono es lo que más suena a robot.
  const parts = text.match(/[^.!?¡¿]+[.!?]*/g)?.map((s) => s.trim()).filter((s) => /\p{L}/u.test(s)) || [text];
  parts.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(t);
    if (v) u.voice = v;
    u.lang = v?.lang || 'es-ES';
    u.rate = /\?$/.test(t) ? 0.9 : /!$/.test(t) ? 0.95 : 0.86; // pausada y cálida
    u.pitch = /\?$/.test(t) ? 1.28 : /!$/.test(t) ? 1.22 : 1.08 + (i % 2) * 0.04;
    u.volume = prefs.volume;
    if (i === 0) u.onstart = () => upd({ speaking: true });
    if (i === parts.length - 1) u.onend = u.onerror = () => { if (my === seq) upd({ speaking: false }); };
    ss.speak(u);
  });
}

export function speak(text) {
  last = text;
  if (!prefs.voice) return;
  const my = ++seq;
  player?.pause();
  if (hasSS()) speechSynthesis.cancel();
  playClip(text, my).then((ok) => { if (!ok && my === seq) systemVoice(text, my); });
}
export const repeat = () => last && speak(last);
