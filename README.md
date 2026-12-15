# Pipa · Mi pequeño mundo

App educativa infantil (4–6 años) en español: 6 mundos, 12 actividades jugables, dibujo real, voz del dispositivo, 100 % local y sin conexión.

## Instalar y ejecutar
```powershell
cd C:\Users\impab\Desktop\Carmen
npm install
npm run dev        # desarrollo: http://localhost:5173
npm test           # 14 pruebas
npm run build      # genera dist/
npm run preview    # sirve dist/ en http://localhost:4173
```
Instalación como PWA: abre la URL de `preview` (o el sitio donde alojes `dist/`) en Chrome/Edge → icono «Instalar» de la barra de direcciones. Tras la primera carga online funciona sin Internet: el Service Worker precarga todo en la instalación (solo se registra en `localhost` o HTTPS).

## Guía para adultos
- **Candado 🔒** (esquina inferior): pide una multiplicación (6–9 × 6–9). Dentro: voz/sonido/volumen, dificultad automática o fija, progreso por actividad, exportar/restaurar copia JSON, borrar todo.
- **Dificultad**: automática según aciertos sin ayuda (no usa el tiempo). Exploradora ≈4 años, Descubridora ≈5, Aventurera ≈6; Carmen nunca ve estas etiquetas.
- **Recompensas**: ⭐ por cada ronda terminada (no hay fallo posible) y una pegatina cada 5 estrellas. Nada se pierde ni caduca.
- **Dibujos**: 💾 los guarda en «Mis dibujos». Eliminarlos exige la comprobación de adultos.
- **Pipa y la voz**: Pipa (el búho) saluda por su nombre («¡Hola, Carmen!», editable en la zona de adultos), mueve el pico al hablar, salta al acertar y ladea la cabeza al fallar; tocarla repite la última frase. La voz es una voz española **instalada en el dispositivo** (en Windows: Laura, Helena o Pablo); se elige en la zona de adultos. No se usan voces «en línea» porque enviarían el texto a un servidor. Sin voz quedan el texto corto y los sonidos.

## Catálogo de actividades (todas funcionales)
| Mundo | Actividades |
|---|---|
| Atelier | Lienzo libre (lápiz, rotulador, pincel, goma, 3 grosores, 10 colores, sellos y formas, 5 fondos, deshacer, hoja nueva, guardar) · Colorear (3 plantillas) · Galería |
| Vuelta al mundo | ¿Dónde vive? (animal → continente) · Banderas (8, incl. España y Galicia) |
| Bosque de los números | Recoge manzanas (contar y arrastrar, 1–9) · Más y menos (sumas/restas visuales) |
| Máquina del tiempo | Ordena el tiempo (3–5 épocas) · ¿De qué época? (pista hablada) |
| Laboratorio | La planta (luz y agua) · Mezcla colores (pintura) |
| Isla de los acertijos | Parejas (3/4/6) · ¿Qué sigue? (series AB, AAB/ABB, ABC) |

## Estructura
`src/content.js` datos · `src/gen.js` generadores puros (testeados) · `src/adapt.js` motor de dificultad · `src/store.js` estado + IndexedDB · `src/audio.js` voz, sonidos y estado de Pipa · `src/acts.jsx` 10 actividades · `src/Atelier.jsx` lienzo y galería · `src/Screens.jsx` inicio/mundos/ronda/álbum · `src/Parent.jsx` zona adultos · `public/sw.js` offline.

## Decisiones
React + Vite, CSS propio; sin Tailwind, Framer Motion ni TypeScript (no aportaban valor aquí). Sin fuentes ni recursos externos. En `dist/` hay una CSP que bloquea cualquier conexión externa. Sin cuentas ni analítica.

## Estado (2026-12-15)
**Verificado** en el navegador integrado (build de producción): las 12 pantallas cargan; ronda completa con recompensa; dibujo, deshacer, guardado y galería; persistencia en IndexedDB tras recargar; puerta de adultos (rechaza respuesta errónea); diseño móvil de inicio y banderas. 14 pruebas automáticas pasan (adaptación, 200 rondas × 3 niveles por generador, contenido, validación de copias).

**Offline verificado** en Chrome real: tras la primera carga el Service Worker queda activo con 8 recursos en caché, y con la red cortada la app recarga y se juega. La voz en español funciona en este PC (3 voces locales; el pico de Pipa se anima al hablar).

**No verificado**: la voz en el dispositivo de Carmen (puede sonar robótica según el sistema; una voz natural instalada mejora mucho); exportar/restaurar por interfaz (solo la validación está testeada); tablet; pruebas con Carmen (no se han hecho ni se simulan).

**Límites**: ilustración basada en emoji y dos personajes SVG sencillos (Carmen, Pipa); la dirección artística de nivel comercial sigue pendiente. Nombre «Pipa» sin comprobar como marca/dominio. Sin Playwright ni auditoría con lector de pantalla. El benchmarking de referentes y la búsqueda de Skills no se hicieron con investigación en vivo y no se instaló ninguna Skill. El cumplimiento RGPD/LOPDGDD **no** está certificado: solo hay privacidad por diseño (nada sale del dispositivo).

**Próximos pasos**: probar PWA/offline en Chrome; iconos PNG; sesión supervisada con Carmen; más contenido (Fase 4); ilustraciones propias; Playwright y auditoría de accesibilidad.

## Voz de ElevenLabs (opcional, se pregraba una sola vez)
La app **no** llama a ElevenLabs ni lleva ninguna clave: el script `scripts/gen-voice.mjs` genera los mp3 de las 227 frases fijas de Pipa (≈7.100 caracteres) en `public/voice/` y la app los reproduce desde ahí, también sin conexión. Si una frase no está grabada (p. ej. cambias el nombre de la niña o el recuento del álbum) se usa la voz del sistema.
1. Crea `.env.local` en la raíz con `ELEVENLABS_API_KEY=...` y `ELEVENLABS_VOICE_ID=...` (está en `.gitignore`).
2. `node scripts/gen-voice.mjs --dry` cuenta frases y caracteres sin usar la clave; `node scripts/gen-voice.mjs` genera lo que falte (reanudable; `LIMIT=5` para probar con 5 frases).
3. `npm run build`. Se envían a ElevenLabs solo esas frases (incluyen el nombre «Carmen» en los saludos), nunca dibujos ni progreso.

## Referencias del sector
Ver [replica/recon.md](replica/recon.md). Catálogo de dibujos: `src/drawings.js` (38 láminas, relleno al tocar). Skills de ElevenLabs instaladas en `.claude/skills/`.
