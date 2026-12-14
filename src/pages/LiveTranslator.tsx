import { useCallback, useEffect, useRef, useState } from "react";
import { Headphones, MessagesSquare, Mic, MicOff, Volume2, Copy, Trash2, ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import PWAInstallBanner from "@/components/ui/PWAInstallBanner";
import { rankVoicesForReader } from "@/lib/speechText";
import { LANG_LABEL, SPEECH_LOCALE, TLang, translate } from "@/lib/liveTranslator";

type Mode = "interpreter" | "conversation";
interface Line { id: number; from: TLang; to: TLang; source: string; target: string; pending: boolean; error?: string }

const getRecognition = () => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export default function LiveTranslator() {
  const [mode, setMode] = useState<Mode>("interpreter");
  const [hearLang, setHearLang] = useState<TLang>("en"); // interpreter: speaker language
  const [activeLang, setActiveLang] = useState<TLang | null>(null);
  const [interim, setInterim] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [notice, setNotice] = useState("");
  const recRef = useRef<any>(null);
  const wantRef = useRef<TLang | null>(null);
  const idRef = useRef(0);
  const ctxRef = useRef<string[]>([]);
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

  const speak = useCallback((text: string, lang: TLang) => {
    if (!("speechSynthesis" in window) || !text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = SPEECH_LOCALE[lang];
    const v = rankVoicesForReader(window.speechSynthesis.getVoices(), lang)[0];
    if (v) u.voice = v;
    else if (lang === "ta") setNotice("No Tamil voice found on this device. Install the Tamil voice in your device's speech settings; captions still work.");
    u.rate = 1.05;
    window.speechSynthesis.speak(u); // queued: phrases play back-to-back
  }, []);

  const handleFinal = useCallback((text: string, from: TLang) => {
    const to: TLang = from === "en" ? "ta" : "en";
    const id = ++idRef.current;
    setLines((l) => [...l, { id, from, to, source: text, target: "", pending: true }]);
    translate(text, from, to, ctxRef.current)
      .then((target) => {
        ctxRef.current = [...ctxRef.current, text].slice(-3);
        setLines((l) => l.map((x) => (x.id === id ? { ...x, target, pending: false } : x)));
        if (autoSpeak) speak(target, to);
      })
      .catch((e) => setLines((l) => l.map((x) => (x.id === id ? { ...x, pending: false, error: e.message } : x))));
  }, [autoSpeak, speak]);

  const stop = useCallback(() => {
    wantRef.current = null;
    recRef.current?.stop();
    recRef.current = null;
    setActiveLang(null);
    setInterim("");
  }, []);

  const start = useCallback((lang: TLang) => {
    const SR = getRecognition();
    if (!SR) return;
    recRef.current?.abort();
    window.speechSynthesis?.cancel();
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
    rec.start();
  }, [handleFinal]);

  useEffect(() => () => { wantRef.current = null; recRef.current?.abort(); window.speechSynthesis?.cancel(); }, []);

  const switchMode = (m: Mode) => { stop(); setMode(m); };
  const listenLang = hearLang;
  const outLang: TLang = hearLang === "en" ? "ta" : "en";

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/5 to-background">
      <section className="bg-primary text-primary-foreground pt-32 pb-10 lg:pt-40 text-center px-14 sm:px-4">
        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold mb-3 [text-wrap:balance]">Nethaji Live Translator</h1>
        <p className="text-base sm:text-lg text-primary-foreground/80 max-w-2xl mx-auto [text-wrap:balance]">
          Speak English, hear Tamil — or talk both ways. Live voice and captions on phone, tablet and PC.
        </p>
      </section>

      <div className="container max-w-4xl mx-auto px-4 py-6 space-y-5">
        <PWAInstallBanner appName="Live Translator" appEmoji="🎧" appColor="from-primary to-accent" description="Install on Android or Windows as its own app — no app store needed." />

        {!supported && (
          <div role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
            Live listening needs Google Chrome or Microsoft Edge. Please open this page in Chrome (Android) or Edge/Chrome (Windows).
          </div>
        )}

        <div role="tablist" aria-label="Translator mode" className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1.5">
          {([["interpreter", "Headphone Interpreter", Headphones], ["conversation", "Two-Way Conversation", MessagesSquare]] as const).map(([m, label, Icon]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm sm:text-base font-semibold transition ${mode === m ? "bg-background shadow text-primary" : "text-muted-foreground"}`}>
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>

        {mode === "interpreter" ? (
          <div className="rounded-2xl border bg-card p-5 space-y-4 text-center">
            <div className="flex items-center justify-center gap-3 text-lg font-semibold">
              <span>Speaker: {LANG_LABEL[listenLang]}</span>
              <Button variant="outline" size="icon" aria-label="Swap languages" onClick={() => { stop(); setHearLang(outLang); }}>
                <ArrowLeftRight className="h-4 w-4" />
              </Button>
              <span>You hear: {LANG_LABEL[outLang]}</span>
            </div>
            <p className="text-sm text-muted-foreground">Put on earphones and place the phone near the speaker. Translations play only in your earphones, phrase by phrase.</p>
            <button disabled={!supported} onClick={() => (activeLang ? stop() : start(listenLang))}
              className={`mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-full text-primary-foreground shadow-xl transition disabled:opacity-50 ${activeLang ? "bg-destructive animate-pulse" : "bg-primary hover:scale-105"}`}>
              {activeLang ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
              <span className="mt-1 text-sm font-semibold">{activeLang ? "Stop" : "Start listening"}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {(["en", "ta"] as TLang[]).map((l) => {
              const on = activeLang === l;
              return (
                <button key={l} disabled={!supported} onClick={() => (on ? stop() : start(l))}
                  className={`rounded-2xl p-5 text-primary-foreground shadow-lg transition disabled:opacity-50 ${l === "en" ? "bg-primary" : "bg-accent text-accent-foreground"} ${on ? "ring-4 ring-destructive animate-pulse" : ""}`}>
                  {on ? <MicOff className="mx-auto h-8 w-8" /> : <Mic className="mx-auto h-8 w-8" />}
                  <div className="mt-2 font-bold">{l === "en" ? (on ? "Listening… tap to stop" : "Tap & speak English") : (on ? "கேட்கிறது… நிறுத்த தட்டவும்" : "தட்டி தமிழில் பேசவும்")}</div>
                  <div className="text-xs opacity-80">{l === "en" ? "They hear Tamil" : "அவர்கள் ஆங்கிலம் கேட்பார்கள்"}</div>
                </button>
              );
            })}
          </div>
        )}

        {notice && <p role="status" className="rounded-lg bg-accent/15 p-3 text-sm">{notice}</p>}

        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Live transcript</h2>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={autoSpeak} onChange={(e) => setAutoSpeak(e.target.checked)} /> Speak aloud
            </label>
            <Button variant="ghost" size="sm" onClick={() => { setLines([]); ctxRef.current = []; }} disabled={!lines.length}>
              <Trash2 className="h-4 w-4 mr-1" /> Clear
            </Button>
          </div>
        </div>
        <div ref={feedRef} className="h-[45vh] overflow-y-auto rounded-2xl border bg-card p-4 space-y-3">
          {!lines.length && !interim && <p className="text-center text-muted-foreground pt-10">Captions will appear here as people speak.</p>}
          {lines.map((x) => (
            <div key={x.id} className={`rounded-xl p-3 ${x.from === "en" ? "bg-primary/10 mr-8" : "bg-accent/15 ml-8"}`}>
              <p className="text-xs text-muted-foreground">{LANG_LABEL[x.from]}: {x.source}</p>
              <p className="text-base sm:text-lg font-semibold mt-1">
                {x.pending ? <span className="text-muted-foreground animate-pulse">Translating…</span> : x.error ? <span className="text-destructive">{x.error}</span> : x.target}
              </p>
              {!x.pending && !x.error && (
                <div className="mt-1 flex gap-1">
                  <Button variant="ghost" size="sm" aria-label="Replay" onClick={() => speak(x.target, x.to)}><Volume2 className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" aria-label="Copy" onClick={() => navigator.clipboard?.writeText(x.target)}><Copy className="h-4 w-4" /></Button>
                </div>
              )}
            </div>
          ))}
          {interim && <p className="italic text-muted-foreground">{interim}…</p>}
        </div>
      </div>
    </div>
  );
}
