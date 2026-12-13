import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import VideoPublishPanel from '@/components/celebration/VideoPublishPanel';

const state = vi.hoisted(() => ({ posts: [] as any[], deliveries: [] as any[], uploads: [] as any[], ready: true, invoke: vi.fn(), upload: vi.fn() }));
vi.mock('@/hooks/useStaffPublishingAccess', () => ({ useStaffPublishingAccess: () => ({ user: { id: 'test' }, isStaff: true, checking: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => ({ select: () => table === 'celebration_posts' ? { eq: () => ({ order: async () => ({ data: state.posts }) }) } : Promise.resolve({ data: table === 'celebration_video_deliveries' ? state.deliveries : state.uploads }) }) } }));
vi.mock('@/lib/celebrationVideoPublishing', async original => ({ ...await original<object>(), invokeVideo: state.invoke, uploadEventReel: state.upload }));
beforeEach(() => {
  state.posts = [{ id: 'video', title: 'School Event', is_published: true, video_branding: false, video_duration: 5, caption_en: 'School Event', caption_ta: '', show_on_events: true }];
  state.deliveries = []; state.uploads = []; state.ready = true;
  Element.prototype.scrollIntoView = vi.fn();
  state.invoke.mockImplementation(async (name: string) => name === 'publish-celebration-youtube' ? { ready: state.ready, channelName: 'School' } : { facebook: state.ready, instagram: state.ready });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });
const props = { file: null, duration: 5, title: 'School Event', date: '', alreadyBranded: true, onBusyChange: vi.fn() };
async function open() {
  render(<VideoPublishPanel {...props} />);
  await waitFor(() => expect(screen.getByRole('button', { name: 'Upload to YouTube' })).toBeInTheDocument());
}
it('explains the missing finished file without uploading', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Publish Video to Website' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Finish Bake Logo & Title into MP4');
  expect(state.upload).not.toHaveBeenCalled();
});
it('focuses YouTube Audience and never sends before the choice', async () => {
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Upload to YouTube' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Please choose YouTube Audience');
  expect(screen.getByRole('combobox', { name: 'YouTube audience' })).toHaveFocus();
  expect(state.invoke.mock.calls.every(([, body]) => body.action === 'status')).toBe(true);
});
it.each(['Facebook', 'Instagram', 'YouTube'])('keeps %s duplicate protection with clickable explanation', async platform => {
  if (platform === 'YouTube') state.uploads = [{ post_id: 'video', status: 'sending', message: 'Sending' }];
  else state.deliveries = [{ id: 'delivery', post_id: 'video', platform: platform.toLowerCase(), status: 'failed', message: 'Failed' }];
  await open();
  fireEvent.click(screen.getByRole('button', { name: platform === 'YouTube' ? 'Upload to YouTube' : `Send to ${platform}` }));
  expect(screen.getByRole('alert')).toHaveTextContent('already exists');
  expect(state.invoke.mock.calls.every(([, body]) => body.action === 'status')).toBe(true);
});
it('requires real baked branding for social delivery', async () => {
  state.posts[0].video_branding = true;
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Send to Instagram' }));
  expect(screen.getByRole('alert')).toHaveTextContent('player overlays only');
  expect(state.invoke.mock.calls.every(([, body]) => body.action === 'status')).toBe(true);
});
it('explains a connection that is not ready', async () => {
  state.ready = false;
  await open();
  fireEvent.click(screen.getByRole('button', { name: 'Send to Facebook' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Facebook is not ready');
});
