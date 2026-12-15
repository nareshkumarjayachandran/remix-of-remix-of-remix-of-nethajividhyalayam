/** Offline Devanagari → Latin pronunciation guide; retain Sanskrit's inherent vowels. */
const VOWELS: Record<string, string> = {
  अ: "a", आ: "ā", इ: "i", ई: "ī", उ: "u", ऊ: "ū", ऋ: "ṛ", ॠ: "ṝ",
  ऌ: "ḷ", ॡ: "ḹ", ए: "e", ऐ: "ai", ओ: "o", औ: "au",
};
const CONSONANTS: Record<string, string> = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "ṅ", च: "c", छ: "ch", ज: "j", झ: "jh", ञ: "ñ",
  ट: "ṭ", ठ: "ṭh", ड: "ḍ", ढ: "ḍh", ण: "ṇ", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", व: "v", श: "ś", ष: "ṣ", स: "s", ह: "h", ळ: "ḷ",
};
const SIGNS: Record<string, string> = {
  "ा": "ā", "ि": "i", "ी": "ī", "ु": "u", "ू": "ū", "ृ": "ṛ", "ॄ": "ṝ", "ॢ": "ḷ", "ॣ": "ḹ",
  "े": "e", "ै": "ai", "ो": "o", "ौ": "au",
};
const MARKS: Record<string, string> = { "ं": "ṃ", "ः": "ḥ", "ँ": "m̐", "ऽ": "’", "ॐ": "oṃ", "।": ".", "॥": ".." };

export function sanskritToLatin(text: string): string {
  // Join controls used in conjuncts (including Google output) are not pronounced.
  const chars = [...text.normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g, "")];
  let output = "";
  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    const consonant = CONSONANTS[char];
    if (consonant) {
      if (chars[i + 1] === "़") i++; // Nukta is not a Sanskrit vowel.
      const next = chars[i + 1];
      if (next === "्") { output += consonant; i++; }
      else if (SIGNS[next]) { output += consonant + SIGNS[next]; i++; }
      else output += consonant + "a";
    } else if (VOWELS[char]) output += VOWELS[char];
    else if (MARKS[char]) output += MARKS[char];
    else if (char >= "०" && char <= "९") output += String(char.charCodeAt(0) - "०".charCodeAt(0));
    else if (char !== "्" && char !== "़") output += SIGNS[char] ?? char;
  }
  return output;
}