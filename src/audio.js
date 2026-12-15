// Audio 100% local: Web Audio para efectos y la voz española instalada en el dispositivo.
// También es el "sistema nervioso" de Pipa: publica si habla y su estado de ánimo.
import { useSyncExternalStore } from 'react';
import { tightenGreeting } from './greeting.js';
import { hash } from './say.js';

const prefs = { voice: true, sound: true, volume: 0.8, voiceName: '', recorded: true, voiceAccent: 'spain', voiceRate: 1.08, voiceTone: 'sweet' };
export const setAudio = (s) => Object.assign(prefs, { voice: s.voice, sound: s.sound, volume: s.volume, voiceName: s.voiceName || '', recorded: s.recorded !== false, voiceAccent: s.voiceAccent || 'spain', voiceRate: s.voiceRate ?? 1.08, voiceTone: s.voiceTone ?? 'sweet' });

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
  note: (frequency) => tone([frequency], 0.18),
  good: () => { emote('happy'); tone([523, 659]); },
  soft: () => { emote('oops'); tone([330], 0.18); },
  pop: () => tone([700], 0.07),
  win: () => { emote('happy'); tone([523, 659, 784, 1047], 0.13); },
};

// Solo voces instaladas en el dispositivo (las "en línea" enviarían el texto a un servidor).
const hasSS = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const localVoices = () => (hasSS() ? speechSynthesis.getVoices().filter((v) => /^es/i.test(v.lang) && v.localService) : []);
const WARM = /natural|laura|helena|elvira|elena|paulina|sabina|m[oó]nica|luc[ií]a|marta/i;
export function pickVoice(accent = prefs.voiceAccent) {
  const vs = localVoices();
  const preferred = vs.find((voice) => voice.name === prefs.voiceName);
  const fromSpain = vs.filter((voice) => voice.lang.toLowerCase() === 'es-es');
  const choices = accent === 'spain' && fromSpain.length ? fromSpain : vs;
  return (choices.includes(preferred) ? preferred : undefined)
    || choices.find((voice) => /natural/i.test(voice.name))
    || choices.find((voice) => WARM.test(voice.name))
    || choices[0];
}
if (hasSS()) speechSynthesis.getVoices(); // precalienta la lista de voces

// Voz grabada (pregenerada con ElevenLabs y guardada en public/voice/): sin red ni claves en la app.
// Si una frase no está grabada (p. ej. el nombre cambió) se usa la voz del sistema.
let clips = null;
const clipsReady = typeof window !== 'undefined'
  ? fetch('./voice/index.json').then((response) => response.ok ? response.json() : null)
      .then((index) => { clips = index; }).catch(() => {})
  : Promise.resolve();
export const hasClips = () => !!clips && Object.keys(clips).length > 0;
const blobs = new Map();
let player = null;
let last = null;
let seq = 0;

async function playClip(text, my) {
  if (!prefs.recorded) return false;
  await clipsReady;
  if (my !== seq) return true;
  const k = hash(text);
  if (!clips?.[k]) return false;
  const isGreeting = /^¡?Hola,/iu.test(text);
  const key = isGreeting ? k + ':' + prefs.voiceTone : k;
  try {
    if (!blobs.has(key)) {
      const response = await fetch('./voice/' + k + '.mp3');
      if (!response.ok) return false;
      const clip = await response.blob();
      const audio = isGreeting ? await tightenGreeting(clip, prefs.voiceTone === 'sweet') : clip;
      if (!blobs.has(key)) blobs.set(key, URL.createObjectURL(audio));
    }
    if (my !== seq) return true; // llegó una frase más nueva
    player?.pause();
    const a = new Audio(blobs.get(key));
    a.volume = prefs.volume;
    a.playbackRate = prefs.voiceRate;
    a.preservesPitch = true;
    a.onplaying = () => { if (my === seq) upd({ speaking: true }); };
    a.onended = a.onerror = () => { if (my === seq) upd({ speaking: false }); };
    player = a;
    await a.play();
    return true;
  } catch { return false; }
}

function systemVoice(text, my, voice, onFailure) {
  if (!hasSS() || !voice) return;
  const phrase = text.trim().replace(/\s+/gu, ' ').replace(/^(¡?Hola),\s+/iu, '$1 ');
  if (!phrase) return;
  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = prefs.voiceRate;
  const question = phrase.includes('¿');
  const greeting = phrase.includes('¡');
  utterance.pitch = prefs.voiceTone === 'sweet'
    ? question ? 1.12 : greeting ? 1.09 : 1.06
    : question ? 1.06 : greeting ? 1.04 : 1;
  utterance.volume = prefs.volume;
  utterance.onstart = () => { if (my === seq) upd({ speaking: true }); };
  utterance.onend = () => { if (my === seq) upd({ speaking: false }); };
  utterance.onerror = () => {
    if (my !== seq) return;
    upd({ speaking: false });
    onFailure?.();
  };
  try { speechSynthesis.speak(utterance); }
  catch { if (my === seq) onFailure?.(); }
}

export function stopSpeech() {
  seq += 1;
  player?.pause();
  if (hasSS()) speechSynthesis.cancel();
  if (ui.speaking) upd({ speaking: false });
}

export function speak(text, { recording = text } = {}) {
  last = { text, recording };
  stopSpeech();
  if (!prefs.voice) return;
  const my = seq;
  const voice = pickVoice();
  const recorded = () => playClip(recording, my);
  const fromSpain = voice?.lang.toLowerCase() === 'es-es';
  if (voice && ((prefs.voiceAccent === 'spain' && fromSpain) || recording !== text)) {
    systemVoice(text, my, voice, recorded);
    return;
  }
  recorded().then((ok) => { if (!ok && my === seq) systemVoice(text, my, voice); });
}
export const repeat = () => { if (last) speak(last.text, { recording: last.recording }); };
