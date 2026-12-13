import { useState } from 'react';
import { Link2, Check } from 'lucide-react';
import { shareUrl, officialPageUrl, type ShareTarget } from '@/lib/shareLinks';
import { cn } from '@/lib/utils';

const icons: Record<ShareTarget, JSX.Element> = {
  whatsapp: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5 2.5 1 3 .8 3.6.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4zM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>,
  facebook: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M14 8V6c0-.9.6-1 1-1h2.5V1H14c-3.3 0-4 2.4-4 4v3H7.5v4H10v11h4V12h3l.5-4H14z"/></svg>,
  x: <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M18.2 2h3.4l-7.4 8.5L23 22h-6.8l-5.3-7-6.1 7H1.4l7.9-9L1 2h7l4.8 6.4L18.2 2zm-1.2 18h1.9L7.1 4H5.1L17 20z"/></svg>,
};
const styles: Record<ShareTarget, string> = { whatsapp: 'bg-[#25D366] text-white', facebook: 'bg-[#1877F2] text-white', x: 'bg-black text-white' };
const names: Record<ShareTarget, string> = { whatsapp: 'WhatsApp', facebook: 'Facebook', x: 'X' };

export default function ShareButtons({ path, text, className, compact }: { path: string; text: string; className?: string; compact?: boolean }) {
  const link = officialPageUrl(path);
  const [copied, setCopied] = useState(false);
  const message = `${text} — Nethaji Vidhyalayam Nursery & Primary School`;
  const copy = async () => {
    try { if (navigator.share && compact) { await navigator.share({ title: text, text: message, url: link }); return; } await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* cancelled */ }
  };
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)} onClick={e => e.stopPropagation()}>
      {!compact && <span className="text-xs font-semibold text-muted-foreground mr-1">Share:</span>}
      {(Object.keys(names) as ShareTarget[]).map(t => (
        <a key={t} href={shareUrl(t, link, message)} target="_blank" rel="noopener noreferrer" aria-label={`Share to ${names[t]}`}
          className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm hover:opacity-90', styles[t])}>
          {icons[t]}{!compact && names[t]}
        </a>
      ))}
      <button type="button" onClick={copy} aria-label="Copy link" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold bg-muted text-foreground border hover:bg-muted/70">
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}{!compact && (copied ? 'Copied' : 'Copy Link')}
      </button>
    </div>
  );
}
