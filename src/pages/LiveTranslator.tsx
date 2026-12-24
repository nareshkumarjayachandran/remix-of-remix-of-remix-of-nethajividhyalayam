import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, MessagesSquare, Mic, MicOff, Volume2, Copy, Trash2, ArrowLeftRight, Image, Video, AudioLines, Settings, MoreHorizontal, Camera, ArrowLeft, History } from "lucide-react";
import { Link } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import PWAInstallBanner from "@/components/ui/PWAInstallBanner";
import { DEFAULT_SANSKRIT_FALLBACK, SanskritFallback, translatorSpeechLanguage, translatorSpeechText, selectTranslatorVoice, translatorVoices, waitForTranslatorVoice } from "@/lib/translatorVoices";
import { TranslatorSpeechQueue } from "@/lib/translatorSpeechQueue";
import MediaTranslationPanel from "@/components/translator/MediaTranslationPanel";
import Pronunciation from "@/components/translator/Pronunciation";
import OpenInGoogleTranslate from "@/components/translator/OpenInGoogleTranslate";
import GoogleSiteTranslator from "@/components/translator/GoogleSiteTranslator";
import TranslatorHistoryPanel from "@/components/translator/TranslatorHistoryPanel";
import TranslatorSignIn from "@/components/translator/TranslatorSignIn";
import { useTranslatorHistory } from "@/hooks/useTranslatorHistory";
import { useStaffPublishingAccess } from "@/hooks/useStaffPublishingAccess";
import { AutoConversationListener, autoLiveMode } from "@/lib/autoConversation";
import { TRANSLATOR_LANGUAGES, LANG_LABEL, SPEECH_LOCALE, TLang, translate } from "@/lib/liveTranslator";

type Mode = "interpreter" | "conversation" | "audio" | "photo" | "video";
interface Line { id: number; from: TLang; to: TLang; source: string; target: string; pending: boolean; error?: string }

