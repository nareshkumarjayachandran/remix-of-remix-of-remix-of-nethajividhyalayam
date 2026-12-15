/** Shared language catalogue for the interface and request validation. */
export const TRANSLATOR_LANGUAGES = [
  ["en", "English", "en-IN", "International"], ["ta", "Tamil · தமிழ்", "ta-IN", "Indian & regional"],
  ["hi", "Hindi · हिन्दी", "hi-IN", "Indian & regional"], ["te", "Telugu · తెలుగు", "te-IN", "Indian & regional"],
  ["ml", "Malayalam · മലയാളം", "ml-IN", "Indian & regional"], ["kn", "Kannada · ಕನ್ನಡ", "kn-IN", "Indian & regional"],
  ["bn", "Bengali · বাংলা", "bn-IN", "Indian & regional"], ["mr", "Marathi · मराठी", "mr-IN", "Indian & regional"],
  ["gu", "Gujarati · ગુજરાતી", "gu-IN", "Indian & regional"], ["pa", "Punjabi · ਪੰਜਾਬੀ", "pa-IN", "Indian & regional"],
  ["ur", "Urdu · اردو", "ur-IN", "Indian & regional"], ["or", "Odia · ଓଡ଼ିଆ", "or-IN", "Indian & regional"],
  ["as", "Assamese · অসমীয়া", "as-IN", "Indian & regional"], ["ne", "Nepali · नेपाली", "ne-NP", "Indian & regional"],
  ["si", "Sinhala · සිංහල", "si-LK", "Indian & regional"], ["sa", "Sanskrit · संस्कृतम्", "sa-IN", "Indian & regional"],
  ["es", "Spanish · Español", "es-ES", "International"], ["fr", "French · Français", "fr-FR", "International"],
  ["de", "German · Deutsch", "de-DE", "International"], ["it", "Italian · Italiano", "it-IT", "International"],
  ["pt", "Portuguese · Português", "pt-BR", "International"], ["ar", "Arabic · العربية", "ar-SA", "International"],
  ["zh", "Chinese · 中文", "zh-CN", "International"], ["ja", "Japanese · 日本語", "ja-JP", "International"],
  ["ko", "Korean · 한국어", "ko-KR", "International"], ["ru", "Russian · Русский", "ru-RU", "International"],
  ["tr", "Turkish · Türkçe", "tr-TR", "International"], ["th", "Thai · ไทย", "th-TH", "International"],
  ["vi", "Vietnamese · Tiếng Việt", "vi-VN", "International"], ["id", "Indonesian · Bahasa Indonesia", "id-ID", "International"],
  ["ms", "Malay · Bahasa Melayu", "ms-MY", "International"], ["fil", "Filipino", "fil-PH", "International"],
  ["nl", "Dutch · Nederlands", "nl-NL", "International"], ["pl", "Polish · Polski", "pl-PL", "International"],
  ["uk", "Ukrainian · Українська", "uk-UA", "International"], ["fa", "Persian · فارسی", "fa-IR", "International"],
  ["he", "Hebrew · עברית", "he-IL", "International"], ["sw", "Swahili · Kiswahili", "sw-KE", "International"],
] as const;
export type TranslatorLanguage = typeof TRANSLATOR_LANGUAGES[number][0];
export const translatorLanguageCodes = TRANSLATOR_LANGUAGES.map(l => l[0]);
export const translatorLanguageName = (code: TranslatorLanguage) => TRANSLATOR_LANGUAGES.find(l => l[0] === code)![1].split(" · ")[0];
