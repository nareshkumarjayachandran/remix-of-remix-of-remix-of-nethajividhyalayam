import { supabase } from "@/integrations/supabase/client";
import { encodeMonoWav } from "./translatorMedia";
import type { TLang } from "./liveTranslator";
export { conversationDirection } from "../../supabase/functions/auto-conversation/rules";

/** Media tools have no live feed; starting Auto there opens Conversation. */
export function autoLiveMode(mode: "interpreter" | "conversation" | "audio" | "photo" | "video") {
  return mode === "interpreter" || mode === "audio" ? mode : "conversation";
}

/** One bounded turn at a time. Silence and playback never become cloud uploads. */
export class PhraseDetector {
  private frames: Float32Array[] = [];
  private total = 0;
  private silent = 0;
  private voiced = 0;
  constructor(private sampleRate: number) {}
  reset() { this.frames = []; this.total = this.silent = this.voiced = 0; }
  push(frame: Float32Array): Float32Array | null {
    const rms = Math.sqrt(frame.reduce((n, x) => n + x * x, 0) / frame.length);
    const voice = rms > 0.018;
    if (!voice && !this.total) return null;
    this.frames.push(frame.slice()); this.total += frame.length;
    if (voice) { this.voiced += frame.length; this.silent = 0; } else this.silent += frame.length;
    if (this.silent < this.sampleRate * 0.65 && this.total < this.sampleRate * 11.9) return null;
    const size = Math.min(this.total, this.sampleRate * 12), useful = this.voiced >= this.sampleRate * 0.3;
    const samples = useful ? new Float32Array(size) : null;
    let at = 0; if (samples) this.frames.forEach(f => { const part = f.subarray(0, Math.max(0, size - at)); samples.set(part, at); at += part.length; });
    this.reset(); return samples;
  }
}
export function resample16k(samples: Float32Array, rate: number) {
  const output = new Float32Array(Math.floor(samples.length * 16000 / rate));
  for (let i = 0; i < output.length; i++) {
    const position = i * rate / 16000, lo = Math.floor(position), fraction = position - lo;
    output[i] = samples[lo] * (1 - fraction) + (samples[lo + 1] ?? samples[lo]) * fraction;
  }
  return output;
}
export async function transcribeAuto(samples: Float32Array, sampleRate: number, languages: TLang[], signal: AbortSignal) {
  const wav = encodeMonoWav(resample16k(samples, sampleRate), 16000);
  const bytes = new Uint8Array(await wav.arrayBuffer()); let binary = "";
  for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const { data, error } = await supabase.functions.invoke("auto-conversation", { body: { audio: btoa(binary), languages, consent: true }, signal });
  if (error) {
    const details = await error.context?.json?.().catch(() => null);
    throw new Error(details?.error || "Auto transcription could not finish. Google fallback is OFF; tap Auto to retry.");
  }
  if (typeof data?.text !== "string" || !languages.includes(data.from) || !languages.includes(data.to) || data.from === data.to) throw new Error("Auto returned an unsupported language. Try one selected language per phrase.");
  return data as { text: string; from: TLang; to: TLang; provider: string };
}

export class AutoConversationListener {
  private controller = new AbortController();
  private stream: MediaStream | null = null;
  private context: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private busy = false;
  constructor(private languages: TLang[], private result: (text: string, from: TLang) => Promise<void>, private status: (text: string) => void, private failed: (text: string) => void) {}
  async start() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (this.controller.signal.aborted) { stream.getTracks().forEach(t => t.stop()); return; }
    this.stream = stream;
    const ctx = this.context = new AudioContext({ sampleRate: 16000 }); await ctx.resume();
    if (this.controller.signal.aborted) return;
    const detector = new PhraseDetector(ctx.sampleRate);
    this.source = ctx.createMediaStreamSource(stream);
    this.processor = ctx.createScriptProcessor(4096, 1, 1);
    this.processor.onaudioprocess = e => {
      e.outputBuffer.getChannelData(0).fill(0);
      if (this.controller.signal.aborted || this.busy) { detector.reset(); return; }
      const samples = detector.push(e.inputBuffer.getChannelData(0));
      if (!samples) return;
      this.busy = true; this.status("Recognizing phrase with Groq… Please wait before replying.");
      const slow = setTimeout(() => { if (!this.controller.signal.aborted) this.status("Groq is taking longer. Google fallback is OFF; please wait or tap Auto to stop."); }, 2500);
      void transcribeAuto(samples, ctx.sampleRate, this.languages, this.controller.signal).then(async data => {
        clearTimeout(slow);
        if (this.controller.signal.aborted) return;
        if (data.text) { this.status("Translating and speaking… Please wait before replying."); await this.result(data.text, data.from); }
      }).then(() => { if (!this.controller.signal.aborted) this.status("Auto listening · Speak either selected language, one phrase at a time. Google fallback OFF."); }).catch(error => {
        if (!this.controller.signal.aborted) { this.stop(); this.failed(error.message || "Auto listening could not finish."); }
      }).finally(() => { clearTimeout(slow); this.busy = false; detector.reset(); });
    };
    this.source.connect(this.processor); this.processor.connect(ctx.destination);
    stream.getAudioTracks().forEach(t => { t.onended = () => { if (!this.controller.signal.aborted) { this.stop(); this.failed("Microphone disconnected. Tap Auto to restart."); } }; });
    this.status("Auto listening · Speak either selected language, one phrase at a time. Google fallback OFF.");
  }
  stop() {
    this.controller.abort();
    if (this.processor) { this.processor.onaudioprocess = null; this.processor.disconnect(); }
    this.source?.disconnect(); this.stream?.getTracks().forEach(t => t.stop());
    void this.context?.close().catch(() => {});
  }
}
