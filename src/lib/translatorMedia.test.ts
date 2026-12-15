import { describe, expect, it, vi } from "vitest";
import { encodeMonoWav, MEDIA_LIMIT, validateMediaFile, validateMediaUrl, prepareAudio, transcribeMedia } from "./translatorMedia";
import { TRANSLATOR_LANGUAGES } from "./liveTranslator";
describe("temporary translator media", () => {
  it("keeps international and Indian language choices unique", () => {
    expect(new Set(TRANSLATOR_LANGUAGES.map(l => l[0])).size).toBe(TRANSLATOR_LANGUAGES.length);
    for (const code of ["ta", "hi", "te", "ml", "kn", "es", "fr", "ar", "zh", "ja"]) expect(TRANSLATOR_LANGUAGES.some(l => l[0] === code)).toBe(true);
  });
  it("accepts direct public HTTPS links", () => expect(validateMediaUrl("https://example.com/voice.mp4")).toBe("https://example.com/voice.mp4"));
  it.each(["http://example.com/a.mp4", "https://user:pass@example.com/a", "https://127.0.0.1/a", "https://192.168.1.2/a", "https://[::1]/a", "https://youtube.com/watch?v=abc", "https://drive.google.com/file/d/abc"]) ("rejects unsafe or sharing-page link %s", url => expect(() => validateMediaUrl(url)).toThrow());
  it("bounds uploads and rejects wrong media", () => {
    expect(() => validateMediaFile(new Blob(["abc"], { type: "image/png" }), "photo")).not.toThrow();
    expect(() => validateMediaFile(new Blob([]), "audio")).toThrow();
    expect(() => validateMediaFile(new Blob(["abc"], { type: "text/html" }), "video")).toThrow();
    expect(() => validateMediaFile(new Blob([new Uint8Array(MEDIA_LIMIT + 1)], { type: "video/mp4" }), "video")).toThrow();
  });
  it("encodes real mono PCM WAV samples", async () => {
    const wav = encodeMonoWav(new Float32Array([-1, 0, 1]), 16000);
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result as ArrayBuffer); reader.onerror = reject; reader.readAsArrayBuffer(wav); }), v = new DataView(buffer);
    expect(new TextDecoder().decode(buffer.slice(0, 4))).toBe("RIFF");
    expect(v.getUint32(24, true)).toBe(16000);
    expect(v.getInt16(44, true)).toBe(-32768); expect(v.getInt16(48, true)).toBe(32767);
  });
  it("rejects clips beyond three minutes and closes audio resources", async () => {
    let closed = false;
    const original = globalThis.AudioContext;
    globalThis.AudioContext = class { decodeAudioData() { return Promise.resolve({ duration: 181 }); } close() { closed = true; return Promise.resolve(); } } as unknown as typeof AudioContext;
    const file = new Blob(["abc"]); Object.defineProperty(file, "arrayBuffer", { value: async () => new ArrayBuffer(3) });
    try { await expect(prepareAudio(file)).rejects.toThrow("3 minutes"); expect(closed).toBe(true); } finally { globalThis.AudioContext = original; }
  });
});

it("blocks file transcription before any network request", async () => {
  const fetch = vi.spyOn(globalThis, "fetch");
  try {
    await expect(transcribeMedia(new Blob(["audio"]), "audio", "en", new AbortController().signal)).rejects.toThrow("disabled in free-only mode");
    await expect(transcribeMedia(new Blob(["photo"]), "photo", "ta", new AbortController().signal)).rejects.toThrow("disabled in free-only mode");
    expect(fetch).not.toHaveBeenCalled();
  } finally { fetch.mockRestore(); }
});
