/** Shared presentation-only feedback; never performs or retries the protected action. */
export function focusGuidanceField(field: HTMLElement | null) {
  if (!field) return;
  for (let parent = field.parentElement; parent; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
  }
  field.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  field.focus({ preventScroll: true });
}
export function showActionGuidance(message: string, selector?: string) {
  const field = selector ? document.querySelector<HTMLElement>(selector) : null;
  document.dispatchEvent(new CustomEvent('school-action-guidance', { detail: { message, field } }));
}
export function guidanceFieldName(field: HTMLElement): string {
  const control = field as HTMLInputElement;
  return control.labels?.[0]?.textContent?.replace(/\s*\*\s*$/, '').trim()
    || field.getAttribute('aria-label')
    || field.parentElement?.querySelector('label')?.textContent?.replace(/\s*\*\s*$/, '').trim()
    || field.getAttribute('placeholder') || 'this field';
}
