import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GuidanceButton } from '@/components/celebration/GuidanceButton';
import VideoBrander from '@/components/celebration/VideoBrander';
import ReelAudioPanel from '@/components/celebration/ReelAudioPanel';
import DailyOccasionPicker from '@/components/celebration/DailyOccasionPicker';
import DailyAutomationPanel from '@/components/celebration/DailyAutomationPanel';
import { DEFAULT_REEL_AUDIO } from '@/lib/reelAudio';

const { invoke, select } = vi.hoisted(() => ({ invoke: vi.fn(), select: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke }, from: () => ({ select }) } }));
vi.mock('@/lib/reelComposer', () => ({ loadReelImage: vi.fn(), recordPhotoReel: vi.fn() }));
vi.mock('@/lib/dailyCelebrations', async importOriginal => ({ ...await importOriginal<object>(), occasionsForDate: () => [], annualOccasionsForYear: () => [] }));
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it('explains a prerequisite, focuses its field and prevents the action until resolved', () => {
  const action = vi.fn();
  const view = render(<><input id="title" aria-label="Title" /><GuidanceButton blockedReason="Enter a title" focusSelector="#title" onClick={action}>Create</GuidanceButton></>);
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Enter a title');
  expect(screen.getByLabelText('Title')).toHaveFocus();
  expect(action).not.toHaveBeenCalled();
  view.rerender(<GuidanceButton onClick={action}>Create</GuidanceButton>);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  expect(action).toHaveBeenCalledOnce();
});
it('retains a processing lock even when a requirement is missing', () => {
  const action = vi.fn();
  render(<GuidanceButton disabled blockedReason="Enter a title" onClick={action}>Busy</GuidanceButton>);
  fireEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('button')).toBeDisabled();
  expect(action).not.toHaveBeenCalled();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
it('prompts and focuses Event Title when Bake is clicked without a title', () => {
  const branded = vi.fn();
  render(<><input id="reel-title" aria-label="Event Title" /><VideoBrander source={{ url: '', duration: 300 }} title=" " date="" style="gold" disabled={false} active onBusyChange={vi.fn()} onBranded={branded} /></>);
  fireEvent.click(screen.getByRole('button', { name: 'Bake Logo & Title into MP4' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Please enter an Event Title');
  expect(screen.getByLabelText('Event Title')).toHaveFocus();
  expect(branded).not.toHaveBeenCalled();
});
it('keeps invalid-cut preview clickable but focuses End time without playing', () => {
  render(<VideoBrander source={{ url: '', duration: 300 }} title="Event" date="" style="gold" disabled={false} active onBusyChange={vi.fn()} onBranded={vi.fn()} />);
  fireEvent.change(screen.getByLabelText('End time (seconds)'), { target: { value: '98' } });
  fireEvent.click(screen.getByRole('button', { name: 'Preview Selected Cut' }));
  expect(screen.getByLabelText('End time (seconds)')).toHaveFocus();
  expect(screen.getByRole('button', { name: 'Preview Selected Cut' })).toBeEnabled();
});
describe('audio guidance', () => {
  it.each(['none', 'custom'])('explains missing %s preview requirements', track => {
    render(<ReelAudioPanel settings={{ ...DEFAULT_REEL_AUDIO, track }} onChange={vi.fn()} disabled={false} active />);
    fireEvent.click(screen.getByRole('button', { name: 'Preview Audio Mix' }));
    expect(screen.getByRole('alert')).toHaveTextContent(track === 'none' ? 'Upload an event MP4' : 'Upload your music file');
    expect(screen.getByLabelText('Music Selection')).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Stop Audio Preview' })).not.toBeInTheDocument();
  });
});
it('explains no matching occasions without inventing a checkbox requirement', () => {
  const pick = vi.fn();
  render(<DailyOccasionPicker onPick={pick} />);
  fireEvent.click(screen.getByRole('button', { name: 'Use Today’s Picks' }));
  expect(screen.getByRole('alert')).toHaveTextContent('No occasions match this date and category');
  expect(pick).not.toHaveBeenCalled();
});
it('blocks missing categories, unsaved changes, empty today and short dated titles without requests', async () => {
  invoke.mockResolvedValue({ data: { settings: { enabled: false, categories: [], platforms: [], website: true, language: 'en', broadcast_hour: 0 }, runs: [], today: [] }, error: null });
  select.mockReturnValue({ order: () => Promise.resolve({ data: [], error: null }) });
  render(<QueryClientProvider client={new QueryClient()}><DailyAutomationPanel /></QueryClientProvider>);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Save Daily Schedule' })).toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: 'Save Daily Schedule' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Select at least one Daily Category');
  fireEvent.click(screen.getByRole('button', { name: 'Publish Today Immediately' }));
  expect(screen.getAllByRole('alert').some(e => e.textContent?.includes('No occasions match'))).toBe(true);
  fireEvent.click(screen.getByRole('switch', { name: 'Daily Auto-Broadcast' }));
  fireEvent.click(screen.getByRole('button', { name: 'Publish Today Immediately' }));
  expect(screen.getAllByRole('alert').some(e => e.textContent?.includes('Save Daily Schedule first'))).toBe(true);
  fireEvent.click(screen.getByText('Add Festival or Campus Date'));
  fireEvent.click(screen.getByRole('button', { name: 'Add Dated Occasion' }));
  expect(screen.getByLabelText('Occasion')).toHaveFocus();
  expect(invoke).toHaveBeenCalledTimes(1);
});
