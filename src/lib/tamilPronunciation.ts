/** Approximate Tamil-script reading of the existing Latin guide; never a translation. */
const VOWELS: Record<string, [string, string]> = {
  a: ["அ", ""], ā: ["ஆ", "ா"], i: ["இ", "ி"], ī: ["ஈ", "ீ"],
  u: ["உ", "ு"], ū: ["ஊ", "ூ"], e: ["எ", "ெ"], ē: ["ஏ", "ே"],
  ai: ["ஐ", "ை"], o: ["ஒ", "ொ"], ō: ["ஓ", "ோ"], au: ["ஔ", "ௌ"],
  ṛ: ["ரு", "்ரு"], ṝ: ["ரூ", "்ரூ"],
};
const CONSONANTS: Record<string, string> = {
  kh: "க", gh: "க", ch: "ச", jh: "ஜ", ṭh: "ட", ḍh: "ட", th: "த", dh: "த", ph: "ப", bh: "ப",
  k: "க", g: "க", ṅ: "ங", c: "ச", j: "ஜ", ñ: "ஞ", ṭ: "ட", ḍ: "ட", ṇ: "ண",
  t: "த", d: "த", n: "ந", ṉ: "ன", p: "ப", b: "ப", m: "ம", y: "ய", r: "ர", ṟ: "ற",
  l: "ல", ḷ: "ள", ḻ: "ழ", v: "வ", w: "வ", ś: "ஷ", ṣ: "ஷ", s: "ஸ", h: "ஹ", ḥ: "ஹ்", ṃ: "ம்", ṁ: "ம்",
};
export function latinToTamilPronunciation(text: string): string {
  const chars = [...text.normalize("NFC").toLowerCase()];
  let output = "";
  for (let i = 0; i < chars.length; i++) {
    const pair = chars[i] + (chars[i + 1] ?? "");
    const consonantKey = CONSONANTS[pair] ? pair : chars[i];
    const consonant = CONSONANTS[consonantKey];
    if (consonant) {
      i += consonantKey.length - 1;
      const vowelPair = (chars[i + 1] ?? "") + (chars[i + 2] ?? "");
      const vowelKey = VOWELS[vowelPair] ? vowelPair : chars[i + 1];
      const vowel = VOWELS[vowelKey];
      output += consonant + (vowel ? vowel[1] : consonant.endsWith("்") ? "" : "்");
      if (vowel) i += [...vowelKey].length;
    } else if (VOWELS[pair]) { output += VOWELS[pair][0]; i++; }
    else output += VOWELS[chars[i]]?.[0] ?? chars[i];
  }
  return output;
}