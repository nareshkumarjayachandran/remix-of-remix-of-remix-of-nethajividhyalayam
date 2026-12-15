/** Instant offline Tamil-script → Tanglish (English letters) transliteration. */
const VOWELS: Record<string, string> = { "அ": "a", "ஆ": "aa", "இ": "i", "ஈ": "ee", "உ": "u", "ஊ": "oo", "எ": "e", "ஏ": "ae", "ஐ": "ai", "ஒ": "o", "ஓ": "oa", "ஔ": "au", "ஃ": "h" };
const CONS: Record<string, string> = { "க": "k", "ங": "ng", "ச": "s", "ஞ": "nj", "ட": "d", "ண": "n", "த": "th", "ந": "n", "ப": "p", "ம": "m", "ய": "y", "ர": "r", "ல": "l", "வ": "v", "ழ": "zh", "ள": "l", "ற": "r", "ன": "n", "ஜ": "j", "ஷ": "sh", "ஸ": "s", "ஹ": "h" };
const SIGNS: Record<string, string> = { "ா": "aa", "ி": "i", "ீ": "ee", "ு": "u", "ூ": "oo", "ெ": "e", "ே": "ae", "ை": "ai", "ொ": "o", "ோ": "oa", "ௌ": "au" };
const PULLI = "்";

export function tamilToTanglish(text: string): string {
  let out = "";
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (c === "க" && chars[i + 1] === PULLI && chars[i + 2] === "ஷ") { out += "ksh"; i += 2; if (chars[i + 1] === PULLI) i++; else if (SIGNS[chars[i + 1]]) out += SIGNS[chars[++i]]; else out += "a"; continue; }
    if (CONS[c]) {
      const next = chars[i + 1];
      if (next === PULLI) { out += CONS[c]; i++; }
      else if (SIGNS[next]) { out += CONS[c] + SIGNS[next]; i++; }
      else out += CONS[c] + "a";
    } else if (VOWELS[c]) out += VOWELS[c];
    else if (c === PULLI || SIGNS[c]) continue;
    else out += c;
  }
  return out.replace(/(^|[\s.,!?])([a-z])/g, (_m, p, l) => p + l.toUpperCase());
}

export const hasTamil = (text: string) => /[\u0B80-\u0BFF]/.test(text);
