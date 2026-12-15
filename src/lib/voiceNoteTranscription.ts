import type { TLang } from "./liveTranslator";
import { prepareAudio, validateMediaFile } from "./translatorMedia";
import { supabase } from "@/integrations/supabase/client";

export type VoiceNoteProvider = "auto" | "local" | "groq" | "google";
// Only automatic mode may move from the explicitly permitted cloud service to local processing.
export async function runTranscriptionSequence(consent: boolean, signal: AbortSignal, progress: (text: string) => void, groq: () => Promise<string>, local: () => Promise<string>) {
  if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
  if (consent) {
    try {
      const text = await groq();
      if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
      if (text.trim()) return text;
      progress("Groq detected no speech. Trying on-device Whisper…");
    } catch {
      if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
      progress("Groq unavailable. Trying on-device Whisper…");
    }
  } else progress("Groq skipped: sharing not allowed. Using on-device Whisper…");
  if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
  return local();
}
export function validateVoiceProvider(provider: VoiceNoteProvider, consent: boolean) {
  if (provider === "google") throw new Error("Google Speech-to-Text is off to prevent Google charges.");
  if (provider === "groq" && !consent) throw new Error("Allow sending this recording to Groq first.");
}
// These catalogue languages are not supported by multilingual Whisper.
export function whisperLanguage(lang: TLang) {
  if (lang === "or" || lang === "as" || lang === "sa") throw new Error("Whisper does not support this selected language. Use Live captions if your browser supports it.");
  return lang === "fil" ? "tl" : lang;
}
export function recognizeOnDevice(samples: Float32Array, lang: TLang, signal: AbortSignal, progress: (text: string) => void): Promise<string> {
  if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
  const language = whisperLanguage(lang);
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./voiceNoteWhisper.worker.ts", import.meta.url), { type: "module" });
    const finish = () => { worker.terminate(); signal.removeEventListener("abort", abort); };
    const abort = () => { finish(); reject(new DOMException("Transcription cancelled", "AbortError")); };
    signal.addEventListener("abort", abort, { once: true });
    worker.onerror = () => { finish(); reject(new Error("Could not load on-device Whisper. Check your internet connection for the model download or try Chrome/Edge.")); };
    worker.onmessage = ({ data }) => {
      if (data.status === "progress") progress(data.message);
      if (data.status === "done") { finish(); resolve(data.text); }
      if (data.status === "error") { finish(); reject(new Error(data.message)); }
    };
    worker.postMessage({ samples, language }, [samples.buffer]);
  });
}
export async function transcribeVoiceNote(file: Blob, lang: TLang, provider: VoiceNoteProvider, consent: boolean, signal: AbortSignal, progress: (text: string) => void) {
  validateVoiceProvider(provider, consent); whisperLanguage(lang); validateMediaFile(file, "audio"); if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
  progress("Reading your voice note…");
  const wav = await prepareAudio(file); if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
  const bytes = await wav.arrayBuffer(); if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
  const local = async () => {
    const view = new DataView(bytes);
    const samples = new Float32Array((bytes.byteLength - 44) / 2);
    for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(44 + i * 2, true) / 32768;
    progress("Loading on-device Whisper… First use downloads the speech model; audio stays here.");
    return recognizeOnDevice(samples, lang, signal, progress);
  };
  const groq = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
    if (!session) throw new Error("Sign in as school staff to use the school’s Groq account, or select On-device Whisper.");
    const body = new FormData(); body.set("audio", wav, "note.wav"); body.set("language", lang); body.set("consent", "true");
    progress("Sending this voice note to Groq…");
    const request = new AbortController();
    const cancel = () => request.abort();
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) request.abort();
    const timer = setTimeout(() => request.abort(), 15000);
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/voice-note-transcribe`, {
        method: "POST", signal: request.signal, headers: { Authorization: `Bearer ${session.access_token}`, apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY }, body,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.text !== "string") throw new Error(result.error ?? "Groq transcription failed.");
      return result.text;
    } finally { clearTimeout(timer); signal.removeEventListener("abort", cancel); }
  };
  if (provider === "auto") return runTranscriptionSequence(consent, signal, progress, groq, local);
  return provider === "local" ? local() : groq();
}
