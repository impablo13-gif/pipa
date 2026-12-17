// Audio 100% local: Web Audio para efectos y la voz española instalada en el dispositivo.
// También es el "sistema nervioso" de Pipa: publica si habla y su estado de ánimo.
import { useSyncExternalStore } from 'react';
import { speechDelivery, speechPlan } from './speechDelivery.js';
import { prepareSpokenClip } from './greeting.js';
import { hash } from './say.js';
import { PIPA_LINES } from './pipaLines.js';

const prefs = { voice: true, sound: true, volume: 0.8, voiceName: '', recorded: true, voiceAccent: 'spain', voiceRate: 1.08, voiceTone: 'sweet' };
export const setAudio = (s) => Object.assign(prefs, { voice: s.voice, sound: s.sound && !s.quiet, volume: s.volume, voiceName: s.voiceName || '', recorded: s.recorded !== false, voiceAccent: s.voiceAccent || 'spain', voiceRate: s.voiceRate ?? 1.08, voiceTone: s.voiceTone ?? 'sweet' });

let ui = { speaking: false, mood: 'idle', voiceSource: null, recordings: 0 };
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
    || choices.find((voice) => /natural|enhanced|premium|mejorada/i.test(voice.name))
    || choices.find((voice) => /\blaura\b/i.test(voice.name))
    || choices.find((voice) => WARM.test(voice.name))
    || choices[0];
}
if (hasSS()) speechSynthesis.getVoices(); // precalienta la lista de voces

// Voz grabada (pregenerada con ElevenLabs y guardada en public/voice/): sin red ni claves en la app.
// Si una frase no está grabada (p. ej. el nombre cambió) se usa la voz del sistema.
let clips = null;
const clipsReady = typeof window !== 'undefined'
  ? fetch('./voice/index.json').then((response) => response.ok ? response.json() : null)
      .then((index) => { clips = index; upd({ recordings: recordedCount() }); }).catch(() => {})
  : Promise.resolve();
export const recordedTexts = (texts) => texts.filter((text) => Object.hasOwn(clips ?? {}, hash(text))).length;
export const recordedCount = () => Object.keys(clips ?? {}).length;
export const hasClips = () => recordedCount() > 0;
export const speaksLocally = () => !!pickVoice();
const blobs = new Map();
const CLIP_CACHE_LIMIT = 24;
let player = null;
let last = null;
let seq = 0;

async function playClip(text, my, pace, style) {
  if (!prefs.recorded) return false;
  await clipsReady;
  if (my !== seq) return true;
  const k = hash(text);
  if (!clips?.[k]) return false;
  const greeting = /^¡?Hola,/iu.test(text);
  const warm = style === 'sweet' && (greeting || text.includes('¿'));
  const key = warm ? k + ':dulce' : k;
  try {
    let source = blobs.get(key);
    if (!source) {
      const response = await fetch('./voice/' + k + '.mp3');
      if (!response.ok) return false;
      const clip = await response.blob();
      const audio = greeting || warm ? await prepareSpokenClip(clip, { greeting, warm }) : clip;
      if (my !== seq) return true;
      source = URL.createObjectURL(audio);
    }
    blobs.delete(key);
    blobs.set(key, source);
    if (blobs.size > CLIP_CACHE_LIMIT) {
      const oldest = blobs.keys().next().value;
      URL.revokeObjectURL(blobs.get(oldest));
      blobs.delete(oldest);
    }
    player?.pause();
    const a = new Audio(source);
    a.volume = prefs.volume;
    a.playbackRate = speechDelivery(text, pace === 'story' ? Math.min(1, prefs.voiceRate) : prefs.voiceRate, style).rate;
    a.preservesPitch = true;
    a.onplaying = () => { if (my === seq) upd({ speaking: true, voiceSource: 'Grabación de Pipa' }); };
    a.onended = a.onerror = () => { if (my === seq) upd({ speaking: false }); };
    player = a;
    await a.play();
    return true;
  } catch { return false; }
}

function systemVoice(text, my, voice, onFailure, pace, style) {
  if (!hasSS() || !voice) return;
  const plan = speechPlan(text, pace === 'story' ? Math.min(1, prefs.voiceRate) : prefs.voiceRate, style);
  if (!plan[0].spoken) return;
  const playPart = (index) => {
    const { spoken, rate, pitch } = plan[index];
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = prefs.volume;
    utterance.onstart = () => { if (my === seq && !ui.speaking) upd({ speaking: true, voiceSource: voice.name }); };
    utterance.onend = () => {
      if (my !== seq) return;
      if (index + 1 < plan.length) playPart(index + 1);
      else upd({ speaking: false });
    };
    const failed = () => {
      if (my !== seq) return;
      upd({ speaking: false });
      if (index === 0) onFailure?.();
    };
    utterance.onerror = failed;
    try { speechSynthesis.speak(utterance); }
    catch { failed(); }
  };
  playPart(0);
}

export function stopSpeech() {
  seq += 1;
  player?.pause();
  if (hasSS()) speechSynthesis.cancel();
  if (ui.speaking) upd({ speaking: false });
}

export function speak(text, { pace, voiceName, tone, source } = {}) {
  last = { text, pace, voiceName, tone, source };
  stopSpeech();
  if (!prefs.voice) return;
  const my = seq;
  const style = tone ?? prefs.voiceTone;
  const voice = voiceName ? localVoices().find((item) => item.name === voiceName) : pickVoice();
  const unavailable = () => { if (my === seq) upd({ voiceSource: 'Audio no disponible' }); };
  const recorded = (onFailure) => playClip(text, my, pace, style).then((ok) => { if (!ok && my === seq) onFailure(); });
  const local = (onFailure) => voice ? systemVoice(text, my, voice, onFailure, pace, style) : onFailure();
  upd({ voiceSource: null });
  if (source === 'recorded') {
    recorded(unavailable);
  } else if (voiceName || source === 'local') {
    local(unavailable);
  } else if (prefs.voiceAccent === 'spain' && voice?.lang.toLowerCase() === 'es-es') {
    local(() => recorded(unavailable));
  } else {
    recorded(() => local(unavailable));
  }
}
export const speakPipa = (line, pace) => speak(PIPA_LINES[line], { pace });
export const repeat = () => { if (last) speak(last.text, last); };
