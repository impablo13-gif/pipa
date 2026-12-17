const OPEN_QUESTION = /^(?:(?:a|con|de|desde|en|para|por)\s+)?(?:qué|quién(?:es)?|cuál(?:es)?|cuándo|cómo|dónde|adónde|cuánt[oa]s?)(?=\s|[?!]|$)/iu;

const TWO_OPTIONS = /\s+o\s+(?:prefieres\b|quieres\b|(?:hacemos|vamos|dejas|dejo|dejamos|miramos|ponemos|jugamos)\b)/iu;

export function speechDelivery(text, rate, style) {
  const spoken = text.trim().replace(/\s+/gu, ' ').replace(/^(¡?Hola),\s+/iu, '$1 ');
  const question = spoken.match(/¿\s*([^?]*)/u)?.[1];
  const open = question !== undefined && OPEN_QUESTION.test(question);
  const alternative = !open && question !== undefined && TWO_OPTIONS.test(question);
  const closed = question !== undefined && !open && !alternative;
  if (style !== 'sweet') {
    return { spoken, rate, pitch: closed ? 1.06 : alternative ? 1.04 : open ? 1.03 : 1 };
  }
  return {
    spoken,
    rate: Math.max(0.9, rate - (open ? 0.045 : alternative ? 0.035 : closed ? 0.025 : 0)),
    pitch: closed ? 1.14 : alternative ? 1.11 : open ? 1.09 : spoken.includes('¡') ? 1.10 : 1.06,
  };
}

export function speechPlan(text, rate, style) {
  const single = speechDelivery(text, rate, style);
  const questionAt = single.spoken.indexOf('¿');
  if (style !== 'sweet' || questionAt < 0) return [single];
  const setup = single.spoken.slice(0, questionAt).trimEnd();
  const end = single.spoken.indexOf('?', questionAt);
  const after = end < 0 ? '' : single.spoken.slice(end + 1).trim();
  const splitSetup = setup.length >= 34 && /[.!]$/.test(setup) && !/^¡?Hola\b/iu.test(setup);
  if (!splitSetup && !after) return [single];
  const parts = splitSetup ? [setup] : [];
  parts.push(single.spoken.slice(splitSetup ? questionAt : 0, after ? end + 1 : undefined));
  if (after) parts.push(after);
  return parts.map((part) => speechDelivery(part, rate, style));
}