const getRecognition = () => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export default function LiveTranslator() {
  const staffAccess = useStaffPublishingAccess();
  const [autoOpen, setAutoOpen] = useState(false);
  const [autoConsent, setAutoConsent] = useState(false);
  const [autoActive, setAutoActive] = useState(false);
  const autoListener = useRef<AutoConversationListener | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const activity = useTranslatorHistory();
  const recordResult = activity.record;
  const recordOriginal = useCallback((file: Blob, name: string, kind: "audio" | "photo" | "video", from: TLang, to: TLang) => { recordResult({ mode: kind, from, to, source: name || `Original ${kind}` }, file, name); }, [recordResult]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("interpreter");
  const [hearLang, setHearLang] = useState<TLang>("en");
  const [outLang, setOutLang] = useState<TLang>("ta"); // interpreter: speaker language
  const [mediaWorking, setMediaWorking] = useState(false);
  const [audioLive, setAudioLive] = useState(false);
  const [activeLang, setActiveLang] = useState<TLang | null>(null);
  const [interim, setInterim] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [notice, setNotice] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [preferredVoice, setPreferredVoice] = useState("");
  const [sanskritFallback, setSanskritFallback] = useState<SanskritFallback>(DEFAULT_SANSKRIT_FALLBACK);
  const [smartFallback, setSmartFallback] = useState(true);
  const speechRequests = useRef(new Set<AbortController>());
  const speechQueue = useRef<TranslatorSpeechQueue | null>(null);
  const recRef = useRef<any>(null);
  const wantRef = useRef<TLang | null>(null);
  const idRef = useRef(0);
  const ctxRef = useRef<string[]>([]);
  const requests = useRef(new Set<AbortController>());
  const lineRequests = useRef(new Map<number, AbortController>());
  const feedRef = useRef<HTMLDivElement>(null);
  const supported = typeof window !== "undefined" && !!getRecognition();

  // Separate installable app identity for Android & Windows
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    const prev = link?.getAttribute("href");
    link?.setAttribute("href", "/live-translator.webmanifest");
    return () => { if (link && prev) link.setAttribute("href", prev); };
  }, []);

  useEffect(() => { feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" }); }, [lines, interim]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices([...synth.getVoices()]);
    update();
    synth.addEventListener("voiceschanged", update);
    return () => synth.removeEventListener("voiceschanged", update);
  }, []);

  const speechLanguage = translatorSpeechLanguage(voices, outLang, sanskritFallback, smartFallback);
  const outputVoices = translatorVoices(voices, speechLanguage);
  const outputVoice = selectTranslatorVoice(voices, speechLanguage, preferredVoice);

  const cancelSpeech = useCallback(() => {
    speechRequests.current.forEach(controller => controller.abort());
    speechRequests.current.clear();
    if (speechQueue.current) speechQueue.current.cancel();
    else window.speechSynthesis?.cancel();
  }, []);

  const speak = useCallback(async (text: string, lang: TLang) => {
    if (!("speechSynthesis" in window) || !text) return;
    const controller = new AbortController();
    speechRequests.current.add(controller);
    let v = await waitForTranslatorVoice(window.speechSynthesis, lang, preferredVoice, controller.signal);
    let engineLanguage = lang;
    if (!v && !controller.signal.aborted) {
      engineLanguage = translatorSpeechLanguage(window.speechSynthesis.getVoices(), lang, sanskritFallback, smartFallback);
      if (engineLanguage !== lang) v = await waitForTranslatorVoice(window.speechSynthesis, engineLanguage, preferredVoice, controller.signal);
    }
    speechRequests.current.delete(controller);
    if (controller.signal.aborted) return;
    setVoices([...window.speechSynthesis.getVoices()]);
    if (!v) {
      setNotice(`No ${LANG_LABEL[engineLanguage]} voice is exposed by this browser${engineLanguage !== lang ? ` for ${LANG_LABEL[lang]} fallback reading` : ""}. Audio is unavailable; captions remain on screen. Check device speech settings for a matching voice, then tap Refresh voices. An installed voice may not be accessible to your browser.`);
      return;
    }
    const u = new SpeechSynthesisUtterance(translatorSpeechText(text, lang, engineLanguage));
    u.voice = v;
    u.lang = v.lang && v.lang !== "und" ? v.lang.replace(/_/g, "-") : SPEECH_LOCALE[engineLanguage];
    u.rate = 1.05;
    setNotice(engineLanguage !== lang ? `Speaking ${LANG_LABEL[lang]} using ${engineLanguage === "ta" ? "Tamil phonetics" : "a Hindi voice"}. Pronunciation is approximate, not a native voice.` : "");
    speechQueue.current ??= new TranslatorSpeechQueue(window.speechSynthesis);
    await new Promise<void>(resolve => speechQueue.current!.enqueue(u, () => {
      setNotice(`Your browser could not finish the ${LANG_LABEL[lang]} voice. Check media volume and device speech settings, then tap Replay or Test voice. Text remains available.`);
    }, resolve));
  }, [preferredVoice, sanskritFallback, smartFallback]);

  const handleFinal = useCallback((text: string, from: TLang, waitForSpeech = false, historyMode?: Mode) => {
    const to: TLang = from === hearLang ? outLang : hearLang;
    const abort = new AbortController(); requests.current.add(abort);
    const id = ++idRef.current;
    lineRequests.current.set(id, abort);
    setLines((l) => [...l, { id, from, to, source: text, target: "", pending: true }]);
    return translate(text, from, to, ctxRef.current, abort.signal)
      .then(async (target) => {
        if (abort.signal.aborted) return;
        ctxRef.current = [...ctxRef.current, text].slice(-3);
        setLines((l) => l.map((x) => (x.id === id ? { ...x, target, pending: false } : x)));
        recordResult({ mode: historyMode || (audioLive ? "audio" : mode === "conversation" ? "conversation" : "interpreter"), from, to, source: text, target });
        if (autoSpeak) { if (waitForSpeech) await speak(target, to); else void speak(target, to); }
      })
      .catch((e) => { if (!abort.signal.aborted) setLines((l) => l.map((x) => (x.id === id ? { ...x, pending: false, error: e.message } : x))); })
      .finally(() => { requests.current.delete(abort); lineRequests.current.delete(id); });
  }, [autoSpeak, speak, hearLang, outLang, recordResult, audioLive, mode]);

  const stop = useCallback(() => {
    autoListener.current?.stop(); autoListener.current = null; setAutoActive(false);
    wantRef.current = null;
    const rec = recRef.current; recRef.current = null; rec?.stop();
    requests.current.forEach(a => a.abort()); requests.current.clear();
    setLines(l => l.map(x => x.pending ? { ...x, pending: false, error: "Stopped" } : x));
    cancelSpeech();
    recRef.current = null;
    setActiveLang(null);
    setInterim("");
  }, [cancelSpeech]);

  const start = useCallback((lang: TLang) => {
    if (!staffAccess.user) { setSignInOpen(true); return; }
    autoListener.current?.stop(); autoListener.current = null; setAutoActive(false);
    const SR = getRecognition();
    if (!SR) return;
    recRef.current?.abort();
    cancelSpeech();
    setNotice("");
    const rec = new SR();
    rec.lang = SPEECH_LOCALE[lang];
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e: any) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) { const t = r[0].transcript.trim(); if (t) handleFinal(t, lang); }
        else live += r[0].transcript;
      }
      setInterim(live);
    };
    rec.onerror = (e: any) => {
      if (e.error === "language-not-supported") { wantRef.current = null; setNotice("This browser cannot listen in the selected language. Use voice-note transcription instead."); }
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { setNotice("Microphone permission was blocked. Allow microphone access in your browser and tap again."); wantRef.current = null; }
    };
    rec.onend = () => {
      // Mobile browsers stop after silence: reconnect while the user still wants to listen
      if (wantRef.current === lang && recRef.current === rec) { try { rec.start(); } catch { /* ignore */ } }
      else if (recRef.current === rec) { setActiveLang(null); setInterim(""); }
    };
    recRef.current = rec;
    wantRef.current = lang;
    setActiveLang(lang);
    try { rec.start(); } catch { wantRef.current = null; recRef.current = null; setActiveLang(null); setNotice("Listening could not start. Try Chrome or Edge and allow microphone access."); }
  }, [handleFinal, cancelSpeech, staffAccess.user]);

  useEffect(() => () => { autoListener.current?.stop(); wantRef.current = null; recRef.current?.abort(); requests.current.forEach(a => a.abort()); cancelSpeech(); }, [cancelSpeech]);

  useEffect(() => { if (!staffAccess.isStaff && autoListener.current) stop(); }, [staffAccess.isStaff, staffAccess.user?.id, stop]);

  useEffect(() => {
    stop(); setLines([]); ctxRef.current = [];
    setAudioLive(false); setMode("interpreter"); setMediaWorking(false);
    setAutoOpen(false); setHistoryOpen(false); setSettingsOpen(false); setMoreOpen(false);
  }, [staffAccess.user?.id, stop]);

  const requireSignIn = (event: React.SyntheticEvent) => {
    if (staffAccess.user || !(event.target instanceof Element) || event.target.closest('[data-translator-account-access], [data-translator-page-translation]')) return;
    if (!event.target.closest('button, input, select, textarea, label, a, summary, [role="tab"]')) return;
    event.preventDefault(); event.stopPropagation(); setSignInOpen(true);
  };

  useEffect(() => { const hidden = () => { if (document.hidden && autoListener.current) { stop(); setNotice("Auto stopped because the app moved to the background."); } }; document.addEventListener("visibilitychange", hidden); return () => document.removeEventListener("visibilitychange", hidden); }, [stop]);

  const beginAuto = async () => {
    if (!autoConsent || !staffAccess.isStaff || mediaWorking) return;
    const liveMode = autoLiveMode(mode);
    stop(); setMode(liveMode); setAudioLive(liveMode === "audio"); setAutoOpen(false); setAutoActive(true);
    setNotice("Opening microphone for Auto listening…");
    const listener = new AutoConversationListener([hearLang, outLang], (text, from) => handleFinal(text, from, true, liveMode), setNotice, message => { setAutoActive(false); setNotice(message); });
    autoListener.current = listener;
    try { await listener.start(); } catch { listener.stop(); if (autoListener.current === listener) { autoListener.current = null; setAutoActive(false); setNotice("Auto could not open the microphone. Allow microphone access and use Chrome or Edge."); } }
  };

  const switchMode = (m: Mode) => { stop(); setAudioLive(false); setMode(m); };
  const listenLang = hearLang;


  const settingsPanel = (<>
        <div className="rounded-xl border bg-card p-3 space-y-2">
          <label className="block text-xs font-medium">If a native voice is missing
            <select aria-label="Missing voice fallback" disabled={mediaWorking} value={smartFallback ? "smart" : "off"} onChange={e => { cancelSpeech(); setPreferredVoice(""); setNotice(""); setSmartFallback(e.target.value === "smart"); if (e.target.value === "off") setSanskritFallback("off"); else setSanskritFallback(DEFAULT_SANSKRIT_FALLBACK); }} className="mt-1 block w-full min-w-0 rounded-lg border bg-background py-2 px-2 text-sm">
              <option value="smart">Smart script fallback · Hindi / Tamil (approximate)</option>
              <option value="off">Mute if missing · Native voices only</option>
            </select>
          </label>
          <p className="text-xs text-muted-foreground">Native voices always take priority. Smart fallback uses Hindi for Marathi, Nepali and Sanskrit; Tamil phonetics for Telugu, Kannada and Malayalam. Other languages remain silent if no matching voice is available; no supported fallback can be guaranteed without its device voice. Sanskrit choices below override this setting for Sanskrit only.</p>
          {outLang === "sa" && <label className="block text-xs font-medium">If Sanskrit voice is missing
            <select aria-label="Sanskrit voice fallback" disabled={mediaWorking} value={sanskritFallback} onChange={e => { cancelSpeech(); setPreferredVoice(""); setNotice(""); setSanskritFallback(e.target.value as SanskritFallback); }} className="mt-1 block w-full min-w-0 rounded-lg border bg-background py-2 px-2 text-sm">
              <option value="off">Mute if missing · Native Sanskrit voice only</option>
              <option value="ta">Tamil voice · Tamil phonetics (approximate)</option>
              <option value="hi">Automatic Hindi voice · Devanagari reading (approximate)</option>
            </select>
          </label>}
          <label className="block text-xs font-medium">Speech voice · Google & device voices
            <select aria-label="Speech voice" disabled={mediaWorking} value={outputVoice?.voiceURI || ""} onChange={e => { cancelSpeech(); setPreferredVoice(e.target.value); }} className="mt-1 block w-full min-w-0 rounded-lg border bg-background py-2 px-2 text-sm">
              {!outputVoices.length && <option value="">No matching voice available</option>}
              {outputVoices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">Shows all voices your browser provides for the To language, with Google voices first. Free device speech only; Google Cloud Text-to-Speech is not enabled.</p>
          {outLang === "sa" && <p className="text-xs text-muted-foreground">Native Sanskrit takes priority. By default, missing Sanskrit uses Hindi Devanagari reading. Choose Tamil phonetics or mute if missing above. A fallback needs a matching device voice; it changes audio only, not the Sanskrit captions. Fallback pronunciation is approximate.</p>}
          {speechLanguage !== outLang && outputVoices.length > 0 && <p role="status" className="text-xs text-muted-foreground">{LANG_LABEL[outLang]} audio will use {speechLanguage === "ta" ? "Tamil phonetics" : "a Hindi voice"} (approximate).</p>}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={mediaWorking} onClick={() => { cancelSpeech(); setVoices([...window.speechSynthesis?.getVoices() || []]); setNotice(""); }}>Refresh voices</Button>
            <Button variant="outline" size="sm" disabled={mediaWorking} onClick={() => { cancelSpeech(); void speak(outLang === "sa" ? "नमस्ते।" : [...lines].reverse().find(x => x.to === outLang && !x.error && x.target)?.target || "", outLang); if (outLang !== "sa" && !lines.some(x => x.to === outLang && !x.error && x.target)) setNotice("Translate a phrase first, then tap Replay to test its voice."); }}>Test voice</Button>
          </div>
          {!outputVoices.length && <div role="status" className="text-xs text-muted-foreground space-y-1">
            <p>No {LANG_LABEL[speechLanguage]} voice is exposed by this browser{speechLanguage !== outLang ? ` for ${LANG_LABEL[outLang]} fallback reading` : ""}. Audio is unavailable; text and captions remain available.</p>
            <p>On Android, search Settings for Text-to-speech output, then check your preferred engine for matching voice data. If offered, install it, reopen Chrome and tap Refresh voices. Installed voices are not always exposed to browsers.</p>
            {outLang === "sa" && <p>Choose Tamil phonetics or Hindi reading above if you want approximate fallback speech. No other language is used without your choice.</p>}
          </div>}
        </div>
        <details className="rounded-xl border p-3 text-xs text-muted-foreground"><summary className="cursor-pointer font-medium">Translation and listening information</summary><p className="mt-2">No Lovable AI credits used. School phrases translate on your device; other sentences use Google Translation and its provider limits. Live listening and voices depend on browser/device language support. Choose voice-note transcription if live recognition is unavailable. Put on earphones and select them in your device audio settings; the app cannot force audio routing. Live captions do not record the microphone.</p></details>
      <div><PWAInstallBanner appName="Live Translator" appEmoji="🎧" appColor="from-primary to-accent" description="Install on Android or Windows as its own app — no app store needed." /></div>
    </>);

  return (
    <div className="translator-app min-h-screen bg-gradient-to-b from-primary/5 to-background"
      onClickCapture={requireSignIn} onPointerDownCapture={requireSignIn}
      onKeyDownCapture={event => { if (event.key !== 'Tab' && event.key !== 'Escape') requireSignIn(event); }}>
      <header className="translator-mobile-header">
        <Link to="/" data-translator-account-access aria-label="Back to school website" className="translator-header-icon"><ArrowLeft className="h-5 w-5" /></Link>
        <h1 className="min-w-0 flex-1 font-sans text-base sm:text-lg font-medium tracking-tight">Nethaji Translator</h1>
        <button data-translator-account-access disabled={mediaWorking || staffAccess.checking} onClick={() => { stop(); setSignInOpen(true); }} className="shrink-0 rounded-full border px-2 py-1.5 text-xs font-semibold" aria-label={staffAccess.user ? 'School account' : 'School account sign in'}>{staffAccess.user ? 'Account' : 'Sign in'}</button>
        <button aria-label="Automatic listening" aria-pressed={autoActive} disabled={mediaWorking} onClick={() => { if (autoActive) { stop(); setNotice("Auto listening stopped."); } else { setAutoConsent(false); setAutoOpen(true); } }} className={`shrink-0 rounded-full border px-2.5 py-1.5 text-xs font-semibold ${autoActive ? "bg-primary text-primary-foreground animate-pulse" : "bg-muted text-foreground"}`}>Auto</button>
        <button aria-label="Activity history" onClick={() => setHistoryOpen(true)} className="translator-header-icon"><History className="h-5 w-5" /></button>
        <div data-translator-page-translation className="shrink-0"><GoogleSiteTranslator iconOnly /></div>
        <button disabled={mediaWorking} aria-label="More translation modes" onClick={() => setMoreOpen(true)} className="translator-header-icon"><MoreHorizontal className="h-6 w-6" /></button>
        <button disabled={mediaWorking} aria-label="Translator settings" onClick={() => setSettingsOpen(true)} className="translator-header-icon"><Settings className="h-5 w-5" /></button>
      </header>
      <div key={staffAccess.user?.id || 'guest'} className="translator-workspace container max-w-4xl lg:max-w-6xl mx-auto px-4 py-6 space-y-5">

        {!staffAccess.user && <p className="rounded-xl border bg-card px-3 py-2 text-sm">Sign in with your school account to use the translator. Tap any translator control to sign in.</p>}

        {!supported && (
          <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
            Live listening needs Google Chrome or Microsoft Edge. Please open this page in Chrome (Android) or Edge/Chrome (Windows).
          </div>
        )}

        <div role="tablist" aria-label="Translator mode" className="hidden lg:grid grid-cols-4 gap-1 rounded-2xl bg-muted p-1.5">
          {([["conversation", "Conversation", MessagesSquare], ["audio", "Live Voice & Notes", AudioLines], ["photo", "Photo", Image], ["video", "Video", Video]] as const).map(([m, label, Icon]) => (
            <button key={m} role="tab" disabled={mediaWorking} aria-selected={mode === m || (m === "conversation" && mode === "interpreter")} onClick={() => switchMode(m)}
              data-tone={m} className="translator-choice flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs sm:text-sm font-semibold transition text-muted-foreground">
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>

        <div className="translator-language-bar grid grid-cols-[1fr_auto_1fr] items-end gap-2 rounded-xl border bg-card p-3">
          {(["from", "to"] as const).map((side, i) => <label key={side} data-side={side} className={`translator-language-choice min-w-0 text-xs font-medium ${i === 1 ? "col-start-3 row-start-1" : ""}`}>
            <span className="translator-language-role">
              {side === "from" ? <Mic aria-hidden="true" /> : <Headphones aria-hidden="true" />}
              {side === "from" ? "Speaker" : "You hear"}
            </span>
            <select aria-label={side === "from" ? "From language" : "To language"} disabled={mediaWorking} value={side === "from" ? hearLang : outLang} onChange={e => { stop(); ctxRef.current = []; const next = e.target.value as TLang; if (side === "from") { if (next === outLang) setOutLang(hearLang); setHearLang(next); } else { if (next === hearLang) setHearLang(outLang); setOutLang(next); } }} className="mt-1 block w-full min-w-0 rounded-lg border bg-background py-2 px-2 text-sm">
              {(["Indian & regional", "International"] as const).map(group => <optgroup key={group} label={group}>{TRANSLATOR_LANGUAGES.filter(l => l[3] === group).map(l => <option key={l[0]} value={l[0]}>{l[1]}</option>)}</optgroup>)}
            </select>
          </label>)}
          <Button variant="ghost" size="icon" disabled={mediaWorking} className="col-start-2 row-start-1" aria-label="Swap languages" onClick={() => { stop(); setHearLang(outLang); setOutLang(hearLang); ctxRef.current = []; }}><ArrowLeftRight className="h-4 w-4" /></Button>
        </div>

        {(mode === "conversation" || mode === "interpreter") && <div aria-label="Conversation style" className="hidden lg:flex gap-2">
          {([["interpreter", "Headphone Interpreter"], ["conversation", "Two-Way Conversation"]] as const).map(([m, label]) => <button key={m} disabled={mediaWorking} aria-pressed={mode === m} data-tone={m} onClick={() => switchMode(m)} className="translator-choice rounded-full border px-4 py-2 text-sm font-medium">{label}</button>)}
        </div>}
        {activity.notice && <p role="status" className="text-xs text-destructive">{activity.notice}</p>}
        {(mode === "audio" || mode === "photo" || mode === "video") && <MediaTranslationPanel key={mode} onResult={recordResult} onOriginal={recordOriginal} signedIn={!!activity.userId} onWorking={setMediaWorking} kind={mode} from={hearLang} to={outLang} speak={speak} liveActive={audioLive} onExitLive={() => { stop(); setAudioLive(false); }} onLiveVoice={() => { stop(); setAudioLive(true); }} />}
        {audioLive && <div className="flex items-center justify-between gap-2"><h2 className="font-semibold">Live voice & transcription</h2><Button variant="outline" size="sm" onClick={() => { stop(); setAudioLive(false); }}>Back to voice notes</Button></div>}
        {(mode === "interpreter" || audioLive) && !autoActive ? (
          <div className="translator-listen-controls hidden lg:flex items-center justify-end">

            <button disabled={!!staffAccess.user && !supported} onClick={() => (activeLang ? stop() : start(listenLang))}
              className={`ml-auto flex h-16 min-w-32 flex-row gap-2 items-center justify-center rounded-full px-4 text-primary-foreground shadow-xl transition disabled:opacity-50 ${activeLang ? "bg-destructive animate-pulse" : "bg-primary hover:scale-105"}`}>
              {activeLang ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              <span className="text-sm font-semibold">{activeLang ? "Stop" : "Start listening"}</span>
            </button>
          </div>
        ) : mode === "conversation" && !autoActive ? (
          <div className="grid grid-cols-2 gap-3">
            {([hearLang, outLang] as TLang[]).map((l) => {
              const on = activeLang === l;
              return (
                <button key={l} disabled={!!staffAccess.user && !supported} onClick={() => (on ? stop() : start(l))}
                  className={`translator-conversation-mic rounded-xl p-3 text-primary-foreground shadow-lg transition disabled:opacity-50 ${l === "en" ? "bg-primary" : "bg-accent text-accent-foreground"} ${on ? "ring-4 ring-destructive animate-pulse" : ""}`}>
                  {on ? <MicOff className="mx-auto h-8 w-8" /> : <Mic className="mx-auto h-8 w-8" />}
                  <div className="mt-2 font-bold">{on ? "Listening… tap to stop" : `Tap & speak ${LANG_LABEL[l]}`}</div>
                  <div className="text-xs opacity-90 flex items-center justify-center gap-1"><Headphones className="h-4 w-4" aria-hidden="true" />{`${LANG_LABEL[l === hearLang ? outLang : hearLang]} (You hear)`}</div>
                </button>
              );
            })}
          </div>
        ) : null}

        {notice && <p role="status" className="rounded-lg bg-accent/15 px-2 py-1 text-xs">{notice}</p>}

        {(mode === "interpreter" || mode === "conversation" || audioLive) && <>

        <div className="flex flex-wrap gap-2 items-center justify-between">
          <h2 className="font-semibold text-lg">Live transcript</h2>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} /> Speak aloud
            </label>
            <Button variant="ghost" size="sm" onClick={() => { requests.current.forEach(a => a.abort()); requests.current.clear(); setLines([]); ctxRef.current = []; }} disabled={!lines.length}>
              <Trash2 className="h-4 w-4 mr-1" /> Clear view
            </Button>
          </div>
        </div>
        <div ref={feedRef} className="translator-feed h-[45vh] overflow-y-auto rounded-2xl border bg-card p-4 space-y-3">
          {!lines.length && !interim && <p className="translator-empty text-center text-muted-foreground pt-10"><span className="block text-2xl font-normal mb-3">Speak to translate</span>Captions will appear here as people speak.</p>}
          {lines.map((x) => (
            <div key={x.id} className={`translator-caption rounded-xl p-3 ${x.from === "en" ? "bg-primary/10 mr-8" : "bg-accent/15 ml-8"}`}>
              <div className="translator-source"><p dir="auto" lang={x.from} className="text-xs text-muted-foreground">{x.source}</p>
              <Pronunciation text={x.source} lang={x.from} /></div>
              <div className="translator-target">
              <p className="text-base sm:text-lg font-semibold mt-1">
                {x.pending ? <span className="text-muted-foreground animate-pulse">Translating…</span> : x.error ? <span className="text-destructive">{x.error}</span> : x.target}
              </p>
              {!x.pending && !x.error && <Pronunciation text={x.target} lang={x.to} />}
              <Button variant="ghost" size="sm" aria-label="Delete transcript" onClick={() => { lineRequests.current.get(x.id)?.abort(); cancelSpeech(); setLines(current => current.filter(line => line.id !== x.id)); ctxRef.current = []; }}><Trash2 className="h-4 w-4" />Delete</Button>
              {!x.pending && !x.error && (
                <div className="mt-1 flex flex-wrap gap-1">
                  <Button variant="ghost" size="sm" aria-label="Replay" onClick={() => speak(x.target, x.to)}><Volume2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" aria-label="Copy" onClick={() => navigator.clipboard?.writeText(x.target)}><Copy className="h-4 w-4" /></Button>
                  <OpenInGoogleTranslate text={x.source} from={x.from} to={x.to} />
                </div>
              )}
              </div>
            </div>
          ))}
          {interim && <p className="italic text-muted-foreground">{interim}…</p>}
        </div>
        </>}
      </div>
      <nav aria-label="Translation actions" className="translator-mobile-dock lg:hidden">
        <button disabled={mediaWorking} aria-pressed={mode === "conversation"} onClick={() => switchMode("conversation")} className="translator-dock-side"><MessagesSquare className="h-6 w-6" /><span>Conversation</span></button>
        <button disabled={mediaWorking || (!!staffAccess.user && !supported && !autoActive)} aria-label={activeLang || autoActive ? "Stop listening" : "Start listening"} aria-pressed={!!activeLang || autoActive} onClick={() => { if (activeLang || autoActive) stop(); else if (mode === "interpreter" || audioLive) start(hearLang); else switchMode("interpreter"); }} className="translator-dock-mic">{activeLang || autoActive ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}</button>
        <button disabled={mediaWorking} aria-pressed={mode === "photo"} onClick={() => switchMode("photo")} className="translator-dock-side"><Camera className="h-6 w-6" /><span>Camera</span></button>
      </nav>
      <Sheet open={autoOpen} onOpenChange={setAutoOpen}>
        <SheetContent side="bottom" className="translator-app rounded-t-3xl max-h-[85dvh] overflow-y-auto">
          <SheetHeader className="mb-4"><SheetTitle>Automatic two-way listening</SheetTitle><SheetDescription>{LANG_LABEL[hearLang]} ↔ {LANG_LABEL[outLang]}</SheetDescription></SheetHeader>
          <div className="space-y-3 text-sm">
            <p>Recognizes either selected language with Groq Whisper, then translates to the other. Speak one language per phrase; pause for the translation before replying. Not simultaneous overlapping speech or guaranteed instant streaming.</p>
            <p className="text-muted-foreground">Available in Conversation, Headphone Interpreter and Live Voice. Starting from Photo or Video opens Conversation. Changing modes stops Auto; tap Auto to start a new session.</p>
            <p className="text-muted-foreground">Short microphone clips (up to 12 seconds) go to Groq using the school's confirmed Free plan. Free-plan limits apply. No Lovable AI calls. Clips are temporary and are not saved to history; translated text follows your private history settings.</p>
            <p className="font-medium">Google Speech fallback OFF · Delays never send audio to Google.</p>
            {staffAccess.checking ? <p role="status">Checking staff access…</p> : !staffAccess.isStaff ? <div><p role="status">Sign in as school staff to use Auto. Manual listening remains available.</p>{!staffAccess.user && <Button className="mt-2" onClick={() => { setAutoOpen(false); setSignInOpen(true); }}>School account sign in</Button>}</div> : <>
              <label className="flex items-start gap-2"><input type="checkbox" checked={autoConsent} onChange={e => setAutoConsent(e.target.checked)} />I agree to send microphone phrases to Groq for this Auto listening session.</label>
              <Button disabled={!autoConsent} onClick={() => void beginAuto()}>Start Auto listening</Button>
            </>}
          </div>
        </SheetContent>
      </Sheet>
      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
        <SheetContent side="right" className="translator-app w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader className="mb-5"><SheetTitle>Activity history</SheetTitle><SheetDescription>Private history across all translation modes.</SheetDescription></SheetHeader>
          <TranslatorHistoryPanel controller={activity} speak={speak} onSignIn={() => { setHistoryOpen(false); setSignInOpen(true); }} />
        </SheetContent>
      </Sheet>
      <Sheet open={signInOpen} onOpenChange={setSignInOpen}>
        <SheetContent data-translator-account-access side="right" className="translator-app w-full sm:max-w-md overflow-y-auto">
          <SheetHeader className="mb-5"><SheetTitle>{staffAccess.user ? 'School account' : 'Sign in to Live Translator'}</SheetTitle><SheetDescription>Existing school account access, without leaving the translator.</SheetDescription></SheetHeader>
          <TranslatorSignIn user={staffAccess.user} onSignedIn={() => setSignInOpen(false)} />
        </SheetContent>
      </Sheet>
      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent side="bottom" className="translator-app max-h-[85dvh] overflow-y-auto rounded-t-3xl">
          <SheetHeader className="mb-5"><SheetTitle>Translator settings</SheetTitle><SheetDescription>Voice choices, fallback speech and app installation.</SheetDescription></SheetHeader>
          {settingsPanel}
        </SheetContent>
      </Sheet>
      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="translator-app rounded-t-3xl">
          <SheetHeader className="mb-5"><SheetTitle>More translation modes</SheetTitle><SheetDescription>Choose a mode. Your media stays temporary.</SheetDescription></SheetHeader>
          <div className="grid grid-cols-2 gap-3">
            {([["interpreter", "Headphone Interpreter", Headphones], ["audio", "Voice notes", AudioLines], ["photo", "Photo", Image], ["video", "Video", Video]] as const).map(([m, label, Icon]) => <button key={m} disabled={mediaWorking} aria-pressed={mode === m} data-tone={m} className="translator-choice flex items-center gap-3 rounded-2xl border p-4 text-sm font-medium" onClick={() => { switchMode(m); setMoreOpen(false); }}><Icon className="h-5 w-5" />{label}</button>)}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
