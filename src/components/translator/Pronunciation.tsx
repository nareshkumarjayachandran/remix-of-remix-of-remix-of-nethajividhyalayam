import { useEffect, useState } from "react";
import { romanize, TLang } from "@/lib/liveTranslator";

export default function Pronunciation({ text, lang }: { text: string; lang: TLang }) {
  const [value, setValue] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setValue(""); setFailed(false);
    if (!text || lang === "en") return;
    const abort = new AbortController();
    romanize(text, lang, abort.signal).then(result => { if (!abort.signal.aborted) setValue(result); })
      .catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, [text, lang]);
  if (!text || lang === "en") return null;
  return <p className="mt-1 text-xs text-muted-foreground break-words" aria-label={`${lang === "ta" ? "Tanglish" : "Pronunciation"} in English letters`}>
    {lang === "ta" ? "Tanglish" : "Pronunciation"}: {value || (failed ? "Unavailable. Translation is still ready." : "Preparing pronunciation…")}
  </p>;
}