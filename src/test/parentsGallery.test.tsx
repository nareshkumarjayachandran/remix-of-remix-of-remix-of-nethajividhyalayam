import { describe,it,expect,vi,beforeEach } from 'vitest';
import { render,screen,fireEvent } from '@testing-library/react';
import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { validAlbumLink,photoFileError,validPhotoPaths } from '../../supabase/functions/_shared/parentsGalleryRules';
import ParentsGallery from '@/pages/ParentsGallery';
import ActionGuidance from '@/components/common/ActionGuidance';
const mocks=vi.hoisted(()=>({invoke:vi.fn(),staff:vi.fn()}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{functions:{invoke:vi.fn()},storage:{from:vi.fn()}}}));
vi.mock('@/lib/parentsGallery',async importOriginal=>({...await importOriginal<typeof import('@/lib/parentsGallery')>(),galleryRequest:mocks.invoke}));
vi.mock('@/hooks/useStaffPublishingAccess',()=>({useStaffPublishingAccess:()=>({checking:false,user:null,isStaff:false,error:false})}));
const album={id:'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',title:'Annual Day Test',event_date:'2026-12-13'};
function open(url='/parents-gallery'){return render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={[url]}><ActionGuidance/><ParentsGallery/></MemoryRouter></QueryClientProvider>);}
beforeEach(()=>{vi.clearAllMocks();mocks.invoke.mockImplementation(async(body)=>body.action==='catalog'?{albums:[album]}:body.action==='unlock'?{token:'session-token',album:{...album,external_url:'https://drive.google.com/drive/folders/test'}}:{photos:[],total:0});});
describe('parent gallery rules',()=>{
 it('accepts the supported secure external album providers',()=>{for(const url of ['https://drive.google.com/drive/folders/abc','https://1drv.ms/f/abc','https://www.dropbox.com/s/abc'])expect(validAlbumLink(url)).toBe(true);expect(validAlbumLink('')).toBe(true);});
 it('rejects deceptive domains, scripts, plain HTTP and embedded credentials',()=>{for(const url of ['javascript:alert(1)','http://drive.google.com/abc','https://drive.google.com.evil.test/abc','https://user:password@drive.google.com/abc','https://example.org'])expect(validAlbumLink(url)).toBe(false);});
 it('permits separate originals up to 50 MB and rejects larger photos',()=>{expect(photoFileError({type:'image/jpeg',size:50*1024*1024})).toBeNull();expect(photoFileError({type:'image/jpeg',size:50*1024*1024+1})).toContain('50 MB');});
 it('rejects ZIPs, HEIC and empty photos',()=>{expect(photoFileError({type:'application/zip',size:1000})).toContain('JPG');expect(photoFileError({type:'image/heic',size:1000})).toContain('HEIC');expect(photoFileError({type:'image/png',size:0})).toContain('empty');});
 it('requires original and thumbnail paths in the same album and photo',()=>{expect(validPhotoPaths('album','photo','album/photo/original.jpg','album/photo/thumbnail.webp')).toBe(true);expect(validPhotoPaths('album','photo','another/photo/original.jpg','album/photo/thumbnail.webp')).toBe(false);expect(validPhotoPaths('album','photo','album/photo/original.jpg','album/other/thumbnail.webp')).toBe(false);});
});
describe('parent gallery access',()=>{
 it('shows no photos or full-album links before unlocking',async()=>{open(`/parents-gallery?album=${album.id}`);expect(await screen.findByRole('button',{name:'Unlock Album'})).toBeVisible();expect(screen.queryByRole('link',{name:'Open Full Album'})).not.toBeInTheDocument();expect(mocks.invoke).not.toHaveBeenCalledWith(expect.objectContaining({action:'photos'}));});
 it('guides and focuses an empty event passcode instead of submitting',async()=>{open(`/parents-gallery?album=${album.id}`);fireEvent.click(await screen.findByRole('button',{name:'Unlock Album'}));expect(screen.getByLabelText('Event Passcode')).toHaveFocus();expect(mocks.invoke).not.toHaveBeenCalledWith(expect.objectContaining({action:'unlock'}));});
 it('exposes full-album links only after server unlock and locks again on demand',async()=>{open(`/parents-gallery?album=${album.id}`);fireEvent.change(await screen.findByLabelText('Event Passcode'),{target:{value:'test-code'}});fireEvent.click(screen.getByRole('button',{name:'Unlock Album'}));expect(await screen.findByRole('link',{name:'Open Full Album'})).toHaveAttribute('href','https://drive.google.com/drive/folders/test');expect(mocks.invoke).toHaveBeenCalledWith(expect.objectContaining({action:'photos',albumId:album.id,token:'session-token'}));fireEvent.click(screen.getByRole('button',{name:'Lock Album'}));expect(await screen.findByRole('button',{name:'Unlock Album'})).toBeVisible();expect(screen.queryByRole('link',{name:'Open Full Album'})).not.toBeInTheDocument();});
 it('hides staff manager tabs in parent-only mode, even with a staff view link',async()=>{open('/parents-gallery?mode=parent&view=staff');expect(await screen.findByText('1. Choose your event')).toBeVisible();expect(screen.queryByRole('button',{name:'Staff Album Manager'})).not.toBeInTheDocument();expect(screen.queryByRole('heading',{name:'School staff sign-in'})).not.toBeInTheDocument();});
 it('hides manager tabs from signed-out visitors',async()=>{open('/parents-gallery');expect(await screen.findByRole('button',{name:'Staff Sign In'})).toBeVisible();for(const name of ['Staff Album Manager','Photo Gallery Manager','Video Gallery Manager'])expect(screen.queryByRole('button',{name})).not.toBeInTheDocument();});
 it('shows staff sign-in instead of controls to signed-out visitors',async()=>{open('/parents-gallery?view=staff');expect(await screen.findByRole('heading',{name:'School staff sign-in'})).toBeVisible();expect(screen.queryByRole('button',{name:'Save Event Album'})).not.toBeInTheDocument();});
});

