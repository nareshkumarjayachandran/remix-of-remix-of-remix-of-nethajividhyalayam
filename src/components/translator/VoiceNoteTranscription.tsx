import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { fetchMedia } from "@/lib/translatorMedia";
import { transcribeVoiceNote, type VoiceNoteProvider } from "@/lib/voiceNoteTranscription";
import { translate, type TLang } from "@/lib/liveTranslator";
import Pronunciation from "./Pronunciation";
import type { HistoryInput } from "@/lib/translatorHistory";
import OpenInGoogleTranslate from "./OpenInGoogleTranslate";

export default function VoiceNoteTranscription({ file, url, from, to, onWorking, speak, onResult }: {
  onResult?: (input: HistoryInput) => void;
  file: Blob | null; url: string; from: TLang; to: TLang; onWorking: (working: boolean) => void; speak: (text: string, lang: TLang) => void;
}) {
  const [provider, setProvider] = useState<VoiceNoteProvider>("auto");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [text, setText] = useState("");
  const [target, setTarget] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => { controller.current?.abort(); onWorking(false); }, [onWorking]);
  useEffect(() => { controller.current?.abort(); setConsent(false); setText(""); setTarget(""); setNotice(""); }, [file, url, from, to, provider]);
  const run = async () => {
    if (busy) return;
    const abort = new AbortController(); controller.current = abort;
    setBusy(true); onWorking(true); setText(""); setTarget("");
    try {
      const input = file ?? await fetchMedia(url, "audio", abort.signal);
      const original = await transcribeVoiceNote(input, from, provider, consent, abort.signal, setNotice);
      if (abort.signal.aborted) throw new DOMException("Transcription cancelled", "AbortError");
      if (original) onResult?.({ mode: "audio", from, to, source: original });
      setText(original); setNotice(original ? "Transcription complete. Review the text for mistakes." : "No speech was detected. Try a clearer recording.");
    } catch (error) { if (!abort.signal.aborted) setNotice((error as Error).message); }
    finally { if (controller.current === abort) { setBusy(false); onWorking(false); } }
  };
  const translateText = async () => {
    const abort = new AbortController(); controller.current = abort; setBusy(true); onWorking(true);
    try { const result = await translate(text, from, to, [], abort.signal); if (!abort.signal.aborted) { setTarget(result); onResult?.({ mode: "audio", from, to, source: text, target: result }); setNotice(""); } }
    catch (error) { if (!abort.signal.aborted) setNotice((error as Error).message); }
    finally { setBusy(false); onWorking(false); }
  };
  return <div className="space-y-3 rounded-xl border p-3">
    <label className="block text-sm font-medium">Transcription method
      <select aria-label="Transcription method" disabled={busy} value={provider} onChange={e => setProvider(e.target.value as VoiceNoteProvider)} className="mt-1 w-full rounded-lg border bg-background p-2 text-sm">
        <option value="auto">Automatic · Groq → On-device (Free)</option>
        <option value="local">On-device Whisper · Free, no keys</option>
        <option value="groq">Groq Whisper · Free plan / school staff</option>
        <option value="google" disabled>Google Speech-to-Text · OFF (prevent charges)</option>
      </select>
    </label>
    <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">Transcription method information</summary><p className="mt-2">{provider === "auto" ? "Tries Groq first with your sharing permission and school staff access; if unavailable, timed out, or empty, tries on-device Whisper. Without permission, uses on-device only. No cloud retries. First local use downloads a model; processing takes time and results need review." : provider === "local" ? "Audio stays on this device. First use downloads a speech model (tens of MB); loading and transcription can take seconds or minutes. Tiny Whisper can mishear Tamil—review the transcript." : "Audio is sent to Groq only when you allow it and tap Transcribe. School staff sign-in required. The owner confirmed the saved account uses Groq’s Free plan. Free-plan limits apply; no automatic retries or fallback."} Google Speech-to-Text is OFF. No Lovable AI is used.</p></details>
    {(provider === "groq" || provider === "auto") && <label className="flex items-start gap-2 text-sm"><input type="checkbox" disabled={busy} checked={consent} onChange={e => setConsent(e.target.checked)} />Allow sending this voice note to Groq for transcription</label>}
    <div className="flex flex-wrap gap-2">
      <Button disabled={busy || (provider === "groq" && !consent)} onClick={() => void run()}>Transcribe</Button>
      {busy && <Button variant="outline" onClick={() => controller.current?.abort()}>Cancel transcription</Button>}
    </div>
    {notice && <p role="status" className="text-sm">{notice}</p>}
    {text && <div className="space-y-2"><p className="text-xs font-semibold text-muted-foreground">Original transcript</p><p className="whitespace-pre-wrap text-sm">{text}</p><Pronunciation text={text} lang={from} />
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={busy} onClick={() => void translateText()}>Translate transcript</Button><Button size="sm" variant="outline" onClick={() => void navigator.clipboard.writeText(text).catch(() => setNotice("Could not copy. Select the transcript text to copy it."))}>Copy transcript</Button><Button size="sm" variant="outline" disabled={busy} onClick={() => { window.speechSynthesis?.cancel(); setText(""); setTarget(""); setNotice(""); }}>Delete transcript</Button><OpenInGoogleTranslate text={text} from={from} to={to} /></div>
      <p className="text-xs text-muted-foreground">Translation is separate: school phrases work locally; other sentences need your Google Translation connection and may incur Google charges.</p>
      {target && <div><p className="text-xs font-semibold text-muted-foreground">Translation</p><p className="whitespace-pre-wrap text-sm">{target}</p><Pronunciation text={target} lang={to} /><Button size="sm" variant="outline" onClick={() => speak(target, to)}>Listen</Button></div>}
    </div>}
  </div>;
}
