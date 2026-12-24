import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const SCRIPT_ID = "google-site-translate-script";
let selectorSequence = 0;

/** Google's free Website Translator dropdown. Loads only after the visitor taps it. */
export default function GoogleSiteTranslator({ iconOnly = false }: { iconOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const widget = useRef<HTMLDivElement | null>(null);
  const initialized = useRef(false);
  const [id] = useState(() => `google-site-translate-${++selectorSequence}`);
  useEffect(() => {
    if (!open || !box) return;
    // Google caches its selector by ID. Preserve the actual node across popup
    // unmounts rather than asking Google to rebuild an already-known selector.
    if (!widget.current) {
      widget.current = document.createElement("div");
      widget.current.id = id;
    }
    box.appendChild(widget.current);
    const w = window as any;
    const init = () => {
      if (w.google?.translate?.TranslateElement && !initialized.current) {
        new w.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, id);
        initialized.current = true;
      }
    };
    const fail = () => { setFailed(true); document.getElementById(SCRIPT_ID)?.remove(); };
    setFailed(false);
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    const isNew = !script;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID; script.async = true;
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleSiteTranslateInit";
      w.googleSiteTranslateInit = () => window.dispatchEvent(new Event("google-site-translate-ready"));
    }
    window.addEventListener("google-site-translate-ready", init);
    script.addEventListener("load", init);
    script.addEventListener("error", fail);
    if (w.google?.translate?.TranslateElement) init();
    else if (isNew) document.body.appendChild(script);
    return () => {
      window.removeEventListener("google-site-translate-ready", init);
      script?.removeEventListener("load", init);
      script?.removeEventListener("error", fail);
      widget.current?.remove();
    };
  }, [open, id, box]);
  const panel = <div data-translator-account-access className="space-y-2 text-sm notranslate" translate="no">
    <p className="flex items-center gap-2 font-medium"><Globe className="h-4 w-4" />Translate this page</p>
    <div ref={setBox} />
    {failed && <p role="alert" className="text-xs text-destructive">Google's page translator could not load. Check your connection or ad blocker.</p>}
    <p className="text-xs text-muted-foreground">Google translates page text. Using it sends this page’s text to Google.</p>
  </div>;
  if (iconOnly) return <Popover open={open} onOpenChange={setOpen}>
    <Tooltip delayDuration={150}>
      <TooltipTrigger asChild><PopoverTrigger asChild>
        <button type="button" translate="no" aria-label="Translate this whole page (Google)" className="notranslate flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/15 text-accent transition-colors hover:bg-accent/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
          <Globe className="h-5 w-5" aria-hidden="true" />
        </button>
      </PopoverTrigger></TooltipTrigger>
      {!open && <TooltipContent side="bottom" translate="no" className="notranslate">Translate this whole page (Google)</TooltipContent>}
    </Tooltip>
    <PopoverContent align="end" side="bottom" sideOffset={10} className="z-[80] w-72 max-w-[calc(100vw-2rem)]">{panel}</PopoverContent>
  </Popover>;
  return <div translate="no" className="notranslate rounded-xl border bg-card p-3 text-sm">
    {!open ? <button type="button" className="flex items-center gap-2 font-medium text-primary" onClick={() => setOpen(true)}><Globe className="h-4 w-4" />Translate this whole page (Google)</button>
      : panel}
  </div>;
}
