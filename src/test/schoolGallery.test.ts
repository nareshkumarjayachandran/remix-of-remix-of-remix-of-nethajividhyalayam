import { describe, expect, it, vi, beforeEach } from 'vitest';
const mocks=vi.hoisted(()=>({storage:vi.fn(),from:vi.fn(),thumbnail:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{storage:{from:mocks.storage},from:mocks.from}}));
vi.mock('@/lib/parentsGallery',()=>({makePhotoThumbnail:mocks.thumbnail,photoFileError:(f:File)=>f.type==='image/jpeg'&&f.size<=50*1024*1024&&f.size>0?null:'Select a valid photo.'}));
import { galleryCategory, galleryFileError, schoolGalleryCategories, uploadSchoolMedia } from '@/lib/schoolGallery';
beforeEach(()=>{vi.clearAllMocks();mocks.thumbnail.mockResolvedValue(new Blob(['thumbnail'],{type:'image/webp'}));});
describe('shared gallery rules',()=>{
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
