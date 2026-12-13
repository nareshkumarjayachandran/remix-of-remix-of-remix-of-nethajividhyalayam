import { useState, type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

type Props = ComponentProps<typeof Button> & { blockedReason?: string | null; focusSelector?: string };

/** Missing prerequisites explain themselves on click; busy locks remain native disabled buttons. */
export function GuidanceButton({ blockedReason, focusSelector, onClick, ...props }: Props) {
  const [shownReason, setShownReason] = useState('');
  return <>
    <Button {...props} onClick={event => {
      if (blockedReason) {
        event.preventDefault();
        setShownReason(blockedReason);
        const field = focusSelector ? document.querySelector<HTMLElement>(focusSelector) : null;
        field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        field?.focus({ preventScroll: true });
        return;
      }
      setShownReason('');
      onClick?.(event);
    }} />
    {blockedReason && shownReason === blockedReason && <p role="alert" className="basis-full text-sm font-medium text-destructive">{shownReason}</p>}
  </>;
}
