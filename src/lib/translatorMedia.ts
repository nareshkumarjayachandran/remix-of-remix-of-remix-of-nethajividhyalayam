import { TLang } from "./liveTranslator";
export const MEDIA_LIMIT = 20 * 1024 * 1024;
export const NOTE_SECONDS = 180;
export function validateMediaUrl(raw: string) {
  let url: URL;
  try { url = new URL(raw); } catch { throw new Error("Paste a complete HTTPS media link."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Use a public HTTPS media link without login details.");
  if (/^(localhost|.*\.localhost|.*\.local|127\..*|10\..*|192\.168\..*|169\.254\..*|172\.(1[6-9]|2\d|3[01])\..*|\[.*\])$/i.test(url.hostname)) throw new Error("Use a public media link, not a local network address.");
  if (/(^|\.)(youtube\.com|youtu\.be|instagram\.com|facebook\.com|drive\.google\.com)$/i.test(url.hostname)) throw new Error("This is a sharing page, not a direct media file. Upload the file or paste a direct downloadable link.");
  return url.href;
}
export function validateMediaFile(file: Blob, kind: "photo" | "audio" | "video") {
  if (!file.size || file.size > MEDIA_LIMIT) throw new Error("Choose a non-empty file up to 20 MB.");
  if (!file.type.startsWith(kind === "photo" ? "image/" : `${kind}/`)) throw new Error(`Choose a ${kind} file.`);
}
export async function fetchMedia(raw: string, kind: "photo" | "audio" | "video", signal: AbortSignal) {
  const url = validateMediaUrl(raw);
  const response = await fetch(url, { signal, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => { throw new Error("This link blocks browser access. Download the file yourself and use Upload instead."); });
  if (!response.ok || !response.body) throw new Error("The media link could not be opened. Use Upload instead.");
  if (Number(response.headers.get("content-length")) > MEDIA_LIMIT) throw new Error("Linked media must be 20 MB or smaller.");
  const reader = response.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = []; let size = 0;
  try {
    while (true) { const { value, done } = await reader.read(); if (done) break; size += value.length; if (size > MEDIA_LIMIT) throw new Error("Linked media must be 20 MB or smaller."); chunks.push(new Uint8Array(value)); }
  } finally { await reader.cancel(); }
  const file = new Blob(chunks, { type: response.headers.get("content-type")?.split(";")[0] || "application/octet-stream" });
  validateMediaFile(file, kind); return file;
}
export function encodeMonoWav(samples: Float32Array, sampleRate: number) {
  const buffer = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buffer);
  const str = (offset: number, text: string) => [...text].forEach((c, i) => v.setUint8(offset + i, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, buffer.byteLength - 8, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * (s < 0 ? 32768 : 32767), true));
  return new Blob([buffer], { type: "audio/wav" });
}
export async function prepareAudio(file: Blob) {
  const ctx = new AudioContext({ sampleRate: 16000 });
  try {
    const audio = await ctx.decodeAudioData(await file.arrayBuffer()).catch(() => { throw new Error("Your browser cannot read this audio/video format. Use a WAV/MP3 note or an MP4 with AAC sound."); });
    if (audio.duration > NOTE_SECONDS) throw new Error("Use a voice note or video clip up to 3 minutes. Trim longer media first.");
    const mono = new Float32Array(audio.length);
    for (let c = 0; c < audio.numberOfChannels; c++) { const data = audio.getChannelData(c); for (let i = 0; i < mono.length; i++) mono[i] += data[i] / audio.numberOfChannels; }
    return encodeMonoWav(mono, audio.sampleRate);
  } finally { await ctx.close(); }
}
export async function preparePhoto(file: Blob) {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas"); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error("Could not read this photo.")), "image/png"));
  } finally { bitmap.close(); }
}
export async function transcribeMedia(file: Blob, kind: "photo" | "audio", from: TLang, signal: AbortSignal) {
  if (file.size < 1024) throw new Error("This recording is too short. Record a longer voice note.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Prepared media is too large. Use a smaller photo or shorter clip.");
  const body = new FormData(); body.set("file", file, kind === "photo" ? "photo.png" : "note.wav"); body.set("kind", kind); body.set("from", from);
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/translator-media`, { method: "POST", headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY }, body, signal });
  const result = await response.json(); if (!response.ok) throw new Error(result.error || "Transcription failed.");
  if (!result.source?.trim()) throw new Error("No readable text or speech found. Choose a clearer photo or recording.");
  return result.source as string;
}
