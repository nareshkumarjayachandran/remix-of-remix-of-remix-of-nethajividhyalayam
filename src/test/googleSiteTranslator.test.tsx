import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GoogleSiteTranslator from '@/components/translator/GoogleSiteTranslator';
import { TooltipProvider } from '@/components/ui/tooltip';

afterEach(() => {
  cleanup();
  document.getElementById('google-site-translate-script')?.remove();
  delete (window as any).google;
});
const show = () => render(<TooltipProvider><GoogleSiteTranslator iconOnly /></TooltipProvider>);
describe('Click-only Google page translation', () => {
  it('does not load Google before the visitor clicks the globe', () => {
    show();
    expect(document.getElementById('google-site-translate-script')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Translate this whole page (Google)' }));
    expect(document.getElementById('google-site-translate-script')).toHaveAttribute('src', expect.stringContaining('translate.google.com/translate_a/element.js'));
  });
  it('initializes the page selector when Google finishes loading', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Translate this whole page (Google)' }));
    const TranslateElement = vi.fn(function () {});
    (window as any).google = { translate: { TranslateElement } };
    act(() => window.dispatchEvent(new Event('google-site-translate-ready')));
    expect(TranslateElement).toHaveBeenCalledWith({ pageLanguage: 'en', autoDisplay: false }, expect.stringContaining('google-site-translate-'));
  });
  it('shows a safe error and permits loading again after closing', () => {
    show();
    const button = screen.getByRole('button', { name: 'Translate this whole page (Google)' });
    fireEvent.click(button);
    fireEvent.error(document.getElementById('google-site-translate-script')!);
    expect(screen.getByRole('alert')).toHaveTextContent('could not load');
    expect(document.getElementById('google-site-translate-script')).toBeNull();
    fireEvent.click(button);
    fireEvent.click(button);
    expect(document.getElementById('google-site-translate-script')).not.toBeNull();
  });
  it('keeps the same Google language selector when the popup is reopened', () => {
    const TranslateElement = vi.fn(function (_options, id: string) {
      const selector = document.createElement('select');
      selector.setAttribute('aria-label', 'Select Language');
      selector.innerHTML = '<option>Tamil</option>';
      document.getElementById(id)!.appendChild(selector);
    });
    (window as any).google = { translate: { TranslateElement } };
    show();
    const button = screen.getByRole('button', { name: 'Translate this whole page (Google)' });
    fireEvent.click(button);
    const selector = screen.getByRole('combobox', { name: 'Select Language' });
    fireEvent.click(button);
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.getByRole('combobox', { name: 'Select Language' })).toBe(selector);
    expect(TranslateElement).toHaveBeenCalledTimes(1);
  });
});