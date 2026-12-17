// Busca el primer silencio prolongado tras empezar a hablar. Devuelve un corte
// dentro del silencio para conservar la voz y una separación breve al saludar.
export function greetingPause(samples, sampleRate) {
  const size = Math.round(sampleRate * 0.01);
  const frames = [];
  for (let start = 0; start + size <= Math.min(samples.length, sampleRate * 1.65); start += size) {
    let power = 0;
    for (let i = start; i < start + size; i++) power += samples[i] ** 2;
    frames.push(Math.sqrt(power / size));
  }
  const ceiling = Math.max(0, ...frames);
  if (!ceiling) return null;
  const isQuiet = (value) => value < Math.max(ceiling * 0.045, 0.0015);
  const firstVoice = frames.findIndex((value) => !isQuiet(value));
  let start = -1;
  for (let frame = firstVoice + 10; frame < frames.length; frame++) {
    if (isQuiet(frames[frame])) {
      if (start < 0) start = frame;
    } else {
      if (start >= 0 && start <= firstVoice + 55 && frame - start >= 14) return [(start + 3) * size, (frame - 3) * size];
      start = -1;
    }
  }
  return null;
}

function waveWithCut(audio, from, to) {
  const channels = audio.numberOfChannels;
  const length = audio.length - (to - from);
  const buffer = new ArrayBuffer(44 + length * channels * 2);
  const view = new DataView(buffer);
  function label(offset, value) {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  }
  label(0, 'RIFF');
  view.setUint32(4, buffer.byteLength - 8, true);
  label(8, 'WAVE');
  label(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, audio.sampleRate, true);
  view.setUint32(28, audio.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  label(36, 'data');
  view.setUint32(40, length * channels * 2, true);
  const tracks = Array.from({ length: channels }, (_, index) => audio.getChannelData(index));
  for (let i = 0; i < length; i++) {
    const source = i < from ? i : i + to - from;
    for (let channel = 0; channel < channels; channel++) {
      const sample = Math.max(-1, Math.min(1, tracks[channel][source]));
      view.setInt16(44 + (i * channels + channel) * 2, sample * 32767, true);
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

async function soften(audio) {
  const context = new OfflineAudioContext(audio.numberOfChannels, audio.length, audio.sampleRate);
  const source = context.createBufferSource();
  const treble = context.createBiquadFilter();
  treble.type = 'highshelf';
  treble.frequency.value = 3300;
  treble.gain.value = -2.6;
  source.buffer = audio;
  source.connect(treble).connect(context.destination);
  source.start();
  return context.startRendering();
}

export async function prepareSpokenClip(clip, { greeting, warm }) {
  if (typeof OfflineAudioContext === 'undefined') return clip;
  try {
    const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(await clip.arrayBuffer());
    const cut = greeting ? greetingPause(audio.getChannelData(0), audio.sampleRate) : null;
    if (!warm && !cut) return clip;
    const rendered = warm ? await soften(audio) : audio;
    const [from, to] = cut ?? [0, 0];
    return waveWithCut(rendered, from, to);
  } catch {
    return clip;
  }
}
