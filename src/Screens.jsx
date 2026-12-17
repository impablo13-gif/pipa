import { useEffect, useRef, useState } from 'react';
import { WORLDS, ACT_INFO, STICKERS, STICKER_EVERY, PRAISE } from './content.js';
import { useStore, award, DEFAULT_ROUNDS, beginSession, breakDue, finishSession, saveCheckpoint, nextSessionItem } from './store.js';
import { effectiveLevel } from './adapt.js';
import { speak, speakPipa, sfx, emote, repeat, stopSpeech } from './audio.js';
import { HomeBtn, Prompt, CarmenChar, Pipa, go } from './ui.jsx';
import { ACTS } from './acts.jsx';
import { understandReply } from './conversation.js';
import { Favorite, HomeChoices, PauseOffer } from './HomeChoices.jsx';
import { lesson } from './experience.js';
import { ReplyBox } from './ReplyBox.jsx';
import { RoundContext } from './roundSession.js';
import { S } from './say.js';
import { PIPA_LINES, rabbitReply } from './pipaLines.js';


const PIPA_LOGO = import.meta.env.BASE_URL + 'logo-pipa.png';
let welcomed = false; // la bienvenida se muestra una vez por apertura (y da el primer toque para el audio)

const INVITATIONS = {
  atelier: { option: 'Pintar', ask: 'pintar algo', reply: 'Vamos al taller. Puedes elegir tú los colores.' },
  lib: { option: 'Un cuento', ask: 'escuchar un cuento', reply: 'Vamos a la biblioteca. Busca la portada que más te guste.' },
  geo: { option: 'Ver el mapa', ask: 'explorar el mapa', reply: 'Vamos a mirar el mapa. Elige un lugar que te dé curiosidad.' },
  num: { option: 'Contar', ask: 'jugar con los números', reply: 'Vamos al bosque y contamos juntas. Empieza por el juego que prefieras.' },
  time: { option: 'Viajar en el tiempo', ask: 'viajar en el tiempo', reply: 'Vamos a viajar en el tiempo. Podemos empezar con los dinosaurios.' },
  lab: { option: 'Experimentar', ask: 'hacer un experimento', reply: 'En el laboratorio podemos hacer mezclas o cuidar una planta. Tú eliges.' },
  puz: { option: 'Un acertijo', ask: 'resolver un acertijo', reply: 'Vamos a los acertijos. Podemos buscar parejas o jugar al eco.' },
};

function WelcomeHeading({ name }) {
  return (
    <header className="home-wordmark">
      <img src={PIPA_LOGO} alt="Pipa, el búho" width="58" height="58" />
      <h1 className="logo">¡Hola, {name}!<small>Pipa · Mi pequeño mundo</small></h1>
    </header>
  );
}

