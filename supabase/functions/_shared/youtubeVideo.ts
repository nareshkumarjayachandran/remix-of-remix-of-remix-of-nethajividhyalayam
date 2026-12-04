export function youtubeUploadSessionPath(location: string): string | null {
  try {
    const url = new URL(location);
    if (url.protocol !== 'https:' || url.hostname !== 'www.googleapis.com' || url.port || url.username || url.password || url.pathname !== '/upload/youtube/v3/videos' || !url.searchParams.get('upload_id')) return null;
    return url.pathname + url.search;
  } catch { return null; }
}

export function youtubeUploadPrivacy(status: { privacyStatus?: string }): 'private' | 'unlisted' | 'public' {
  return status.privacyStatus === 'public' ? 'public' : status.privacyStatus === 'unlisted' ? 'unlisted' : 'private';
}