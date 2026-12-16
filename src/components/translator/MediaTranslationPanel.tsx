import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Square } from "lucide-react";
import { TLang, translate } from "@/lib/liveTranslator";
import { readPhotoText } from "@/lib/freeOcr";
import Pronunciation from "./Pronunciation";
import OpenInGoogleTranslate from "./OpenInGoogleTranslate";
import VoiceNoteTranscription from "./VoiceNoteTranscription";
import type { HistoryInput } from "@/lib/translatorHistory";
import { fetchMedia, NOTE_SECONDS, validateMediaFile } from "@/lib/translatorMedia";
import CameraCapture from "./CameraCapture";
import TranslatorMediaActions from "./TranslatorMediaActions";

type Kind = "audio" | "photo" | "video";
export default function MediaTranslationPanel({ kind, from, to, speak, onWorking, onLiveVoice, liveActive = false, onExitLive, onResult, onOriginal, signedIn }: { onResult?: (input: HistoryInput) => void; onOriginal?: (file: Blob, name: string, kind: Kind, from: TLang, to: TLang) => void; signedIn?: boolean; kind: Kind; from: TLang; to: TLang; speak: (text: string, lang: TLang) => void; onWorking: (busy: boolean) => void; onLiveVoice?: () => void; liveActive?: boolean; onExitLive?: () => void }) {
  const lastOriginal = useRef<Blob | null>(null);
  const [inputMode, setInputMode] = useState<"record" | "upload" | "url">("upload");
  const [cameraRequest, setCameraRequest] = useState(0);
  const [file, setFile] = useState<Blob | null>(null);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [preview, setPreview] = useState("");
  const [speed, setSpeed] = useState(1);
  const mediaRef = useRef<HTMLMediaElement>(null);
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [cameraWorking, setCameraWorking] = useState(false);
  const [requestingMic, setRequestingMic] = useState(false);
  const locked = busy || recording || cameraWorking || requestingMic;
  const [notice, setNotice] = useState("");
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const controller = useRef<AbortController | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const alive = useRef(true);
  const field = useRef<HTMLInputElement>(null);
  const label = kind === "audio" ? "Voice note" : kind === "photo" ? "Photo" : "Video";
  useEffect(() => { onWorking(locked); return () => onWorking(false); }, [locked, onWorking]);
  useEffect(() => { setSource(""); setTarget(""); setNotice(""); }, [from, to]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; controller.current?.abort(); if (timer.current) clearTimeout(timer.current); if (recorder.current?.state === "recording") recorder.current.stop(); streamRef.current?.getTracks().forEach(t => t.stop()); }; }, []);
  useEffect(() => {
    setSpeed(1);
    if (!file) { setPreview(""); return; }
    const objectUrl = URL.createObjectURL(file); setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  useEffect(() => { if (file && file !== lastOriginal.current) { lastOriginal.current = file; onOriginal?.(file, name || `Original ${kind}`, kind, from, to); } }, [file, name, kind, from, to, onOriginal]);
  const resetOutput = () => { setSource(""); setTarget(""); setNotice(""); };
  const deleteMedia = () => {
    if (locked) return;
    mediaRef.current?.pause(); window.speechSynthesis?.cancel();
    setFile(null); setName(""); setUrl(""); setSpeed(1); resetOutput();
    if (field.current) field.current.value = "";
    setNotice(`${label} deleted from this session.`);
  };
  const selectFile = (selected: File | null) => {
    resetOutput(); setFile(null); setName("");
    if (!selected) return;
    try { validateMediaFile(selected, kind); setFile(selected); setName(selected.name); } catch (e) { setNotice((e as Error).message); }
  };
  const stopRecording = () => { if (timer.current) clearTimeout(timer.current); if (recorder.current?.state === "recording") recorder.current.stop(); };
  const record = async () => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { setNotice("Recording is not available here. Upload an existing voice note instead."); return; }
    resetOutput();
    setRequestingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) { stream.getTracks().forEach(t => t.stop()); return; }
      streamRef.current = stream;
      const mime = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find(m => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); recorder.current = rec;
      const chunks: Blob[] = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (!alive.current) return;
        setRecording(false); const note = new Blob(chunks, { type: rec.mimeType.split(";")[0] });
        if (note.size < 1024) { setNotice("The note is too short. Record a longer phrase."); return; }
        setFile(note); setName("Recorded voice note"); setInputMode("upload");
      };
      rec.onerror = () => { stopRecording(); setNotice("Recording failed. Please upload a voice note instead."); };
      rec.start(); setRecording(true); setFile(null); setName(""); timer.current = setTimeout(stopRecording, NOTE_SECONDS * 1000);
    } catch { streamRef.current?.getTracks().forEach(t => t.stop()); if (alive.current) setNotice("Allow microphone access to record, or upload an existing voice note."); }
    finally { if (alive.current) setRequestingMic(false); }
  };
  const readPhoto = async () => {
    if (!file || locked) return;
    controller.current?.abort(); const abort = new AbortController(); controller.current = abort;
    resetOutput(); setBusy(true); setNotice("Reading text on your device…");
    try {
      const text = await readPhotoText(file, from, abort.signal);
      if (!alive.current || abort.signal.aborted) return;
      if (!text) { setNotice("No readable text was found. Try a sharper, well-lit photo."); return; }
      setSource(text); setNotice("");
      try { const translated = await translate(text, from, to, [], abort.signal); if (!alive.current || abort.signal.aborted) return; setTarget(translated); onResult?.({ mode: "photo", from, to, source: text, target: translated }); }
      catch (e) { if (!abort.signal.aborted) setNotice((e as Error).message); }
    } catch (e) { if (!abort.signal.aborted && alive.current) setNotice("Could not read this photo. Please try another one."); }
    finally { if (alive.current) setBusy(false); }
  };
  const saveLinkedOriginal = async () => {
    if (!url || locked) return;
    if (!signedIn) { setNotice("Sign in with your school account to save original media in history."); return; }
    const abort = new AbortController(); controller.current = abort; setBusy(true); setNotice("Loading linked original…");
    try {
      const linked = await fetchMedia(url, kind, abort.signal);
      if (alive.current && !abort.signal.aborted) { setFile(linked); setName(`Linked ${label.toLowerCase()}`); setNotice("Original loaded. Open Activity history to check that saving completed."); }
    } catch (error) { if (alive.current && !abort.signal.aborted) setNotice((error as Error).message); }
    finally { if (alive.current) setBusy(false); }
  };
  return <section className="rounded-2xl border bg-card p-4 sm:p-5 space-y-4" aria-label={`${label} translation`}>
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <h2 className="font-semibold">{kind === "audio" ? "Voice notes & transcription" : kind === "photo" ? "Translate text in a photo" : "Translate video speech"}</h2>
      <div role="group" aria-label={`${label} input options`} className="flex max-w-full flex-wrap gap-1 rounded-lg bg-muted p-1">
        {kind === "audio" && <Button size="sm" className="translator-choice px-2 text-xs sm:text-sm" data-tone="live" variant="ghost" aria-pressed={liveActive} disabled={locked} onClick={onLiveVoice}>Live</Button>}
        <Button size="sm" className="translator-choice px-2 text-xs sm:text-sm" data-tone="record" variant="ghost" aria-pressed={!liveActive && inputMode === "record"} disabled={locked} onClick={() => { onExitLive?.(); setInputMode("record"); resetOutput(); if (kind === "audio") void record(); else setCameraRequest(n => n + 1); }}>Record</Button>
        {(["upload", "url"] as const).map(m => <Button key={m} size="sm" className="translator-choice px-2 text-xs sm:text-sm" data-tone={m} variant="ghost" aria-pressed={!liveActive && inputMode === m} disabled={locked} onClick={() => { onExitLive?.(); setInputMode(m); resetOutput(); }}>{m === "upload" ? "Upload" : "URL"}</Button>)}
      </div>
    </div>
    <div hidden={liveActive} className="space-y-4">
    {inputMode === "upload" ? <div className="space-y-3">
      <label className="block text-sm font-medium">{label} file
        <input ref={field} type="file" aria-label={`${label} file`} accept={kind === "photo" ? "image/jpeg,image/png,image/webp" : kind === "audio" ? "audio/*" : "video/mp4,video/webm"} disabled={locked} onChange={e => selectFile(e.target.files?.[0] || null)} className="mt-2 block w-full min-w-0 rounded-lg border bg-background p-2 text-sm file:mr-3 file:border-0 file:rounded-md file:bg-muted file:p-2" />
      </label>
    </div> : inputMode === "url" ? <label className="block text-sm font-medium">Direct {label.toLowerCase()} URL
      <input ref={field} type="url" value={url} disabled={locked} onChange={e => { setUrl(e.target.value); resetOutput(); }} placeholder="https://example.com/media" className="mt-2 w-full rounded-lg border bg-background p-3 text-sm" />
    </label> : null}
    {inputMode !== "url" && <div className="space-y-3">
      {name && <div className="flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground break-all">{name}</p>{preview && file && (kind === "audio" ? <Button size="sm" variant="outline" disabled={locked} onClick={deleteMedia}>Delete</Button> : <TranslatorMediaActions preview={preview} name={name} mime={file.type} media={mediaRef} speed={speed} onSpeed={setSpeed} onDelete={deleteMedia} disabled={locked} />)}</div>}
      {preview && (kind === "photo" ? <img src={preview} alt="Selected photo for translation" className="max-h-48 mx-auto object-contain rounded-lg" /> : kind === "audio" ? <audio ref={mediaRef as React.RefObject<HTMLAudioElement>} src={preview} controls className="w-full" /> : <video ref={mediaRef as React.RefObject<HTMLVideoElement>} src={preview} controls controlsList="nodownload" playsInline className="w-full max-h-56 rounded-lg" />)}
    </div>}
    {inputMode === "url" && url && <Button size="sm" variant="outline" disabled={locked} onClick={() => void saveLinkedOriginal()}>Save linked original</Button>}
    {inputMode === "url" && url && <Button size="sm" variant="outline" disabled={locked} onClick={deleteMedia}>Delete</Button>}
    {kind === "audio" ? recording && <Button variant="outline" onClick={stopRecording}><Square className="mr-2 h-4 w-4" />Stop recording</Button> : <CameraCapture kind={kind} hideTrigger openRequest={cameraRequest} disabled={busy || recording} onWorking={setCameraWorking} onCapture={(captured, capturedName) => { resetOutput(); setFile(captured); setName(capturedName); setInputMode("record"); }} />}
    <p className="text-xs text-muted-foreground">{kind === "photo" ? "JPG, PNG or WebP · 20 MB maximum." : "Up to 3 minutes · 20 MB maximum."} Direct links must allow browser access; YouTube/social sharing pages are not supported.</p>
    {kind === "photo" && file && <Button className="translator-choice" data-tone="record" aria-pressed="true" disabled={locked} onClick={() => void readPhoto()}>{busy ? "Reading text…" : "Read & translate text (free)"}</Button>}
    {kind === "audio" && !recording && !cameraWorking && !requestingMic && (inputMode === "url" ? !!url : !!file) && <VoiceNoteTranscription file={inputMode === "url" ? null : file} url={inputMode === "url" ? url : ""} from={from} to={to} onWorking={setBusy} speak={speak} onResult={onResult} />}
    {source && <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border p-3"><p className="text-xs font-semibold text-muted-foreground">Original</p><p className="whitespace-pre-wrap text-sm">{source}</p><Pronunciation text={source} lang={from} /><OpenInGoogleTranslate text={source} from={from} to={to} /></div>
      <div className="rounded-xl border p-3"><p className="text-xs font-semibold text-muted-foreground">Translation</p>{target ? <><p className="whitespace-pre-wrap text-sm">{target}</p><Pronunciation text={target} lang={to} /><Button size="sm" variant="outline" className="mt-2" onClick={() => speak(target, to)}>Listen</Button></> : <p className="text-sm text-muted-foreground">Not translated.</p>}</div>
    </div>}
    <details className="text-xs text-muted-foreground"><summary className="cursor-pointer">Processing and history information</summary><p className="mt-2">{kind === "photo" ? "Photo text is read on your device for free; any sentence then uses Google translation (no Lovable AI credits)." : "Use Live for browser captions, or choose Transcribe after recording/uploading a voice note. On-device Whisper uses no API key or Lovable AI credits. Video speech transcription remains off."} Signed-in uploads and recordings are kept privately in activity history for three days. Live captions do not record audio.</p></details>
    {notice && <p role="status" className="rounded-lg bg-muted p-3 text-sm">{notice}</p>}
    </div>
  </section>;
}
