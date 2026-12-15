const OPEN_QUESTION = /^(?:(?:a|con|de|desde|en|para|por)\s+)?(?:qué|quién(?:es)?|cuál(?:es)?|cuándo|cómo|dónde|adónde|cuánt[oa]s?)(?=\s|[?!]|$)/iu;

export function speechDelivery(text, rate, style) {
  const spoken = text.trim().replace(/\s+/gu, ' ').replace(/^(¡?Hola),\s+/iu, '$1 ');
  const question = spoken.match(/¿\s*([^?]*)/u)?.[1];
  const open = question !== undefined && OPEN_QUESTION.test(question);
  const closed = question !== undefined && !open;
  if (style !== 'sweet') {
    return { spoken, rate, pitch: closed ? 1.06 : open ? 1.03 : 1 };
  }
  return {
    spoken,
    rate: Math.max(0.9, rate - (open ? 0.045 : closed ? 0.025 : 0)),
    pitch: closed ? 1.14 : open ? 1.09 : spoken.includes('¡') ? 1.10 : 1.06,
  };
}
