/** Offline script-reading guides, not accent-perfect phonetic transcription. */
export type RegionalPronunciationLanguage = "hi" | "mr" | "ne" | "te" | "kn" | "ml";
const BASES = { hi: 0x0900, mr: 0x0900, ne: 0x0900, te: 0x0c00, kn: 0x0c80, ml: 0x0d00 };
const VOWELS: Record<number, string> = {
  5: "a", 6: "ā", 7: "i", 8: "ī", 9: "u", 10: "ū", 11: "ṛ", 12: "ḷ",
  14: "e", 15: "ē", 16: "ai", 18: "o", 19: "ō", 20: "au", 96: "ṝ", 97: "ḹ",
};
const CONSONANTS: Record<number, string> = {
  21: "k", 22: "kh", 23: "g", 24: "gh", 25: "ṅ", 26: "c", 27: "ch", 28: "j", 29: "jh", 30: "ñ",
  31: "ṭ", 32: "ṭh", 33: "ḍ", 34: "ḍh", 35: "ṇ", 36: "t", 37: "th", 38: "d", 39: "dh", 40: "n", 41: "ṉ",
  42: "p", 43: "ph", 44: "b", 45: "bh", 46: "m", 47: "y", 48: "r", 49: "ṟ", 50: "l", 51: "ḷ", 52: "ḻ",
  53: "v", 54: "ś", 55: "ṣ", 56: "s", 57: "h",
};
const SIGNS: Record<number, string> = {
  62: "ā", 63: "i", 64: "ī", 65: "u", 66: "ū", 67: "ṛ", 68: "ṝ", 70: "e", 71: "ē", 72: "ai",
  74: "o", 75: "ō", 76: "au", 98: "ḷ", 99: "ḹ",
};
const NUKTA: Record<number, string> = { 21: "q", 22: "kh", 23: "gh", 28: "z", 33: "ṛ", 34: "ṛh", 43: "f", 47: "y" };
const CHILLU: Record<string, string> = { "ൺ": "ṇ", "ൻ": "n", "ർ": "r", "ൽ": "l", "ൾ": "ḷ", "ൿ": "k" };

export function regionalToLatin(text: string, lang: RegionalPronunciationLanguage): string {
  const base = BASES[lang];
  const devanagari = lang === "hi" || lang === "mr" || lang === "ne";
  const normalized = text.normalize("NFC");
  // Older Malayalam encodes a vowel-less chillu as consonant + virama + ZWJ.
  const chars = [...normalized.replace(/[\u200B-\u200D\uFEFF]/g, "")];
  const offset = (char?: string) => char ? char.codePointAt(0)! - base : -1;
  const vowel = (map: Record<number, string>, key: number) =>
    devanagari && (key === 15 || key === 71) ? "e" : devanagari && (key === 19 || key === 75) ? "o" : map[key];
  let output = "";
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const code = offset(char);
    if (lang === "ml" && CHILLU[char]) { output += CHILLU[char]; continue; }
    // Devanagari precomposed nukta consonants (क़…य़).
    let consonant = CONSONANTS[code] ?? (devanagari ? ({ 88: "q", 89: "kh", 90: "gh", 91: "z", 92: "ṛ", 93: "ṛh", 94: "f", 95: "y" } as Record<number, string>)[code] : undefined);
    if (consonant) {
      if (devanagari && offset(chars[i + 1]) === 60) { consonant = NUKTA[code] ?? consonant; i++; }
      const next = offset(chars[i + 1]);
      if (next === 77) { output += consonant; i++; }
      else if (SIGNS[next]) { output += consonant + vowel(SIGNS, next); i++; }
      else {
        // Remove common final schwa in modern Devanagari languages, never Sanskrit.
        // Internal schwa and dialect-specific readings remain approximate.
        const wordEnd = !chars[i + 1] || /[\s\p{P}\p{N}]/u.test(chars[i + 1]);
        const hasEarlierLetter = i > 0 && offset(chars[i - 1]) >= 5 && offset(chars[i - 1]) <= 99;
        output += consonant + (devanagari && wordEnd && hasEarlierLetter ? "" : "a");
      }
    } else if (VOWELS[code]) output += vowel(VOWELS, code);
    else if (SIGNS[code]) output += vowel(SIGNS, code);
    else if (code === 1) output += "m̐";
    else if (code === 2) output += devanagari ? "ṃ" : "m";
    else if (code === 3) output += "ḥ";
    else if (code >= 102 && code <= 111) output += String(code - 102);
    else if (char === "।" || char === "॥") output += char === "।" ? "." : "..";
    else if (code === 61) output += "’";
    else if (code !== 77 && code !== 60) output += char;
  }
  return output;
}