import {describe,it,expect} from 'vitest';
import {galleryVideoLink} from '@/lib/galleryVideoLink';
describe('external gallery videos',()=>{
 it.each(['https://www.youtube.com/watch?v=abcdefghijk&t=3','https://youtu.be/abcdefghijk','https://youtube.com/shorts/abcdefghijk','https://www.youtube.com/embed/abcdefghijk'])('normalises %s without uploading files',url=>{expect(galleryVideoLink(url)).toEqual({type:'youtube',url:'https://www.youtube.com/embed/abcdefghijk',thumbnail:'https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg'});});
 it('keeps a signed direct MP4 query',()=>expect(galleryVideoLink('https://media.example.com/event.mp4?signature=abc').url).toBe('https://media.example.com/event.mp4?signature=abc'));
 it.each(['javascript:alert(1)','http://example.com/a.mp4','https://youtube.com/@school','https://youtube.com/playlist?list=a','https://youtube.com.evil.example/watch?v=abcdefghijk','https://drive.google.com/file/d/test/view','https://user:pass@example.com/a.mp4'])('rejects unsafe or non-video link %s',url=>expect(()=>galleryVideoLink(url)).toThrow());
});
