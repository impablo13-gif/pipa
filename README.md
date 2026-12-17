# Pipa · Mi pequeño mundo

Pipa es una aplicación educativa infantil en español. Reúne siete mundos con 54 actividades, 15 cuentos interactivos y 52 láminas para colorear.

## Abrir la aplicación

```powershell
npm ci
npm run dev
npm test
npm run build
npm run preview
```

La vista de producción funciona sin conexión cuando el navegador termina de preparar los recursos tras la primera visita. El navegador necesita localhost o HTTPS para registrar el servicio sin conexión. Puedes instalar Pipa desde un navegador compatible.

## Progresión y zona para adultos

Los juegos empiezan con rondas breves y ayudas visibles. En dificultad automática, completar tres de cuatro rondas sin ayuda permite avanzar. Los retos más complejos añaden pasos, alternativas o menos pistas, según el juego. Cada actividad conserva su propio progreso.

La zona para adultos permite fijar el nivel, elegir 3, 5 u 8 rondas, reducir el movimiento y ajustar la voz. Los dibujos, marcapáginas, preferencias y progreso se guardan en el navegador. Puedes exportar una copia JSON y restaurarla, o descargar cada dibujo como PNG desde la galería.

El atlas ofrece filtros por continente y fichas con datos y elementos para explorar. El taller tiene lienzo libre, puntos para unir, deshacer y rehacer, y láminas filtrables por tema y nivel de detalle.

## Conversación y cuidados

Pipa propone juegos en la portada. Carmen puede tocar una respuesta o escribir con sus palabras. Las respuestas sobre animales pueden iniciar un cuidado específico. La conversación se borra al salir de la portada. El botón Hablar aparece cuando el navegador tiene reconocimiento de voz en español disponible en el dispositivo.

En el laboratorio, el huerto y los cuidados de animales cambian de caso entre rondas. Cada acción muestra su efecto y una explicación antes de pasar al siguiente paso.

## Juego en familia

En la portada aparecen propuestas por tipo de juego, favoritos y el acceso a la página, el dibujo o la ronda que quedó pendiente. **Mi rato** propone un recorrido corto. En la zona para adultos se ajustan el tiempo, el nivel de cada juego, el perfil, el acceso al micrófono y el tamaño de letra.

La zona para adultos distingue los cuentos completados, la exploración y las rondas de práctica. También comprueba qué audios se han preparado para jugar sin internet. Las copias completas trasladan los perfiles junto con sus dibujos y marcapáginas. La importación de solo dibujos añade a la galería del perfil activo los dibujos del perfil que estaba activo al exportar.

## Voz local y grabaciones de ElevenLabs

En la zona para adultos se pueden comparar el saludo, una pista para Nube y una pregunta de cuento. Para preparar solo estas frases y los turnos del diálogo, usa `node scripts/gen-voice.mjs --dialogue --dry`. Omite `--dry` para generarlas con la voz configurada y la cuota disponible.

Pipa prioriza una voz local de español de España cuando está disponible. Ajusta el ritmo y el tono en la zona para adultos. Las grabaciones incluidas se pueden priorizar o usar como respaldo. Cuando una frase carece de grabación, Pipa intenta leerla con una voz instalada.

Las grabaciones se generan de forma opcional desde el equipo de desarrollo. Define `ELEVENLABS_API_KEY` y `ELEVENLABS_VOICE_ID` en el entorno o en `.env.local`.

```powershell
node scripts/gen-voice.mjs --dry
node scripts/gen-voice.mjs
```

La primera orden enumera las frases sin usar el servicio. La segunda utiliza la cuota de ElevenLabs y puede reanudarse. El navegador usa los MP3 locales y la voz del dispositivo.
