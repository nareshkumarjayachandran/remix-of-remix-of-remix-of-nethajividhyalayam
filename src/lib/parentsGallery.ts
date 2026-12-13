import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
export { validAlbumLink, photoFileError } from '../../supabase/functions/_shared/parentsGalleryRules';
export type ParentAlbum = { id: string; title: string; event_date: string; description?: string; external_url?: string; external_label?: string; is_published?: boolean };
export type ParentPhoto = { id: string; file_name: string; file_size: number; thumbnail_url: string };
export async function galleryRequest<T>(body: Record<string,unknown>): Promise<T> {
  const { data,error } = await supabase.functions.invoke('parents-gallery',{ body });
  if (error) {
    let message = error.message;
    if (error instanceof FunctionsHttpError) { try { message = (await error.context.json()).error || message; } catch { /* retain request error */ } }
    throw new Error(message);
  }
  return data as T;
}
export async function makePhotoThumbnail(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1,480/Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas'); canvas.width = Math.max(1,Math.round(bitmap.width*ratio)); canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('This device cannot prepare photo thumbnails.');
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    return await new Promise<Blob>((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Unable to prepare thumbnail.')), 'image/webp',0.8));
  } finally { bitmap.close(); }
}
export async function uploadParentPhoto(albumId: string,file: File,signal: AbortSignal) {
  const checkCancelled = () => { if (signal.aborted) throw new DOMException('Upload stopped.', 'AbortError'); };
  checkCancelled();
  const id = crypto.randomUUID(); const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const original = `${albumId}/${id}/original.${ext}`; const thumbnail = `${albumId}/${id}/thumbnail.webp`;
  const thumb = await makePhotoThumbnail(file);
  checkCancelled();
  const uploaded:string[] = [];
  try {
    for (const [path,blob] of [[original,file],[thumbnail,thumb]] as const) {
      checkCancelled();
      const { error } = await supabase.storage.from('parents-photos').upload(path,blob,{ contentType:blob.type });
      if (error) throw error; uploaded.push(path);
    }
    checkCancelled();
    await galleryRequest({ action:'add-photo',albumId,photoId:id,original_path:original,thumbnail_path:thumbnail,file_name:file.name.slice(0,255),file_size:file.size });
  } catch(error) {
    if (uploaded.length) await supabase.storage.from('parents-photos').remove(uploaded);
    throw error;
  }
}
export function photoBytes(size:number) { return size >= 1024*1024 ? `${(size/(1024*1024)).toFixed(1)} MB` : `${Math.ceil(size/1024)} KB`; }