export function Home() {
  const st = useStore();
  const name = st.settings.name || 'Carmen';
  const [ready, setReady] = useState(welcomed);
  const [wave, setWave] = useState(false);
  const [chat, setChat] = useState(null);
  const recentWorld = WORLDS.find((world) => world.acts.includes(st.recent));
  const plays = (world) => world.acts.reduce((total, id) => total + (st.acts[id]?.rounds ?? 0), 0);
  const worlds = [...WORLDS].sort((a, b) => Number(a === recentWorld) - Number(b === recentWorld) || plays(a) - plays(b));
  const ideas = (offset) => [worlds[offset % worlds.length], worlds[(offset + 1) % worlds.length]];
  const offer = (offset = 0, greet = false) => {
    const [first, second] = ideas(offset);
    const question = '¿Te apetece ' + INVITATIONS[first.id].ask + ' o ' + INVITATIONS[second.id].ask + '?';
    if (greet && name === 'Carmen') {
      setChat({ offset, text: PIPA_LINES.saludo, choice: null, line: 'saludo' });
      speakPipa('saludo');
      return;
    }
    const text = greet ? '¡Hola, ' + name + '! Me alegra verte. ' + question : question;
    setChat({ offset, text, choice: null });
    speak(text);
  };
  const respond = (world) => {
    const text = INVITATIONS[world.id].reply;
    setChat({ offset: chat.offset, text, choice: world });
    speak(text);
  };
  const sayInChat = (text, choice = null, activity = null, variant = null) => {
    setChat({ offset: chat.offset, text, choice, activity, variant });
    speak(text);
  };
  const speakAboutRabbit = (line, rabbit = 'question') => {
    setChat({ offset: chat?.offset ?? 0, text: PIPA_LINES[line], line, rabbit });
    speakPipa(line);
  };
  const answerRabbit = (answer) => speakAboutRabbit(answer === 'rest' ? 'conejo_descanso' : 'conejo_ruido', 'ready');
  const startRabbitCare = () => go('/a/cuidados/nube-rincon');
  const openChoice = () => {
    if (chat.activity) go('/a/' + chat.activity + (chat.variant ? '/' + chat.variant : ''));
    else if (chat.choice) go('/w/' + chat.choice.id);
  };
  const tellPipa = (text) => {
    const rabbitAnswer = rabbitReply(text, chat.rabbit);
    if (rabbitAnswer === 'open') { startRabbitCare(); return; }
    if (rabbitAnswer) { answerRabbit(rabbitAnswer); return; }
    const reply = understandReply(text, !!chat.choice);
    switch (reply.kind) {
      case 'different': offer(chat.offset + 2); return;
      case 'go': openChoice(); return;
      case 'repeat': repeat(); return;
      case 'slow': if (chat.line) speakPipa(chat.line, 'story'); else speak(chat.text, { pace: 'story' }); return;
      case 'hint':
        if (chat.rabbit === 'question') speakAboutRabbit('conejo_pista');
        else if (chat.rabbit === 'ready') speakAboutRabbit('conejo_vamos', 'ready');
        else sayInChat('Puedes decir el nombre de un animal o elegir una idea de las que te propongo.');
        return;
      case 'bye': finishSession(); sayInChat('¡Hasta luego, ' + name + '! Aquí estaré cuando quieras volver a jugar.'); return;
      case 'askAnimal': sayInChat('Soy Pipa. Me gustan mucho los animales. ¿Cuál te gusta a ti?'); return;
      case 'animal':
        if (reply.animal === 'nube') speakAboutRabbit('conejo');
        else sayInChat(reply.reply, WORLDS.find((world) => world.id === 'lab'), 'cuidados', reply.animal);
        return;
      case 'world': respond(WORLDS.find((world) => world.id === reply.id)); return;
      default: {
        if (chat.rabbit) {
          speakAboutRabbit(chat.rabbit === 'question' ? 'conejo_otro' : 'conejo_vamos', chat.rabbit);
          return;
        }
        const text = 'No te he entendido bien. ¿Te apetece un cuento o prefieres pintar?';
        setChat({ text, offset: 0, choice: null, options: ['lib', 'atelier'] });
        speak(text);
      }
    }
  };
  const begin = () => {
    welcomed = true;
    beginSession();
    setReady(true);
    emote('happy');
    if (st.settings.pipaTips) offer(0, true);
    else if (name === 'Carmen') speakPipa('saludo');
    else speak(S.welcome(name));
  };
  if (!ready) {
    return (
      <main className="welcome">
        <div className="sun" /><div className="cloud c1" /><div className="cloud c2" />
        <WelcomeHeading name={name} />
        <CarmenChar className="welcome-avatar" name={name} />
        <button className="btn go play" aria-label="Entrar a jugar" onClick={begin}>▶</button>
      </main>
    );
  }
  return (
    <main className="home">
      <div className="sun" /><div className="cloud c1" /><div className="cloud c2" /><div className="cloud c3" />
      <svg className="hills" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 140Q180 40 360 130T720 110T1000 90V300H0Z" fill="#bfe8b8" /><path d="M0 200Q250 120 500 190T1000 170V300H0Z" fill="#a4dba0" />
      </svg>
      <WelcomeHeading name={name} />
      <HomeChoices />
      <nav className="portals" aria-label="Mundos">
        {WORLDS.map((w) => (
          <button key={w.id} className="portal" style={{ '--c': w.color }} aria-label={w.name} onClick={() => go(`/w/${w.id}`)}>
            <span className="pe">{w.emoji}</span><span className="pn">{w.name}</span>
          </button>
        ))}
      </nav>
      <div className="friends">
        <button className={`pipa-btn${wave ? ' wave' : ''}`} aria-label={'Saludar a ' + name} onClick={() => { setWave(true); setTimeout(() => setWave(false), 1000); emote('happy'); speak(S.you(name)); }}><CarmenChar className="carmen-friend" name={name} /></button>
        <button className="bubble" onClick={() => chat ? repeat() : offer()} aria-label="Escuchar a Pipa"><span>🔊 Escuchar a Pipa</span></button>
        <Pipa className="bob" onClick={() => { emote('happy'); if (chat) repeat(); else offer(); }} label="Pipa: tócala para saludar" />
      </div>
      {chat && <section className="home-chat" aria-label="Conversación con Pipa">
        <p aria-live="polite">{chat.text}</p>
        <div className="chat-actions">
          {chat.rabbit === 'question' ? <>
            <button className="chip chat-choice" onClick={() => answerRabbit('rest')}>💤 Dejarle descansar</button>
            <button className="chip chat-choice" onClick={() => answerRabbit('noise')}>📣 Hacer ruido</button>
            <button className="chip" onClick={() => speakAboutRabbit('conejo_pista')}>Una pista</button>
          </> : chat.rabbit === 'ready' ? <button className="chip chat-choice" onClick={startRabbitCare}>🐰 Cuidar a Nube</button>
            : chat.choice ? <button className="chip chat-choice" onClick={openChoice}>¡Vamos!</button>
            : (chat.options ? WORLDS.filter((item) => chat.options.includes(item.id)) : ideas(chat.offset)).map((world) => <button key={world.id} className="chip chat-choice" onClick={() => respond(world)}>{world.emoji} {INVITATIONS[world.id].option}</button>)}
          {!chat.rabbit && <button className="chip" onClick={() => speakAboutRabbit('conejo')}>🐰 Hablar de Nube</button>}
          <button className="chip" onClick={() => offer(chat.offset + 2)}>Otra idea</button>
          <button className="chip" aria-label="Cerrar conversación" onClick={() => { stopSpeech(); setChat(null); }}>✕</button>
        </div>
        <div className="row voice-actions"><button className="chip" onClick={stopSpeech}>Parar voz</button><button className="chip" onClick={repeat}>Repetir frase</button></div>
        <ReplyBox onReply={tellPipa} enabled={st.settings.microphone} />
      </section>}
      <button className="corner l" aria-label="Mis dibujos" onClick={() => go('/gallery')}>🖼️</button>
      <button className="corner m" aria-label="Mis descubrimientos" onClick={() => go('/album')}>📒</button>
      <button className="corner r" aria-label="Zona para adultos" onClick={() => go('/parent')}>🔒</button>
    </main>
  );
}

