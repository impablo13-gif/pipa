import { useEffect, useRef, useState } from 'react';
import { stopSpeech } from './audio.js';

const SPANISH = 'es-ES';
const LOCAL_OPTIONS = { langs: [SPANISH], processLocally: true };
const browserRecognition = () => {
  const recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  return typeof recognition?.available === 'function' && 'processLocally' in recognition.prototype ? recognition : null;
};

export function ReplyBox({ onReply, enabled = true, voiceOnly = false }) {
  const [text, setText] = useState('');
  const [availability, setAvailability] = useState('checking');
  const [installing, setInstalling] = useState(false);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState('');
  const active = useRef(null);
  const timer = useRef();

  useEffect(() => {
    let open = true;
    const Recognition = enabled ? browserRecognition() : null;
    if (Recognition) {
      Recognition.available(LOCAL_OPTIONS)
        .then((status) => { if (open) setAvailability(status); })
        .catch(() => { if (open) setAvailability('unavailable'); });
    } else {
      setAvailability('unavailable');
    }
    return () => {
      open = false;
      clearTimeout(timer.current);
      if (active.current) {
        active.current.onstart = active.current.onend = active.current.onerror = active.current.onresult = null;
        active.current.abort();
      }
    };
  }, [enabled]);

  const installSpanish = async (Recognition) => {
    setInstalling(true);
    setMessage('Preparando el reconocimiento de español.');
    try {
      const installed = await Recognition.install(LOCAL_OPTIONS);
      setAvailability(installed ? 'available' : 'downloadable');
      setMessage(installed ? 'Ya puedes pulsar Hablar.' : 'No se pudo preparar el micrófono. Puedes escribir tu respuesta.');
    } catch {
      setMessage('No se pudo preparar el micrófono. Puedes escribir tu respuesta.');
    } finally { setInstalling(false); }
  };

  const speakToPipa = () => {
    if (active.current) { active.current.stop(); return; }
    const Recognition = browserRecognition();
    if (availability === 'downloadable' && typeof Recognition?.install === 'function') {
      void installSpanish(Recognition);
      return;
    }
    if (!Recognition || availability !== 'available') {
      setMessage(availability === 'checking' || availability === 'downloading'
        ? 'El navegador está preparando el micrófono.'
        : 'El micrófono necesita un navegador con reconocimiento local en español. Aquí puedes escribir o tocar una respuesta.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = SPANISH;
    recognition.processLocally = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    let heard = false;
    let failed = false;
    recognition.onstart = () => {
      setMessage('Te escucho…');
      timer.current = setTimeout(() => active.current?.stop(), 8000);
    };
    recognition.onresult = (event) => {
      const phrase = event.results[event.resultIndex]?.[0]?.transcript?.trim();
      if (phrase) { heard = true; setMessage(''); onReply(phrase); }
    };
    recognition.onerror = (event) => {
      failed = true;
      setMessage(event.error === 'not-allowed'
        ? 'El navegador no ha dado acceso al micrófono. Puedes escribir tu respuesta.'
        : 'No he podido oírte bien. Puedes intentarlo otra vez.');
    };
    recognition.onend = () => {
      clearTimeout(timer.current);
      active.current = null;
      setListening(false);
      if (!heard && !failed) setMessage('No te he oído. Pulsa Hablar para intentarlo otra vez.');
    };
    stopSpeech();
    setMessage('Activando el micrófono…');
    try {
      recognition.start();
      active.current = recognition;
      setListening(true);
    } catch {
      setMessage('No se pudo abrir el micrófono. Puedes escribir tu respuesta.');
    }
  };

  const micLabel = listening ? 'Terminar de hablar' : availability === 'downloadable' ? 'Preparar micrófono' : 'Hablar';

  return <form className="chat-entry" onSubmit={(event) => {
    event.preventDefault();
    if (text.trim()) { onReply(text); setText(''); }
  }}>
    {enabled && <button className="chip chat-mic" type="button" aria-pressed={listening} disabled={installing} onClick={speakToPipa}>
      <span aria-hidden="true">🎤 </span>{micLabel}
    </button>}
    {!voiceOnly && <><input aria-label="Responder a Pipa" placeholder="O escribe tu respuesta" value={text} maxLength={100} onChange={(event) => setText(event.target.value)} />
    <button className="chip" type="submit" disabled={!text.trim()}>Enviar</button></>}
    {(message || voiceOnly) && <small role="status">{message || ({
      available: 'Reconocimiento local en español preparado.',
      downloadable: 'Falta instalar el paquete de español.',
      unavailable: 'El reconocimiento local en español no está disponible en este navegador.',
      checking: 'Comprobando el reconocimiento local.',
      downloading: 'El navegador está instalando el paquete.',
    })[availability]}</small>}
  </form>;
}
