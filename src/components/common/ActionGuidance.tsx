import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { focusGuidanceField, guidanceFieldName } from '@/lib/actionGuidance';

/** Native required/email/pattern checks keep blocking submission, with persistent accessible guidance. */
export default function ActionGuidance() {
  const [notice, setNotice] = useState<{ message: string; field: HTMLElement | null } | null>(null);
  const location = useLocation();
  useEffect(() => { setNotice(null); }, [location.pathname, location.search]);
  useEffect(() => {
    let pending: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null = null;
    const invalid = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) return;
      event.preventDefault();
      if (pending) return;
      pending = field;
      // Browsers may checkpoint microtasks between invalid events; batch until the next task.
      window.setTimeout(() => {
        if (!pending) return;
        const first = pending;
        pending = null;
        const name = guidanceFieldName(first);
        const message = first.validity.valueMissing ? `Please complete ${name} before continuing.`
          : `Please check ${name}. ${first.validationMessage}`;
        setNotice({ message, field: first });
        focusGuidanceField(first);
      }, 0);
    };
    const custom = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      setNotice(detail);
      focusGuidanceField(detail.field);
    };
    const edit = (event: Event) => setNotice(current => current?.field === event.target ? null : current);
    document.addEventListener('invalid', invalid, true);
    document.addEventListener('school-action-guidance', custom);
    document.addEventListener('input', edit);
    document.addEventListener('change', edit);
    return () => {
      pending = null;
      document.removeEventListener('invalid', invalid, true);
      document.removeEventListener('school-action-guidance', custom);
      document.removeEventListener('input', edit);
      document.removeEventListener('change', edit);
    };
  }, []);
  return notice ? <div role="alert" className="fixed bottom-5 left-4 right-4 z-[100] mx-auto max-w-xl rounded-xl border border-destructive/40 bg-background p-4 text-sm font-medium text-destructive shadow-lg flex items-start gap-3">
    <span className="flex-1">{notice.message}</span>
    <button type="button" aria-label="Dismiss guidance" onClick={() => setNotice(null)} className="shrink-0 rounded px-2 focus-visible:ring-2 focus-visible:ring-ring">✕</button>
  </div> : null;
}
