import { supabase } from '@/integrations/supabase/client';
import { makePhotoThumbnail, photoFileError } from '@/lib/parentsGallery';
import { makeVideoThumbnail } from '@/lib/videoThumbnail';
export const schoolGalleryCategories = ['All', 'Campus', 'Events', 'Sports', 'Academics'] as const;
export type GalleryCategory = typeof schoolGalleryCategories[number];
export type GalleryKind = 'photos' | 'videos';
export type GalleryItem = { id: string; title: string; description: string; category: string; url: string; thumbnail: string; storage_path: string; thumbnail_path: string };
export function galleryCategory(value: string): Exclude<GalleryCategory, 'All'> {
  return value === 'Campus' || value === 'Sports' || value === 'Academics' ? value : 'Events';
}
export function galleryFileError(kind: GalleryKind, file: Pick<File,'type'|'size'>) {
  if (kind === 'photos') return photoFileError(file);
  if (file.type !== 'video/mp4') return 'Select an MP4 video.';
  if (!file.size) return 'This video is empty.';
  return file.size > 150 * 1024 * 1024 ? 'Select a video smaller than 150 MB.' : null;
}
export async function fetchSchoolGallery(kind: GalleryKind): Promise<GalleryItem[]> {
  const { data, error } = await supabase.functions.invoke('school-gallery', { body: { kind } });
  if (error) throw new Error('The school gallery could not be loaded. Please retry.');
  return data.items;
}
export async function uploadSchoolMedia(kind: GalleryKind, file: File, details: {title:string;description:string;category:string}, signal: AbortSignal) {
  const invalid = galleryFileError(kind,file);
  if (invalid) throw new Error(invalid);
  if (!details.title.trim()) throw new Error('Enter a title for your gallery upload.');
  if (!schoolGalleryCategories.slice(1).includes(details.category as never)) throw new Error('Choose Campus, Events, Sports or Academics.');
  const check = () => { if(signal.aborted) throw new DOMException('Upload stopped.','AbortError'); };
  check();
  const id = crypto.randomUUID();
  const extension = kind === 'videos' ? 'mp4' : file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const storage_path = `${kind}/${id}/original.${extension}`;
  const thumbnail_path = `${kind}/${id}/thumbnail.webp`;
  const uploaded: string[] = [];
  const bucket = supabase.storage.from('school-gallery');
  try {
    const thumbnail = kind === 'photos' ? await makePhotoThumbnail(file) : await makeVideoThumbnail(file, signal);
    for (const [path, blob] of [[storage_path,file],...(thumbnail ? [[thumbnail_path,thumbnail] as const] : [])] as readonly (readonly [string,Blob])[]) {
      check(); const {error} = await bucket.upload(path,blob,{contentType:blob.type});
      if(error) throw error; uploaded.push(path);
    }
    check();
    const record = {id, title:details.title.trim().slice(0,160),description:details.description.slice(0,2000),category:details.category,storage_path,thumbnail_path};
    const {error} = await supabase.from(kind === 'photos' ? 'school_gallery_photos' : 'school_gallery_videos').insert(record);
    if(error) throw error;
  } catch(error) { if(uploaded.length) await bucket.remove(uploaded); throw error; }
}
export async function removeSchoolMedia(kind: GalleryKind,item: GalleryItem) {
  const {data,error} = await supabase.from(kind === 'photos' ? 'school_gallery_photos' : 'school_gallery_videos').delete().eq('id',item.id).select('id');
  if(error) throw error;
  if(!data?.length) throw new Error('This item could not be removed. Check your staff access and retry.');
  const paths = [item.storage_path,item.thumbnail_path].filter(Boolean);
  if(paths.length) { const {error} = await supabase.storage.from('school-gallery').remove(paths); if(error) throw new Error('Gallery item removed, but its stored file needs cleanup.'); }
}

export type GalleryStorageUsage = { totalBytes: number; galleryBytes: number; photoFiles: number; videoFiles: number; quotaBytes: number | null };
export async function fetchGalleryStorageUsage(): Promise<GalleryStorageUsage> {
  const { data, error } = await supabase.functions.invoke('school-gallery', { body: { action: 'storage-usage' } });
  if (error || data?.error) throw new Error('Storage usage could not be loaded. Please retry.');
  return data;
}
export async function addSchoolVideoLink(details: {title:string;description:string;category:string;url:string}) {
  const { data, error } = await supabase.functions.invoke('school-gallery', { body: { action: 'add-link', ...details } });
  if (error || data?.error) throw new Error(data?.error || 'Video link could not be saved. Check the link and staff access.');
  return data;
}

export async function addSchoolPhotoLink(details: {title:string;description:string;category:string;url:string}) {
  const { data, error } = await supabase.functions.invoke('school-gallery', { body: { action: 'add-photo-link', ...details } });
  if (error || data?.error) throw new Error(data?.error || 'Photo link could not be saved. Check the link and staff access.');
  return data;
}
