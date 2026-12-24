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
  it('preserves a working language selector while the popup is closed and reopened', async () => {
    const TranslateElement = vi.fn(function (_options: unknown, id: string) {
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Google page language');
      select.innerHTML = '<option value="">Select Language</option><option value="ta">Tamil</option>';
      document.getElementById(id)!.appendChild(select);
    });
    (window as any).google = { translate: { TranslateElement } };
    show();
    const button = screen.getByRole('button', { name: 'Translate this whole page (Google)' });
    for (let opening = 1; opening <= 3; opening++) {
      fireEvent.click(button);
      const select = await screen.findByRole('combobox', { name: 'Google page language' });
      fireEvent.change(select, { target: { value: 'ta' } });
      expect(select).toHaveValue('ta');
      expect(TranslateElement).toHaveBeenCalledTimes(1);
      fireEvent.click(button);
      expect(screen.queryByRole('combobox', { name: 'Google page language' })).toBeNull();
    }
  });
});