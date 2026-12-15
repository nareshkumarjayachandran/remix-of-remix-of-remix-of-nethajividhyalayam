import { useEffect, useRef, useState } from "react";
import { Camera, Video, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MEDIA_LIMIT, NOTE_SECONDS, validateMediaFile } from "@/lib/translatorMedia";

export default function CameraCapture({ kind, disabled, onCapture, onWorking, openRequest = 0, hideTrigger = false }: {
  kind: "photo" | "video"; disabled: boolean;
  openRequest?: number; hideTrigger?: boolean;
  onCapture: (file: Blob, name: string) => void; onWorking: (working: boolean) => void;
}) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [opening, setOpening] = useState(false);
  const [recording, setRecording] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const preview = useRef<HTMLVideoElement>(null);
  const currentStream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const generation = useRef(0);
  const mounted = useRef(true);
  const working = opening || !!stream || recording || saving;

  const release = () => {
    if (timer.current) clearTimeout(timer.current);
    currentStream.current?.getTracks().forEach(t => t.stop());
    currentStream.current = null;
  };
  const close = () => {
    generation.current++;
    if (recorder.current?.state === "recording") recorder.current.stop();
    release(); setStream(null); setOpening(false); setRecording(false); setSaving(false);
  };
  useEffect(() => { onWorking(working); return () => onWorking(false); }, [working, onWorking]);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; generation.current++; if (recorder.current?.state === "recording") recorder.current.stop(); release(); };
  }, []);
  useEffect(() => { if (preview.current) preview.current.srcObject = stream; }, [stream]);

  const open = async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setNotice("Camera capture is unavailable in this browser. Use Upload instead."); return; }
    const attempt = ++generation.current;
    setOpening(true); setNotice("");
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: kind === "video" });
      if (!mounted.current || attempt !== generation.current) { media.getTracks().forEach(t => t.stop()); return; }
      currentStream.current = media; setStream(media);
    } catch { if (mounted.current && attempt === generation.current) setNotice(`Allow camera${kind === "video" ? " and microphone" : ""} access, or use Upload instead.`); }
    finally { if (mounted.current && attempt === generation.current) setOpening(false); }
  };
  useEffect(() => { if (openRequest > 0) void open(); }, [openRequest]);
  const deliver = (blob: Blob, name: string) => {
    try { validateMediaFile(blob, kind); onCapture(blob, name); close(); }
    catch (e) { setNotice((e as Error).message); setSaving(false); }
  };
  const photo = () => {
    const video = preview.current;
    if (!video?.videoWidth || !video.videoHeight) { setNotice("Wait for the camera preview, then take the photo."); return; }
    const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const attempt = generation.current; setSaving(true);
    canvas.toBlob(blob => {
      if (!mounted.current || attempt !== generation.current) return;
      if (blob) deliver(blob, "Captured photo.jpg");
      else { setSaving(false); setNotice("Could not take the photo. Try again or use Upload."); }
    }, "image/jpeg", 0.9);
  };
  const stopVideo = () => {
    if (timer.current) clearTimeout(timer.current);
    if (recorder.current?.state === "recording") { setSaving(true); recorder.current.stop(); }
  };
  const recordVideo = () => {
    if (!stream || !window.MediaRecorder) { setNotice("Video recording is unavailable here. Use Upload instead."); return; }
    try {
      const mimeType = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp8,opus", "video/webm"].find(m => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), videoBitsPerSecond: 600000, audioBitsPerSecond: 64000 });
      recorder.current = rec;
      const attempt = generation.current, chunks: Blob[] = []; let size = 0; let failed = false;
      rec.ondataavailable = e => {
        if (!e.data.size) return;
        size += e.data.size;
        if (size > MEDIA_LIMIT) { failed = true; stopVideo(); return; }
        chunks.push(e.data);
      };
      rec.onstop = () => {
        if (!mounted.current || attempt !== generation.current) return;
        setRecording(false); release(); setStream(null);
        if (failed) { setSaving(false); setNotice("The recording exceeded 20 MB or failed. Record a shorter clip."); return; }
        deliver(new Blob(chunks, { type: rec.mimeType.split(";")[0] }), "Recorded video");
      };
      rec.onerror = () => { failed = true; close(); setNotice("Video recording failed. Try again or use Upload."); };
      rec.start(1000); setRecording(true); setNotice(""); timer.current = setTimeout(stopVideo, NOTE_SECONDS * 1000);
    } catch { setNotice("Video recording could not start. Try another browser or use Upload."); }
  };

  return <div className="space-y-3">
    {!working && !hideTrigger && <Button variant="outline" disabled={disabled} onClick={open}>{kind === "photo" ? <Camera className="mr-2 h-4 w-4" /> : <Video className="mr-2 h-4 w-4" />}{kind === "photo" ? "Take photo" : "Record video"}</Button>}
    {working && <div className="rounded-xl border p-3 space-y-3">
      {opening ? <p role="status" className="text-sm">Opening camera…</p> : <video ref={preview} aria-label="Live camera preview" autoPlay muted playsInline className="w-full max-h-64 rounded-lg object-contain bg-muted" />}
      <p className="text-xs text-muted-foreground">{recording ? "Recording video and sound… Maximum 3 minutes / 20 MB." : "Camera preview stays on this device. Capture first, then choose Transcribe & translate with AI."}</p>
      <div className="flex flex-wrap gap-2">
        {stream && (kind === "photo" ? <Button disabled={saving} onClick={photo}>Capture photo</Button> : <Button disabled={saving} onClick={recording ? stopVideo : recordVideo}>{recording && <Square className="mr-2 h-4 w-4" />}{recording ? "Stop video recording" : "Start video recording"}</Button>)}
        <Button variant="outline" onClick={close}>{recording ? "Discard recording" : "Cancel camera"}</Button>
      </div>
    </div>}
    {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
  </div>;
}