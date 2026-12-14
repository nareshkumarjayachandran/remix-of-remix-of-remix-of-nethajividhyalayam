import diya from '@/assets/studio-backgrounds/diya.webp.asset.json';
import diyaThumb from '@/assets/studio-backgrounds/diya-thumb.webp.asset.json';
import lights from '@/assets/studio-backgrounds/festival-lights.webp.asset.json';
import lightsThumb from '@/assets/studio-backgrounds/festival-lights-thumb.webp.asset.json';
import flag from '@/assets/studio-backgrounds/indian-flag.webp.asset.json';
import flagThumb from '@/assets/studio-backgrounds/indian-flag-thumb.webp.asset.json';
import chess from '@/assets/studio-backgrounds/chess.webp.asset.json';
import chessThumb from '@/assets/studio-backgrounds/chess-thumb.webp.asset.json';
import books from '@/assets/studio-backgrounds/books.webp.asset.json';
import booksThumb from '@/assets/studio-backgrounds/books-thumb.webp.asset.json';
import classroom from '@/assets/studio-backgrounds/classroom.webp.asset.json';
import classroomThumb from '@/assets/studio-backgrounds/classroom-thumb.webp.asset.json';
import sports from '@/assets/studio-backgrounds/sports.webp.asset.json';
import sportsThumb from '@/assets/studio-backgrounds/sports-thumb.webp.asset.json';
import garden from '@/assets/studio-backgrounds/garden.webp.asset.json';
import gardenThumb from '@/assets/studio-backgrounds/garden-thumb.webp.asset.json';

export const STUDIO_PHOTO_CATEGORIES = ['All', 'Festivals', 'Patriotic', 'Learning', 'Nature', 'Sports'] as const;
export type StudioPhotoCategory = typeof STUDIO_PHOTO_CATEGORIES[number];
export interface StudioLibraryPhoto {
  id: string; name: string; category: StudioPhotoCategory; url: string; thumbnail: string;
  photographer: string; source: string; license: string; licenseUrl: string;
}
const pexelsLicense = { license: 'Pexels License · Free use', licenseUrl: 'https://www.pexels.com/license/' };
/** Curated stock for branded compositions only, not a stock-download service or actual campus imagery. */
export const STUDIO_LIBRARY_PHOTOS: StudioLibraryPhoto[] = [
  { id: 'diya', name: 'Golden Diyas', category: 'Festivals', url: diya.url, thumbnail: diyaThumb.url, photographer: 'Bhargava Marripati', source: 'https://www.pexels.com/photo/diya-oil-lamp-4094847/', ...pexelsLicense },
  { id: 'festival-lights', name: 'Festive Lamp & Bokeh', category: 'Festivals', url: lights.url, thumbnail: lightsThumb.url, photographer: 'Maddy Freddie', source: 'https://www.pexels.com/photo/diya-lamp-burning-on-table-at-night-6007272/', ...pexelsLicense },
  { id: 'indian-flag', name: 'Indian Tricolour', category: 'Patriotic', url: flag.url, thumbnail: flagThumb.url, photographer: 'Rahul Shah', source: 'https://www.pexels.com/photo/flag-of-india-5123478/', ...pexelsLicense },
  { id: 'chess', name: 'Chess & Strategy', category: 'Learning', url: chess.url, thumbnail: chessThumb.url, photographer: 'Doğan Alpaslan Demir', source: 'https://www.pexels.com/photo/strategic-chess-pieces-on-wooden-board-29170759/', ...pexelsLicense },
  { id: 'books', name: 'Library Books', category: 'Learning', url: books.url, thumbnail: booksThumb.url, photographer: 'Nothing Ahead', source: 'https://www.pexels.com/photo/stack-of-books-5009158/', ...pexelsLicense },
  { id: 'classroom', name: 'Heritage Reading Room', category: 'Learning', url: classroom.url, thumbnail: classroomThumb.url, photographer: 'Sami TÜRK', source: 'https://www.pexels.com/photo/vintage-classroom-with-wooden-desks-and-bookshelves-34084877/', ...pexelsLicense },
  { id: 'garden', name: 'Green Garden', category: 'Nature', url: garden.url, thumbnail: gardenThumb.url, photographer: 'Daderot', source: 'https://commons.wikimedia.org/wiki/File:Urban_Greening_Botanical_Garden_-_Kiba_Park_-_Koto,_Tokyo,_Japan_-_DSC05312.jpg', license: 'CC0 1.0 · Public domain', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  { id: 'sports', name: 'Basketball & Sunshine', category: 'Sports', url: sports.url, thumbnail: sportsThumb.url, photographer: 'RDNE Stock project', source: 'https://www.pexels.com/photo/ball-on-a-basketball-court-8336954/', ...pexelsLicense },
];

/** Match the occasion title only: captions contain school/contact keywords unrelated to the scene. */
export function matchStudioLibraryPhoto(title: string): StudioLibraryPhoto {
  const text = title.toLowerCase();
  let id = 'classroom';
  if (/environment|earth|soil|tree|forest|garden|nature|water|wildlife|biodiversity|ocean/.test(text)) id = 'garden';
  else if (/sport|health|yoga|athletic|fitness|basketball|football|olympic/.test(text)) id = 'sports';
  else if (/book|literacy|literature|library|reading|language|poetry|poet|bharathi/.test(text)) id = 'books';
  else if (/math|chess|logic|strategy|science/.test(text)) id = 'chess';
  else if (/republic|independence|national unity|netaji|nethaji|gandhi|patriot|constitution/.test(text)) id = 'indian-flag';
  else if (/diwali|deepavali|karthigai|diya/.test(text)) id = 'diya';
  else if (/pongal|navratri|navarathri|festival|celebration|christmas/.test(text)) id = 'festival-lights';
  return STUDIO_LIBRARY_PHOTOS.find(photo => photo.id === id)!;
}

/** Verify the full-size photo with anonymous CORS before changing the draft, so PNG export stays safe. */
export function loadStudioLibraryPhoto(id: string, signal: AbortSignal): Promise<string> {
  const photo = STUDIO_LIBRARY_PHOTOS.find(item => item.id === id);
  if (!photo) return Promise.reject(new Error('Choose a photo from the library.'));
  return new Promise((resolve, reject) => {
    const image = new Image();
    let timer: ReturnType<typeof setTimeout>;
    const cleanup = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); image.onload = null; image.onerror = null; };
    const fail = (message: string) => { cleanup(); image.src = ''; reject(new Error(message)); };
    const abort = () => fail('Photo selection cancelled.');
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    timer = setTimeout(() => fail('Photo could not load. Check your connection and tap it again.'), 20_000);
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) { fail('This photo could not be read. Please choose another.'); return; }
      cleanup(); resolve(photo.url);
    };
    image.onerror = () => fail('Photo could not load. Check your connection and tap it again.');
    image.src = photo.url;
  });
}
