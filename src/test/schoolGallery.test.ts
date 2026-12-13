import { describe, expect, it, vi, beforeEach } from 'vitest';
const mocks=vi.hoisted(()=>({storage:vi.fn(),from:vi.fn(),thumbnail:vi.fn(),videoThumbnail:vi.fn(),invoke:vi.fn()}));
vi.mock('@/lib/videoThumbnail',()=>({makeVideoThumbnail:mocks.videoThumbnail}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:mocks.invoke},storage:{from:mocks.storage},from:mocks.from}}));
vi.mock('@/lib/parentsGallery',()=>({makePhotoThumbnail:mocks.thumbnail,photoFileError:(f:File)=>f.type==='image/jpeg'&&f.size<=50*1024*1024&&f.size>0?null:'Select a valid photo.'}));
import { galleryCategory, galleryFileError, schoolGalleryCategories, uploadSchoolMedia, addSchoolPhotoLink, addSchoolVideoLink, fetchGalleryStorageUsage } from '@/lib/schoolGallery';
beforeEach(()=>{vi.clearAllMocks();mocks.thumbnail.mockResolvedValue(new Blob(['thumbnail'],{type:'image/webp'}));mocks.videoThumbnail.mockResolvedValue(new Blob(['video thumbnail'],{type:'image/webp'}));});
describe('shared gallery rules',()=>{
 it('saves linked videos without uploading media files',async()=>{
  mocks.invoke.mockResolvedValue({data:{saved:true,id:'new-link'},error:null});
  const details={title:'School event',description:'',category:'Events',url:'https://youtu.be/abcdefghijk'};
  await addSchoolVideoLink(details);
  expect(mocks.invoke).toHaveBeenCalledWith('school-gallery',{body:{action:'add-link',...details}});
  expect(mocks.storage).not.toHaveBeenCalled();
 });
 it('saves linked photos without uploading media files',async()=>{
  mocks.invoke.mockResolvedValue({data:{saved:true,id:'new-photo-link'},error:null});
  const details={title:'Campus photo',description:'',category:'Campus',url:'https://example.com/photo.jpg'};
  await addSchoolPhotoLink(details);
  expect(mocks.invoke).toHaveBeenCalledWith('school-gallery',{body:{action:'add-photo-link',...details}});
  expect(mocks.storage).not.toHaveBeenCalled();
 });
 it('reports actual storage bytes and preserves unknown allowance',async()=>{
  const usage={totalBytes:200,galleryBytes:100,photoFiles:1,videoFiles:0,quotaBytes:null};
  mocks.invoke.mockResolvedValue({data:usage,error:null});
  expect(await fetchGalleryStorageUsage()).toEqual(usage);
  expect(mocks.invoke).toHaveBeenCalledWith('school-gallery',{body:{action:'storage-usage'}});
 });

 it('uploads a generated video thumbnail alongside the unchanged MP4 and saves its path',async()=>{
  const upload=vi.fn().mockResolvedValue({error:null});const insert=vi.fn().mockResolvedValue({error:null});
  mocks.storage.mockReturnValue({upload});mocks.from.mockReturnValue({insert});
  const file=new File(['original video'],'test.mp4',{type:'video/mp4'});const signal=new AbortController().signal;
  await uploadSchoolMedia('videos',file,{title:'Test',description:'',category:'Events'},signal);
  expect(mocks.videoThumbnail).toHaveBeenCalledWith(file,signal);
  expect(upload.mock.calls[0][1]).toBe(file);
  expect(upload.mock.calls[1][0]).toMatch(/^videos\/[^/]+\/thumbnail.webp$/);
  expect(insert).toHaveBeenCalledWith(expect.objectContaining({thumbnail_path:upload.mock.calls[1][0]}));
 });
 it('does not store a video when thumbnail generation fails',async()=>{
  const upload=vi.fn();mocks.storage.mockReturnValue({upload});mocks.videoThumbnail.mockRejectedValueOnce(new Error('Unreadable MP4'));
  await expect(uploadSchoolMedia('videos',new File(['video'],'test.mp4',{type:'video/mp4'}),{title:'Test',description:'',category:'Events'},new AbortController().signal)).rejects.toThrow('Unreadable MP4');
  expect(upload).not.toHaveBeenCalled();expect(mocks.from).not.toHaveBeenCalled();
 });
 it('offers only the matching requested filters',()=>expect(schoolGalleryCategories).toEqual(['All','Campus','Events','Sports','Academics']));
 it('retains existing Memories under Events',()=>expect(galleryCategory('Memories')).toBe('Events'));
 it('retains special occasions under Events',()=>expect(galleryCategory('Special Occasions')).toBe('Events'));
 it.each(['Campus','Sports','Academics'])('retains %s as its own category',category=>expect(galleryCategory(category)).toBe(category));
 it('accepts MP4 up to 150 MB',()=>expect(galleryFileError('videos',{type:'video/mp4',size:150*1024*1024})).toBeNull());
 it('rejects an oversized MP4',()=>expect(galleryFileError('videos',{type:'video/mp4',size:150*1024*1024+1})).toContain('150 MB'));
 it('rejects WebM instead of mislabelling it',()=>expect(galleryFileError('videos',{type:'video/webm',size:100})).toContain('MP4'));
 it('rejects empty video',()=>expect(galleryFileError('videos',{type:'video/mp4',size:0})).toContain('empty'));
 it('requires title before upload',async()=>{await expect(uploadSchoolMedia('videos',new File(['video'],'test.mp4',{type:'video/mp4'}),{title:'',description:'',category:'Events'},new AbortController().signal)).rejects.toThrow('title');expect(mocks.storage).not.toHaveBeenCalled();});
 it('never uses All as an upload category',async()=>{await expect(uploadSchoolMedia('videos',new File(['video'],'test.mp4',{type:'video/mp4'}),{title:'Test',description:'',category:'All'},new AbortController().signal)).rejects.toThrow('Choose');expect(mocks.storage).not.toHaveBeenCalled();});
 it('does not upload after cancellation',async()=>{const controller=new AbortController();controller.abort();await expect(uploadSchoolMedia('videos',new File(['video'],'test.mp4',{type:'video/mp4'}),{title:'Test',description:'',category:'Events'},controller.signal)).rejects.toThrow();expect(mocks.storage).not.toHaveBeenCalled();});
 it('cleans both stored files when registration fails, retaining original bytes',async()=>{
  const upload=vi.fn().mockResolvedValue({error:null}),remove=vi.fn().mockResolvedValue({error:null});mocks.storage.mockReturnValue({upload,remove});mocks.from.mockReturnValue({insert:vi.fn().mockResolvedValue({error:new Error('Denied')})});
  const file=new File(['original'],'test.jpg',{type:'image/jpeg'});
  await expect(uploadSchoolMedia('photos',file,{title:'Test',description:'',category:'Events'},new AbortController().signal)).rejects.toThrow('Denied');expect(upload.mock.calls[0][1]).toBe(file);expect(remove.mock.calls[0][0]).toHaveLength(2);
 });
});
