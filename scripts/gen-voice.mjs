// Pregraba las frases de Pipa con ElevenLabs. Se ejecuta SOLO en tu PC, nunca desde la app.
//   node scripts/gen-voice.mjs --dry     -> cuenta frases y caracteres (no usa clave ni red)
//   node scripts/gen-voice.mjs           -> genera los mp3 que falten en public/voice/
// Clave y voz: variables de entorno ELEVENLABS_API_KEY y ELEVENLABS_VOICE_ID, o archivo .env.local (no se sube a git).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allPhrases } from '../src/phrases.js';
import { PIPA_LINES } from '../src/pipaLines.js';
import { hash } from '../src/say.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public', 'voice');
const envFile = path.join(root, '.env.local');
if (fs.existsSync(envFile)) for (const l of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }

const dialogue = process.argv.includes('--dialogue');
const phrases = dialogue ? Object.values(PIPA_LINES) : allPhrases();
const chars = phrases.reduce((n, p) => n + p.length, 0);
console.log(`${phrases.length} frases, ${chars} caracteres`);
if (process.argv.includes('--dry')) process.exit(0);

const key = process.env.ELEVENLABS_API_KEY;
const voice = process.env.ELEVENLABS_VOICE_ID;
if (!key || !voice) { console.error('Faltan ELEVENLABS_API_KEY y/o ELEVENLABS_VOICE_ID'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const idxFile = path.join(out, 'index.json');
const idx = fs.existsSync(idxFile) ? JSON.parse(fs.readFileSync(idxFile, 'utf8')) : {};
const limit = Number(process.env.LIMIT || Infinity);
let made = 0;
for (const text of phrases) {
  const k = hash(text);
  if (idx[k] && fs.existsSync(path.join(out, `${k}.mp3`))) continue;
  if (made >= limit) break;
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2', language_code: 'es', voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.2 } }),
  });
  if (!r.ok) {
    console.error(`Error ${r.status} en «${text}»: ${(await r.text()).slice(0, 200)}`);
    process.exitCode = 1;
    break;
  }
  fs.writeFileSync(path.join(out, `${k}.mp3`), Buffer.from(await r.arrayBuffer()));
  idx[k] = text.slice(0, 40);
  fs.writeFileSync(idxFile, JSON.stringify(idx, null, 1));
  made++; console.log(`✓ ${made} ${text.slice(0, 50)}`);
  await new Promise((s) => setTimeout(s, 300));
}
console.log(`Hecho: ${made} nuevos, ${Object.keys(idx).length}/${phrases.length} en total`);
