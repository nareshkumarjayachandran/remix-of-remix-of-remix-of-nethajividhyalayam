import { describe, expect, it } from 'vitest';
import { canExposeVideo, isOwnedVideoPath, validateVideoPublication } from '../../supabase/functions/_shared/celebrationVideo';
import { hasCelebrationStaffRole } from '../../supabase/functions/_shared/celebrationSocial';
import { youtubeUploadPrivacy, youtubeUploadSessionPath } from '../../supabase/functions/_shared/youtubeVideo';
import { videoProcessingState } from '../../supabase/functions/_shared/metaVideo';

describe('isolated event reel publication', () => {
  it('keeps publication limited to protected staff and administrators', () => {
    expect(hasCelebrationStaffRole(['staff'])).toBe(true);
    expect(hasCelebrationStaffRole(['admin'])).toBe(true);
    expect(hasCelebrationStaffRole(['user'])).toBe(false);
    expect(hasCelebrationStaffRole([])).toBe(false);
  });
  it('accepts the 35-second sample and requires a title and website destination', () => {
    const sample = { title: 'Independence Day Celebration', duration: 35.079, home: true, events: true };
    expect(validateVideoPublication(sample)).toBeNull();
    expect(validateVideoPublication({ ...sample, title: '' })).not.toBeNull();
    expect(validateVideoPublication({ ...sample, home: false, events: false })).not.toBeNull();
    expect(validateVideoPublication({ ...sample, duration: 90 })).toBeNull();
    expect(validateVideoPublication({ ...sample, duration: 90.01 })).not.toBeNull();
  });
  it('does not expose unpublished videos, posters, or videos with no website destination', () => {
    const post = { media_type: 'video', is_published: true, show_on_home: true, show_on_events: true, video_path: 'private/reel.mp4' };
    expect(canExposeVideo(post)).toBe(true);
    expect(canExposeVideo({ ...post, is_published: false })).toBe(false);
    expect(canExposeVideo({ ...post, media_type: 'image' })).toBe(false);
    expect(canExposeVideo({ ...post, video_path: null })).toBe(false);
    expect(canExposeVideo({ ...post, show_on_home: false, show_on_events: false })).toBe(false);
  });
  it('accepts only the authenticated uploader’s exact MP4 path', () => {
    const user = '11111111-1111-4111-8111-111111111111';
    const id = '22222222-2222-4222-8222-222222222222';
    expect(isOwnedVideoPath(`${user}/${id}/reel.mp4`, user)).toBe(true);
    expect(isOwnedVideoPath(`33333333-3333-4333-8333-333333333333/${id}/reel.mp4`, user)).toBe(false);
    expect(isOwnedVideoPath(`${user}/../reel.mp4`, user)).toBe(false);
    expect(isOwnedVideoPath(`${user}/${id}/banner.jpg`, user)).toBe(false);
  });
});

describe('safe YouTube upload routing', () => {
  it('keeps resumable sessions on the connected Google upload endpoint', () => {
    expect(youtubeUploadSessionPath('https://www.googleapis.com/upload/youtube/v3/videos?upload_id=example')).toBe('/upload/youtube/v3/videos?upload_id=example');
    expect(youtubeUploadSessionPath('https://evil.example/upload/youtube/v3/videos?upload_id=example')).toBeNull();
    expect(youtubeUploadSessionPath('http://www.googleapis.com/upload/youtube/v3/videos?upload_id=example')).toBeNull();
    expect(youtubeUploadSessionPath('https://www.googleapis.com/upload/youtube/v3/videos')).toBeNull();
    expect(youtubeUploadSessionPath('https://www.googleapis.com/other?upload_id=example')).toBeNull();
  });
  it('reports actual YouTube privacy instead of assuming public publication', () => {
    expect(youtubeUploadPrivacy({ privacyStatus: 'private' })).toBe('private');
    expect(youtubeUploadPrivacy({ privacyStatus: 'public' })).toBe('public');
    expect(youtubeUploadPrivacy({ privacyStatus: 'unlisted' })).toBe('unlisted');
    expect(youtubeUploadPrivacy({})).toBe('private');
  });
});

describe('Meta video readiness', () => {
  it('waits for Instagram processing before publishing the existing container', () => {
    expect(videoProcessingState('instagram', { status_code: 'IN_PROGRESS' })).toBe('processing');
    expect(videoProcessingState('instagram', { status_code: 'FINISHED' })).toBe('ready');
    expect(videoProcessingState('instagram', { status_code: 'ERROR' })).toBe('failed');
    expect(videoProcessingState('instagram', { status_code: 'EXPIRED' })).toBe('failed');
  });
  it('does not claim Facebook publication before the uploaded video is ready', () => {
    expect(videoProcessingState('facebook', { status: { video_status: 'processing' } })).toBe('processing');
    expect(videoProcessingState('facebook', { status: { video_status: 'ready' } })).toBe('ready');
    expect(videoProcessingState('facebook', { status: { video_status: 'error' } })).toBe('failed');
  });
});