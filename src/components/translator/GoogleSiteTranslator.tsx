import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";

const SCRIPT_ID = "google-site-translate-script";

/** Google's free Website Translator dropdown. Loads only after the visitor taps it. */
export default function GoogleSiteTranslator() {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const w = window as any;
    const init = () => { if (box.current && w.google?.translate?.TranslateElement && !box.current.childElementCount) new w.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "google-site-translate"); };
    w.googleSiteTranslateInit = init;
    if (w.google?.translate?.TranslateElement) { init(); return; }
    if (document.getElementById(SCRIPT_ID)) return;
    const s = document.createElement("script");
    s.id = SCRIPT_ID; s.async = true;
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleSiteTranslateInit";
    s.onerror = () => { setFailed(true); s.remove(); };
    document.body.appendChild(s);
  }, [open]);
  return <div className="rounded-xl border bg-card p-3 text-sm">
    {!open ? <button type="button" className="flex items-center gap-2 font-medium text-primary" onClick={() => setOpen(true)}><Globe className="h-4 w-4" />Translate this whole page (Google)</button>
      : <div className="space-y-1"><p className="flex items-center gap-2 text-xs font-medium"><Globe className="h-4 w-4" />Translate this page</p><div id="google-site-translate" ref={box} />{failed && <p role="alert" className="text-xs text-destructive">Google's page translator could not load. Check your connection or ad blocker.</p>}<p className="text-xs text-muted-foreground">Free Google widget; page text is sent to Google.</p></div>}
  </div>;
}
