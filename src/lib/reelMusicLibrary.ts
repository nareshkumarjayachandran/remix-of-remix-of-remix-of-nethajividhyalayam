import ukulele from '@/assets/reel-music/happy-whistling-ukulele.mp3.asset.json';
import inspiration from '@/assets/reel-music/inspiration.mp3.asset.json';
import advertime from '@/assets/reel-music/advertime.mp3.asset.json';
import sunshine from '@/assets/reel-music/city-sunshine.mp3.asset.json';
import playful from '@/assets/reel-music/and-just-like-that.mp3.asset.json';

/** FreePD public-domain recordings, preserved by FreePD.cn. Keep source evidence with each track. */
export const ONLINE_REEL_MUSIC = [
  { id: 'free-ukulele', name: 'Happy Whistling Ukulele · Cheerful Kids', title: 'Happy Whistling Ukulele', artist: 'Rafael Krux', asset: ukulele, source: 'https://freepd.cn/music/track/happy-whistling-ukulele' },
  { id: 'free-inspiration', name: 'Inspiration · Assembly & Motivation', title: 'Inspiration', artist: 'Rafael Krux', asset: inspiration, source: 'https://freepd.cn/music/track/inspiration' },
  { id: 'free-advertime', name: 'Advertime · Acoustic & Piano', title: 'Advertime', artist: 'Rafael Krux', asset: advertime, source: 'https://freepd.cn/music/track/advertime' },
  { id: 'free-sunshine', name: 'City Sunshine · Energetic Campus', title: 'City Sunshine', artist: 'Kevin MacLeod', asset: sunshine, source: 'https://freepd.cn/music/track/city-sunshine' },
  { id: 'free-playful', name: 'And Just Like That · Playful Little Ones', title: 'And Just Like That', artist: 'Bryan Teoh', asset: playful, source: 'https://freepd.cn/music/track/and-just-like-that' },
].map(track => ({ ...track, license: 'CC0 1.0 / Public Domain', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' }));

/** Bound download time and propagate Cancel through the same signal used by the recorder. */
export async function loadOnlineReelMusic(id: string, signal: AbortSignal): Promise<ArrayBuffer> {
  const track = ONLINE_REEL_MUSIC.find(track => track.id === id);
  if (!track) throw new Error('Choose an available instrumental track.');
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal.aborted) cancel();
  signal.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 30_000);
  try {
    const response = await fetch(track.asset.url, { signal: controller.signal, credentials: 'omit' });
    if (!response.ok) throw new Error('Could not download the selected instrumental.');
    const bytes = await response.arrayBuffer();
    if (!bytes.byteLength || bytes.byteLength > 25 * 1024 * 1024) throw new Error('The selected instrumental is empty or too large.');
    return bytes;
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}