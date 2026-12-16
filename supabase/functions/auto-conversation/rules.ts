export function detectedCode(value: string) {
  const aliases: Record<string, string> = { english: "en", tamil: "ta", hindi: "hi", telugu: "te", kannada: "kn", malayalam: "ml", marathi: "mr", nepali: "ne", sanskrit: "sa", french: "fr", german: "de", spanish: "es", arabic: "ar", chinese: "zh", mandarin: "zh", japanese: "ja", korean: "ko", portuguese: "pt", russian: "ru", italian: "it", bengali: "bn", gujarati: "gu", punjabi: "pa", urdu: "ur", sinhala: "si", burmese: "my", thai: "th", vietnamese: "vi", indonesian: "id", malay: "ms", filipino: "fil", tagalog: "fil", turkish: "tr", persian: "fa", swahili: "sw", dutch: "nl", polish: "pl", ukrainian: "uk", hebrew: "he", assamese: "as", odia: "or" };
  const normalized = value.toLowerCase().split(/[-_]/)[0];
  return aliases[normalized] || (normalized === "tl" ? "fil" : normalized);
}
export function conversationDirection(detected: string, languages: string[]) {
  const from = detectedCode(detected);
  if (!languages.includes(from)) throw new Error("Speech was not identified as either selected language. Speak one language per phrase, or change the selected languages.");
  return { from, to: languages.find(l => l !== from)! };
}