export function World({ id }) {
  const world = WORLDS.find((item) => item.id === id);
  const { bookmarks, acts } = useStore();
  if (!world) return <Home />;
  return (
    <main className="world" style={{ '--c': world.color }}>
      <header className="bar"><HomeBtn /><Prompt say={world.name} show={world.emoji + ' ' + world.name} /></header>
      <nav className="cards" aria-label="Actividades">
        {world.acts.map((activity) => (
          <div key={activity} className="world-card">
          <button className="act-card" onClick={() => go('/a/' + activity)}>
            <span className="ae" aria-hidden="true">{ACT_INFO[activity][1]}</span>
            <b>{ACT_INFO[activity][0]}</b>
            {bookmarks[activity] > 0 && <small>Continuar cuento</small>}
            {ACTS[activity] && acts[activity] && <span className="game-growth" aria-label={'Reto ' + (acts[activity].level + 1) + ' de 3'}>{'✦'.repeat(acts[activity].level + 1)}{'·'.repeat(2 - acts[activity].level)}</span>}
          </button>
          <button className="chip preview-button" aria-label={'Escuchar qué se practica en ' + ACT_INFO[activity][0]}
            onClick={() => speak(lesson(activity)[1])}>🔊 Escuchar</button>
          </div>
        ))}
        {id === 'lab' && <div className="lab-animals" aria-label="Elige un animal">
          <h2>Cuidar a un animal</h2>
          {['toby', 'luna', 'nube', 'pajaro', 'mariposa'].map((animal, index) => <button key={animal} className="chip"
            onClick={() => go('/a/cuidados/' + animal)}>{['🐶 Toby', '🐱 Luna', '🐇 Nube', '🐦 Pájaro', '🦋 Mariposa'][index]}</button>)}
        </div>}
        {id === 'atelier' && <button className="act-card" onClick={() => go('/gallery')}><span className="ae" aria-hidden="true">🖼️</span><b>Mis dibujos</b></button>}
      </nav>
    </main>
  );
}

