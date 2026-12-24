import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LiveTranslator from '@/pages/LiveTranslator';
import { TooltipProvider } from '@/components/ui/tooltip';

const state = vi.hoisted(() => ({ user: null as any, start: vi.fn(), stop: vi.fn() }));
vi.mock('@/hooks/useStaffPublishingAccess', () => ({ useStaffPublishingAccess: () => ({ user: state.user, checking: false, isStaff: false }) }));
vi.mock('@/hooks/useTranslatorHistory', () => ({ useTranslatorHistory: () => ({ userId: state.user?.id, ready: true, record: vi.fn(), notice: '' }) }));
beforeEach(() => {
  state.user = null; vi.clearAllMocks();
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', { configurable: true, value: vi.fn() });
  vi.stubGlobal('SpeechRecognition', class { start = state.start; stop = state.stop; abort = vi.fn(); });
  vi.stubGlobal('speechSynthesis', Object.assign(new EventTarget(), { cancel: vi.fn(), getVoices: () => [] }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); document.getElementById('google-site-translate-script')?.remove(); delete (window as any).google; });
const open = () => render(<MemoryRouter><TooltipProvider><LiveTranslator /></TooltipProvider></MemoryRouter>);
describe('Translator requires sign-in', () => {
  it('allows guests to open and use page translation without unlocking microphones', () => {
    open();
    expect(document.getElementById('google-site-translate-script')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Translate this whole page (Google)' }));
    expect(screen.getByText('Translate this page', { exact: true })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Sign in to Live Translator' })).not.toBeInTheDocument();
    expect(document.getElementById('google-site-translate-script')).not.toBeNull();
    const selector = document.createElement('select');
    selector.setAttribute('aria-label', 'Page language');
    document.querySelector('[data-translator-page-translation][translate="no"]')!.appendChild(selector);
    fireEvent.pointerDown(selector);
    fireEvent.keyDown(selector, { key: 'ArrowDown' });
    expect(screen.queryByRole('heading', { name: 'Sign in to Live Translator' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Translate this whole page (Google)' }));
    fireEvent.click(document.querySelector('.translator-listen-controls button')!);
    expect(screen.getByRole('heading', { name: 'Sign in to Live Translator' })).toBeVisible();
    expect(state.start).not.toHaveBeenCalled();
  });
  it.each(['Automatic listening', 'Activity history', 'More translation modes', 'Translator settings', 'Camera'])('opens sign-in for guest %s without starting recognition', name => {
    open(); fireEvent.click(screen.getByRole('button', { name }));
    expect(screen.getByRole('heading', { name: 'Sign in to Live Translator' })).toBeVisible();
    expect(state.start).not.toHaveBeenCalled();
  });
  it('blocks guest microphone and allows typing into sign-in', () => {
    open(); fireEvent.click(document.querySelector('.translator-listen-controls button')!);
    expect(screen.getByRole('form', { name: 'Translator sign-in' })).toBeVisible();
    expect(state.start).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('School account email'), { target: { value: 'teacher@example.org' } });
    expect(screen.getByLabelText('School account email')).toHaveValue('teacher@example.org');
  });
  it('opens sign-in instead of changing guest modes', () => {
    open(); fireEvent.click(screen.getByRole('tab', { name: 'Photo' }));
    expect(screen.getByRole('heading', { name: 'Sign in to Live Translator' })).toBeVisible();
    expect(document.querySelector('[role="tab"][data-tone="photo"]')).toHaveAttribute('aria-selected', 'false');
  });
  it('blocks guest keyboard language changes', () => {
    open(); const language = screen.getByRole('combobox', { name: 'From language' });
    fireEvent.keyDown(language, { key: 'ArrowDown' });
    expect(screen.getByRole('heading', { name: 'Sign in to Live Translator' })).toBeVisible();
    expect(language).toHaveValue('en');
  });
  it('allows signed-in manual listening and stops it on sign-out', () => {
    state.user = { id: 'teacher', email: 'teacher@example.org' };
    const view = open(); fireEvent.click(document.querySelector('.translator-listen-controls button')!);
    expect(state.start).toHaveBeenCalledOnce();
    state.user = null; view.rerender(<MemoryRouter><TooltipProvider><LiveTranslator /></TooltipProvider></MemoryRouter>);
    expect(state.stop).toHaveBeenCalledOnce();
    fireEvent.click(document.querySelector('.translator-listen-controls button')!);
    expect(screen.getByRole('heading', { name: 'Sign in to Live Translator' })).toBeVisible();
    expect(state.start).toHaveBeenCalledOnce();
  });
});