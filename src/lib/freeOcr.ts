import type { TLang } from "./liveTranslator";

/** Tesseract language packs for in-browser OCR; runs on the visitor's device with no server or AI. */
const OCR: Partial<Record<TLang, string>> = { en: "eng", ta: "tam", hi: "hin", te: "tel", ml: "mal", kn: "kan", bn: "ben", mr: "mar", gu: "guj", pa: "pan", ur: "urd", or: "ori", ne: "nep", si: "sin", sa: "san", es: "spa", fr: "fra", de: "deu", it: "ita", pt: "por", ar: "ara", zh: "chi_sim", ja: "jpn", ko: "kor", ru: "rus", tr: "tur", th: "tha", vi: "vie", id: "ind", ms: "msa", fil: "tgl", nl: "nld", pl: "pol", uk: "ukr", fa: "fas", he: "heb", sw: "swa" };
export const ocrLanguage = (lang: TLang) => OCR[lang] ? (lang === "en" ? "eng" : `${OCR[lang]}+eng`) : "eng";

export async function readPhotoText(image: Blob, lang: TLang, signal?: AbortSignal): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(ocrLanguage(lang));
  const stop = () => void worker.terminate();
  signal?.addEventListener("abort", stop, { once: true });
  try {
    const { data } = await worker.recognize(image);
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    return data.text.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  } finally { signal?.removeEventListener("abort", stop); stop(); }
}
