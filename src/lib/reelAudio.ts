import { loadOnlineReelMusic, ONLINE_REEL_MUSIC } from './reelMusicLibrary';

export type ReelAudioSettings = { track: string; file?: File; blend: number; original: number };
export const DEFAULT_REEL_AUDIO: ReelAudioSettings = { track: 'none', blend: 25, original: 100 };
export const MUSIC_PRESETS = [
  { id: 'campus', name: 'Cheerful Campus · Bright bells' },
  { id: 'celebration', name: 'Celebration · Rhythmic keys' },
  { id: 'calm', name: 'Gentle Assembly · Soft tones' },
];
const clamp = (n: number) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0)) / 100;
export function reelAudioLevels(settings: ReelAudioSettings) {
  const music = settings.track === 'none' ? 0 : clamp(settings.blend);
  return { music, original: clamp(settings.original) * (1 - music) };
}
export function validateReelAudio(file: File): string | undefined {
  if (!/\.(mp3|m4a|wav)$/i.test(file.name)) return 'Choose an MP3, M4A or WAV audio file.';
  if (file.size > 25 * 1024 * 1024) return 'Choose an audio file smaller than 25 MB.';
  if (!file.size) return 'This audio file is empty.';
}
/** Original deterministic instrumental loops, without remote catalogs or AI calls. */
export function instrumentalSamples(preset: string, rate = 44100): Float32Array {
  const calm = preset === 'calm';
  const beat = calm ? .6 : preset === 'celebration' ? .375 : .45;
  const notes = calm ? [60, 64, 67, 72, 67, 64, 62, 67] : [60, 64, 67, 72, 69, 67, 64, 62];
  const samples = new Float32Array(Math.round(beat * 16 * rate));
  for (let i = 0; i < samples.length; i++) {
    const time = i / rate, step = Math.floor(time / beat), local = time % beat;
    const frequency = 440 * 2 ** ((notes[step % notes.length] - 69) / 12);
    const envelope = Math.min(1, local / .015) * Math.exp(-local * (calm ? 3 : 7));
    const melody = Math.sin(2 * Math.PI * frequency * local) + .2 * Math.sin(4 * Math.PI * frequency * local);
    const bass = Math.sin(2 * Math.PI * frequency / 4 * local) * Math.exp(-local * 4);
    samples[i] = (.32 * envelope * melody + .12 * bass * Math.min(1, local / .02)) * Math.min(1, (beat - local) / .03);
  }
  return samples;
}
export type ReelAudioMix = { tracks: MediaStreamTrack[]; start: () => void; dispose: () => Promise<void> };
export async function createReelAudioMix(settings: ReelAudioSettings, signal: AbortSignal, video?: HTMLVideoElement, audible = false): Promise<ReelAudioMix> {
  const aborted = () => { if (signal.aborted) throw new DOMException('Cancelled', 'AbortError'); };
  aborted();
  if (settings.track === 'none' && !video) return { tracks: [], start: () => {}, dispose: async () => {} };
  const context = new AudioContext();
  let music: AudioBufferSourceNode | undefined;
  let started = false, disposed = false;
  const output = context.createMediaStreamDestination();
  const dispose = async () => {
    if (disposed) return;
    disposed = true; signal.removeEventListener('abort', cancel);
    if (started) { try { music?.stop(); } catch { /* Already stopped. */ } }
    video?.pause(); output.stream.getTracks().forEach(track => track.stop());
    await context.close();
  };
  const cancel = () => { void dispose(); };
  signal.addEventListener('abort', cancel, { once: true });
  try {
    await context.resume(); aborted();
    const levels = reelAudioLevels(settings);
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -3; limiter.knee.value = 0; limiter.ratio.value = 20;
    limiter.connect(output); if (audible) limiter.connect(context.destination);
    if (video) {
      const gain = context.createGain(); gain.gain.value = levels.original;
      context.createMediaElementSource(video).connect(gain).connect(limiter);
    }
    if (settings.track !== 'none') {
      let buffer: AudioBuffer;
      if (settings.track === 'custom') {
        if (!settings.file) throw new Error('Upload your music file before recording.');
        const invalid = validateReelAudio(settings.file); if (invalid) throw new Error(invalid);
        buffer = await context.decodeAudioData(await settings.file.arrayBuffer()); aborted();
      } else if (ONLINE_REEL_MUSIC.some(track => track.id === settings.track)) {
        buffer = await context.decodeAudioData(await loadOnlineReelMusic(settings.track, signal)); aborted();
      } else {
        if (!MUSIC_PRESETS.some(track => track.id === settings.track)) throw new Error('Choose an available music track.');
        const samples = instrumentalSamples(settings.track, context.sampleRate);
        buffer = context.createBuffer(1, samples.length, context.sampleRate);
        buffer.getChannelData(0).set(samples);
      }
      if (!buffer.duration) throw new Error('The selected audio is empty.');
      music = context.createBufferSource(); music.buffer = buffer; music.loop = true;
      const gain = context.createGain(); gain.gain.value = levels.music;
      music.connect(gain).connect(limiter);
    }
    return { tracks: output.stream.getAudioTracks(), start: () => { aborted(); if (!started) { started = true; music?.start(); } }, dispose };
  } catch (cause) { await dispose(); throw signal.aborted ? new DOMException('Cancelled', 'AbortError') : new Error('Could not load the selected music. Check your connection or choose another track or audio file.'); }
}
