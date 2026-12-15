import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Mic, Square, Volume2 } from "lucide-react";
import { LANG_LABEL, TLang, translate } from "@/lib/liveTranslator";
import { fetchMedia, NOTE_SECONDS, prepareAudio, preparePhoto, transcribeMedia, validateMediaFile } from "@/lib/translatorMedia";
import CameraCapture from "./CameraCapture";
import TranslatorMediaActions from "./TranslatorMediaActions";
import Pronunciation from "./Pronunciation";

type Kind = "audio" | "photo" | "video";
export default function MediaTranslationPanel({ kind, from, to, speak, onWorking, onLiveVoice, liveActive = false, onExitLive }: { kind: Kind; from: TLang; to: TLang; speak: (text: string, lang: TLang) => void; onWorking: (busy: boolean) => void; onLiveVoice?: () => void; liveActive?: boolean; onExitLive?: () => void }) {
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
  const process = async () => {
    if (locked) return;
    if (inputMode !== "url" && !file || inputMode === "url" && !url.trim()) { setNotice(`Choose a ${label.toLowerCase()} or paste a direct media link first.`); field.current?.focus(); return; }
    const abort = new AbortController(); controller.current = abort; setBusy(true); resetOutput();
    try {
      const media = inputMode === "url" ? await fetchMedia(url, kind, abort.signal) : file!;
      const prepared = kind === "photo" ? await preparePhoto(media) : await prepareAudio(media);
      if (abort.signal.aborted) return;
      const original = await transcribeMedia(prepared, kind === "photo" ? "photo" : "audio", from, abort.signal);
      if (abort.signal.aborted) return;
      setSource(original); setNotice("Transcription ready. Translating…");
      const output = await translate(original, from, to, [], abort.signal);
      if (!abort.signal.aborted) { setTarget(output); setNotice(""); }
    } catch (e) { if (!abort.signal.aborted) setNotice((e as Error).message); }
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
      {name && <div className="flex items-center justify-between gap-2"><p className="text-xs text-muted-foreground break-all">{name}</p>{preview && file && <TranslatorMediaActions preview={preview} name={name} mime={file.type} media={mediaRef} speed={speed} onSpeed={setSpeed} onDelete={deleteMedia} disabled={locked} />}</div>}
      {preview && (kind === "photo" ? <img src={preview} alt="Selected photo for translation" className="max-h-48 mx-auto object-contain rounded-lg" /> : kind === "audio" ? <audio ref={mediaRef as React.RefObject<HTMLAudioElement>} src={preview} controls controlsList="nodownload" className="w-full" /> : <video ref={mediaRef as React.RefObject<HTMLVideoElement>} src={preview} controls controlsList="nodownload" playsInline className="w-full max-h-56 rounded-lg" />)}
    </div>}
    {inputMode === "url" && url && <Button size="sm" variant="outline" disabled={locked} onClick={deleteMedia}>Delete</Button>}
    {kind === "audio" ? recording && <Button variant="outline" onClick={stopRecording}><Square className="mr-2 h-4 w-4" />Stop recording</Button> : <CameraCapture kind={kind} hideTrigger openRequest={cameraRequest} disabled={busy || recording} onWorking={setCameraWorking} onCapture={(captured, capturedName) => { resetOutput(); setFile(captured); setName(capturedName); setInputMode("record"); }} />}
    <p className="text-xs text-muted-foreground">{kind === "photo" ? "JPG, PNG or WebP · 20 MB maximum." : "Up to 3 minutes · 20 MB maximum."} Direct links must allow browser access; YouTube/social sharing pages are not supported.</p>
    <p className="text-xs text-muted-foreground">Translate sends {kind === "photo" ? "the photo" : "the audio"} to AI for transcription and translation. AI usage applies. No media is saved in school storage; provider processing policies still apply.</p>
    <div className="flex gap-2">
      <Button onClick={process} disabled={locked}>{busy ? "Transcribing / translating…" : "Transcribe & translate with AI"}</Button>
      {busy && <Button variant="outline" onClick={() => { controller.current?.abort(); setNotice("Stopped. A request already sent to AI may still be charged."); }}>Stop</Button>}
    </div>
    {notice && <p role="status" className="rounded-lg bg-muted p-3 text-sm">{notice}</p>}
    {source && <div className="space-y-3 border-t pt-4">
      <div><h3 className="text-xs font-medium text-muted-foreground">Original · {LANG_LABEL[from]}</h3><p dir="auto" className="whitespace-pre-wrap break-words mt-1">{source}</p><Pronunciation text={source} lang={from} /></div>
      {target && <div><h3 className="text-xs font-medium text-muted-foreground">Translation · {LANG_LABEL[to]}</h3><p dir="auto" className="whitespace-pre-wrap break-words mt-1 font-semibold">{target}</p>
        <Pronunciation text={target} lang={to} />
        <div className="flex gap-2 mt-2"><Button size="sm" variant="outline" onClick={() => speak(target, to)}><Volume2 className="mr-1 h-4 w-4" />Listen</Button><Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(`${source}\n\n${target}`).then(() => setNotice("Copied original and translation.")).catch(() => setNotice("Copy is unavailable. Select the text to copy it."))}><Copy className="mr-1 h-4 w-4" />Copy transcript</Button></div>
      </div>}
    </div>}
    </div>
  </section>;
}
