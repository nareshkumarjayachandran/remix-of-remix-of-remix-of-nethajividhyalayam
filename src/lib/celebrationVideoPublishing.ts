import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { validateReelDuration, validateReelFile } from './celebrationVideo';
export { validateVideoPublication } from '../../supabase/functions/_shared/celebrationVideo';

export type VideoDelivery = { id: string; post_id: string; platform: string; status: string; message: string };
export type YouTubeUpload = { id: string; post_id: string; status: string; message: string; video_id: string | null; privacy: string };

export async function invokeVideo<T>(functionName: string, body: object): Promise<T> {
  const { data, error } = await supabase.functions.invoke(functionName, { body });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const details = await error.context.json().catch(() => null);
      throw new Error(details?.error ?? 'Video request unavailable.');
    }
    throw error;
  }
  return data as T;
}

export async function uploadEventReel(file: File, duration: number, id: string): Promise<string> {
  const invalid = validateReelFile(file) ?? validateReelDuration(duration);
  if (invalid) throw new Error(invalid);
  const { data: auth, error: authError } = await supabase.auth.getUser();
  if (authError || !auth.user) throw new Error('Staff sign-in required.');
  const path = `${auth.user.id}/${id}/reel.mp4`;
  const { error } = await supabase.storage.from('celebration-videos').upload(path, file, { contentType: 'video/mp4', upsert: false });
  if (error && error.message !== 'The resource already exists') throw error;
  return path;
}