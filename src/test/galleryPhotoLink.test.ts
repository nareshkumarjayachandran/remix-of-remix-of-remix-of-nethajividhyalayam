import {describe,it,expect} from 'vitest';
import {galleryPhotoLink} from '@/lib/galleryPhotoLink';
describe('external gallery photo rules',()=>{
 it.each(['jpg','jpeg','PNG','webp','avif'])('accepts a direct HTTPS %s image',ext=>expect(galleryPhotoLink(`https://images.example.com/photo.${ext}?signature=abc`).url).toBe(`https://images.example.com/photo.${ext}?signature=abc`));
 it.each(['https://drive.google.com/file/d/abcdefghijk12345/view?usp=sharing','https://drive.google.com/open?id=abcdefghijk12345'])('normalises a shared Drive image %s',url=>expect(galleryPhotoLink(url).url).toBe('https://lh3.googleusercontent.com/d/abcdefghijk12345'));
 it('accepts the saved normalised Drive URL',()=>expect(galleryPhotoLink('https://lh3.googleusercontent.com/d/abcdefghijk12345').url).toBe('https://lh3.googleusercontent.com/d/abcdefghijk12345'));
 it.each(['javascript:alert(1)','http://example.com/photo.jpg','https://user:secret@example.com/photo.jpg','https://example.com/page','https://example.com/file.svg','https://example.com/movie.mp4','https://drive.google.com/drive/folders/abcdefghijk12345','https://drive.google.com.evil.example/file/d/abcdefghijk12345/view'])('rejects unsafe or non-image %s',url=>expect(()=>galleryPhotoLink(url)).toThrow());
});
