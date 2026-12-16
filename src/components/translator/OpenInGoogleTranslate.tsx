import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { googleTranslateUrl } from "@/lib/googleTranslateLink";

/** Opens the sentence in Google Translate and copies it, because the Android app may open empty. */
export default function OpenInGoogleTranslate({ text, from, to }: { text: string; from: string; to: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { setCopied(false); }, [text]);
  if (!text.trim()) return null;
  const copy = () => {
    void navigator.clipboard?.writeText(text.trim()).then(() => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 8000);
    }).catch(() => setCopied(false));
  };
  return <>
    <Button asChild variant="ghost" size="sm">
      <a href={googleTranslateUrl(text, from, to)} target="_blank" rel="noopener noreferrer" aria-label="Open in Google Translate" onClick={copy}><ExternalLink className="h-4 w-4" />Google Translate</a>
    </Button>
    {copied && <span role="status" className="self-center text-xs text-muted-foreground">Sentence copied — tap Paste if Google Translate opens empty.</span>}
  </>;
}