export function Activity({ id, variant }) {
  const w = WORLDS.find((x) => x.acts.includes(id));
  const st = useStore();
  const scopedSettings = { ...st.settings, difficulty: st.settings.activityLevels?.[id] ?? st.settings.difficulty };
  const currentLevel = effectiveLevel(scopedSettings, st.acts[id]);
  const saved = st.checkpoints[id]?.variant === variant ? st.checkpoints[id] : undefined;
  const [demo, setDemo] = useState(variant !== 'nube-rincon' && !st.acts[id] && !saved?.data?.demoDone);
  const [example, setExample] = useState(null);
  const [inPractice, setInPractice] = useState(false);
  const [pause, setPause] = useState(false);
  const [level, setLevel] = useState(() => saved?.level ?? currentLevel);
  const [rounds] = useState(() => saved?.rounds ?? st.settings.rounds ?? DEFAULT_ROUNDS);
  const [n, setN] = useState(saved?.round ?? 0);
  const [sessionSeed, setSessionSeed] = useState(() => saved?.seed ?? Math.floor(Math.random() * 1000));
  const [res, setRes] = useState(null);
  const Comp = ACTS[id];
  const parts = useRef(saved?.data ?? {});
  const stage = ['Semilla', 'Brote', 'Flor'][level];
  const completion = useRef(false);
  const pending = useRef();
  useEffect(() => () => clearTimeout(pending.current), []);
  useEffect(() => {
    if (!Comp || n >= rounds) return;
    saveCheckpoint(id, { round: n, rounds, seed: sessionSeed, variant, level, data: parts.current });
  }, [id, n, rounds, sessionSeed, variant, level]);
  const solved = (result) => {
    if (completion.current) return;
    completion.current = true;
    const checkpoint = n + 1 < rounds ? { round: n + 1, rounds, seed: sessionSeed, variant } : null;
    const info = award(id, result, checkpoint);
    pending.current = setTimeout(() => {
      sfx.win();
      const p = result?.praise || S.praise(PRAISE[Math.floor(Math.random() * PRAISE.length)], st.settings.name || 'Carmen');
      speak(info.sticker !== null ? S.sticker(p) : p);
      setRes({ ...info, p, grew: scopedSettings.difficulty === 'auto' && info.level > level });
    }, 500);
  };
  if (!Comp) return <Home />;
  const continueRound = () => {
    completion.current = false;
    setPause(false);
    parts.current = {};
    setRes(null);
    setLevel(currentLevel);
    setN(n + 1);
  };
  if (n >= rounds) {
    const following = nextSessionItem(id);
    return (
      <main className="world end" style={{ '--c': w.color }}>
        <h1>🎉 ¡Has terminado!</h1>
        <button className="chip" onClick={() => go('/cuaderno/' + id)}>📒 Guardar en mi cuaderno</button>
        {following && <button className="btn" onClick={() => go('/a/' + following)}>Siguiente en mi rato · {ACT_INFO[following][0]}</button>}
        <div className="row big-row">
          <button className="act-card" onClick={() => { parts.current = {}; setSessionSeed(sessionSeed + 1); setN(0); }}><span className="ae">🔁</span><b>Otra vez</b></button>
          <button className="act-card" onClick={() => go(`/w/${w.id}`)}><span className="ae">{w.emoji}</span><b>Seguir</b></button>
          <button className="act-card" onClick={() => go('/')}><span className="ae">🏠</span><b>Casa</b></button>
        </div>
      </main>
    );
  }
  return (
    <main className="act" style={{ '--c': w.color }}>
      <header className="bar"><HomeBtn to={`/w/${w.id}`} /><div className="activity-progress"><span>{stage} · Nivel {level + 1} de 3</span><span>Ronda {n + 1} de {rounds}</span><div className="dots" aria-label={`Ronda ${n + 1} de ${rounds}`}>{Array.from({ length: rounds }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}</div></div></header>
      <div className="activity-tools"><Favorite id={id} /></div>
      {demo ? <section className="stage activity-demo">
        <h2>{ACT_INFO[id][0]}</h2>
        <Prompt say={lesson(id)[1]} show={lesson(id)[1]} />
        {id === 'primeros-sonidos' && <div className="row">
          {['paquete', 'luna'].map((word) => <button key={word} className="chip" onClick={() => {
            setExample(word);
            speak(word === 'paquete' ? 'Pala y paquete empiezan por pa.' : 'Luna empieza por lu. Busca el dibujo que empieza por pa.');
          }}>{word === 'paquete' ? '📦' : '🌙'} {word}</button>)}
          {example && example !== 'hecho' && <span role="status">{example === 'paquete' ? '¡pa y pa!' : 'Pista · busca pa'}</span>}
        </div>}
        {!inPractice ? <button className="chip" onClick={() => setInPractice(true)}>Practicar con un ejemplo</button>
          : <Comp key="practica" level={0} roundIndex={0} sessionSeed={sessionSeed + 1} variant={variant}
            onSolved={() => { setInPractice(false); setExample('hecho'); speak('Ya has probado un ejemplo. Cuando quieras empezamos a jugar.'); }} />}
        {example === 'hecho' && <p role="status">Ejemplo terminado.</p>}
        <button className="btn" onClick={() => {
          parts.current = { ...parts.current, demoDone: true };
          saveCheckpoint(id, { round: n, rounds, seed: sessionSeed, variant, data: parts.current });
          setDemo(false);
        }}>Probar yo</button>
      </section> : <RoundContext.Provider value={{ id, round: n, rounds, seed: sessionSeed, variant, parts }}>
        <Comp key={n} level={level} roundIndex={n} sessionSeed={sessionSeed} variant={variant} onSolved={solved} />
      </RoundContext.Provider>}
      <Pipa className="buddy" />
      {res && (
        <div className="modal praise" role="status">
          <div className="card">
            <h1>{res.p}</h1>
            {res.grew && <p className="level-up">¡El próximo reto crece!</p>}
            {!res.grew && scopedSettings.difficulty === 'auto' && res.level < level && <p className="level-up">La próxima ronda iremos paso a paso.</p>}
            <div className="star">⭐</div>
            {res.sticker !== null && <div className="newst">{STICKERS[res.sticker % STICKERS.length][0]}<small>¡Pegatina nueva!</small></div>}
            {pause ? <PauseOffer id={id} onContinue={continueRound} /> : <button className="btn go" aria-label="Siguiente" onClick={() => {
              if (breakDue()) setPause(true);
              else continueRound();
            }}>➜</button>}
          </div>
        </div>
      )}
    </main>
  );
}

export function Album() {
  const st = useStore();
  const got = Math.floor(st.stars / STICKER_EVERY);
  return (
    <main className="page album">
      <header className="bar"><HomeBtn /><Prompt say={`Tienes ${st.stars} estrellas y ${Math.min(got, STICKERS.length)} pegatinas.`} show={`⭐ ${st.stars}`} /></header>
      <section className="collection-heading">
        <h1>Mi álbum</h1>
        <p>{Math.min(got, STICKERS.length)} de {STICKERS.length} pegatinas</p>
        <progress value={Math.min(got, STICKERS.length)} max={STICKERS.length} aria-label="Pegatinas descubiertas" />
      </section>
      <div className="stickers">
        {STICKERS.map(([e, name], i) => <div key={name} className={`sticker${i < got ? ' got' : ''}`} aria-label={i < got ? name : 'Pegatina por descubrir'}>{i < got ? e : '❔'}</div>)}
      </div>
    </main>
  );
}