describe('original photo upload safeguards',()=>{
 it('keeps originals unchanged and cleans uploaded files if registration fails',async()=>{
  const upload=vi.spyOn((await import('@/integrations/supabase/client')).supabase.storage,'from');
  const saveFile=vi.fn().mockResolvedValue({error:null});const remove=vi.fn().mockResolvedValue({error:null});
  upload.mockReturnValue({upload:saveFile,remove} as never);
  const invoke=vi.spyOn((await import('@/integrations/supabase/client')).supabase.functions,'invoke').mockResolvedValue({data:null,error:new Error('registration failed')} as never);
  vi.stubGlobal('createImageBitmap',vi.fn().mockResolvedValue({width:1600,height:1000,close:vi.fn()}));
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({drawImage:vi.fn()} as never);
  vi.spyOn(HTMLCanvasElement.prototype,'toBlob').mockImplementation(callback=>callback(new Blob(['thumbnail'],{type:'image/webp'})));
  const file=new File(['original'], 'photo.jpg',{type:'image/jpeg'});
  const {uploadParentPhoto}=await import('@/lib/parentsGallery');
  await expect(uploadParentPhoto(album.id,file,new AbortController().signal)).rejects.toThrow('registration failed');
  expect(saveFile.mock.calls[0][1]).toBe(file);expect(saveFile).toHaveBeenCalledTimes(2);expect(remove.mock.calls[0][0]).toHaveLength(2);
  invoke.mockRestore();upload.mockRestore();vi.unstubAllGlobals();vi.restoreAllMocks();
 });
 it('does not upload files after cancellation',async()=>{
  const controller=new AbortController();controller.abort();
  vi.stubGlobal('createImageBitmap',vi.fn().mockResolvedValue({width:1600,height:1000,close:vi.fn()}));
  vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue({drawImage:vi.fn()} as never);
  vi.spyOn(HTMLCanvasElement.prototype,'toBlob').mockImplementation(callback=>callback(new Blob(['thumbnail'],{type:'image/webp'})));
  const upload=vi.spyOn((await import('@/integrations/supabase/client')).supabase.storage,'from');
  const {uploadParentPhoto}=await import('@/lib/parentsGallery');
  await expect(uploadParentPhoto(album.id,new File(['original'],'photo.jpg',{type:'image/jpeg'}),controller.signal)).rejects.toThrow();
  expect(upload).not.toHaveBeenCalled();vi.unstubAllGlobals();vi.restoreAllMocks();
 });
});
