function stripDiacritics(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function leetFold(s) {
  return s.replace(/[0@413$57]/g, (c) =>
    (
      {
        "0": "o",
        "@": "a",
        "4": "a",
        "3": "e",
        "1": "i",
        "$": "s",
        "5": "s",
        "7": "t",
      }
    )[c] ?? c,
  );
}

const BLOCKED = new Set(
  [
    "bicha",
    "boceta",
    "bosta",
    "buceta",
    "cacete",
    "caralho",
    "crl",
    "crlh",
    "krl",
    "krlh",
    "corno",
    "cu",
    "cuzao",
    "cusao",
    "escroto",
    "escrota",
    "fdp",
    "foda",
    "fodase",
    "fodas",
    "foder",
    "fodido",
    "fuck",
    "gozar",
    "hitler",
    "macaco",
    "merda",
    "mierda",
    "motherfucker",
    "nazi",
    "nazista",
    "nigger",
    "porra",
    "puta",
    "puto",
    "putaria",
    "punheta",
    "piranha",
    "rape",
    "retardado",
    "retardada",
    "shit",
    "sh1t",
    "tesao",
    "vadia",
    "vagabunda",
    "vagabundo",
    "viado",
    "xota",
    "xoxota",
    "xxx",
    "p0rra",
    "p0rr4",
    "f0da",
    "merd",
    "put4",
    "pnc",
    "vsf",
    "vtnc",
    "tmnc",
    "pqp",
  ].map((w) => leetFold(stripDiacritics(w))),
);

const BLOCKED_PHRASES = [
  "vai se foder",
  "vai tomar no cu",
  "filho da puta",
  "filha da puta",
  "va se foder",
  "te foder",
  "sua mae",
  "tua mae",
  "sua mãe",
  "tua mãe",
  "teu cu",
].map((p) =>
  leetFold(
    stripDiacritics(p)
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
  ),
);

function tokensFromName(raw) {
  const folded = leetFold(stripDiacritics(raw));
  return folded
    .split(/[^a-z0-9]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

export function nameContainsProfanity(raw) {
  if (!raw || typeof raw !== "string") return false;
  const normPhrase = leetFold(
    stripDiacritics(raw)
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
  );
  for (const phrase of BLOCKED_PHRASES) {
    if (phrase.length >= 4 && normPhrase.includes(phrase)) return true;
  }
  for (const t of tokensFromName(raw)) {
    const w = leetFold(stripDiacritics(t));
    if (w.length < 2) continue;
    if (BLOCKED.has(w)) return true;
  }
  return false;
}
