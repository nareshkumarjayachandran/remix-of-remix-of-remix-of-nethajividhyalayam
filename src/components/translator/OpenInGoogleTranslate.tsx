import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { googleTranslateUrl } from "@/lib/googleTranslateLink";

export default function OpenInGoogleTranslate({ text, from, to }: { text: string; from: string; to: string }) {
  if (!text.trim()) return null;
  return <Button asChild variant="ghost" size="sm">
    <a href={googleTranslateUrl(text, from, to)} target="_blank" rel="noopener noreferrer" aria-label="Open in Google Translate"><ExternalLink className="h-4 w-4" />Google Translate</a>
  </Button>;
}
