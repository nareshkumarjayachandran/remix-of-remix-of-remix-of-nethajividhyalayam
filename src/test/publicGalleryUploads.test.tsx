import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Gallery from '@/pages/Gallery';
import VideoGallery from '@/pages/VideoGallery';
import { galleryImages } from '@/data/galleryData';
import { existsSync, statSync } from 'node:fs';

const mocks = vi.hoisted(() => ({fetch: vi.fn()}));
vi.mock('@/lib/schoolGallery', () => ({fetchSchoolGallery: mocks.fetch}));
const photo = {id: 'uploaded-photo', title: 'Uploaded School Photo', category: 'Academics', description: 'Science learning', url: '/uploaded.jpg', thumbnail: '/thumb.webp'};
const video = {id: 'uploaded-video', title: 'Uploaded School Video', category: 'Events', url: '/uploaded.mp4', thumbnail: '/video-thumbnail.webp'};
function open(node: React.ReactNode) {
  render(<QueryClientProvider client={new QueryClient({defaultOptions: {queries: {retry: false}}})}><MemoryRouter>{node}</MemoryRouter></QueryClientProvider>);
}
beforeEach(() => {vi.clearAllMocks(); mocks.fetch.mockImplementation(async kind => kind === 'photos' ? [photo] : [video]);});
describe('public gallery upload integration', () => {
  it('keeps small local card previews available alongside their larger zoom photos', () => {
    for (const image of galleryImages) {
      expect(existsSync(`public${image.thumbnail}`)).toBe(true);
      expect(statSync(`public${image.thumbnail}`).size).toBeLessThan(statSync(`public${image.src}`).size);
    }
  });
  it('shows uploaded photos first alongside existing photos, filters and opens originals', async () => {
    open(<Gallery/>);
    expect(await screen.findByRole('heading', {name: photo.title})).toBeVisible();
    expect(screen.getByText('School Annual Picnic', {selector: 'p'})).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Academics'}));
    expect(screen.getByRole('heading', {name: photo.title})).toBeVisible();
    expect(screen.queryByText('School Annual Picnic', {selector: 'p'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('heading', {name: photo.title}));
    expect(screen.getByRole('button', {name: 'Close lightbox'})).toBeVisible();
    expect(screen.getAllByAltText(photo.title).filter(img => img.getAttribute('loading') === 'lazy').every(img => img.getAttribute('src') === photo.thumbnail)).toBe(true);
    expect(screen.getAllByAltText(photo.title).filter(img => img.getAttribute('loading') !== 'lazy').every(img => img.getAttribute('src') === photo.url)).toBe(true);
  });
  it('includes uploaded MP4 videos and retains existing videos with working playback', async () => {
    open(<VideoGallery/>);
    const card = await screen.findByRole('button', {name: `${video.title} ${video.title} Events`});
    expect(card).toBeVisible();
    expect(within(card).getByRole('img')).toHaveAttribute('src', video.thumbnail);
    expect(screen.getByRole('button', {name: 'Binding Activity Binding Activity Activities'})).toBeVisible();
    fireEvent.click(screen.getByRole('button', {name: 'Events'}));
    expect(screen.queryByRole('button', {name: 'Binding Activity Binding Activity Activities'})).not.toBeInTheDocument();
    fireEvent.click(card);
    const heading = screen.getByRole('heading', {name: video.title, level: 2});
    expect(heading).toBeVisible();
    expect(screen.getByRole('dialog').querySelector('video')).toHaveAttribute('src', video.url);
    expect(screen.getByRole('dialog').querySelector('video')).toHaveAttribute('poster', video.thumbnail);
    expect(screen.getByRole('button', {name: 'Close player'})).toBeVisible();
    expect(screen.queryByRole('button', {name: 'Play All Continuously'})).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', {name: 'Close player'}));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Play All Continuously'})).toBeVisible();
  });
  it('plays linked YouTube videos using an embed without duplicate query delimiters', async()=>{
    mocks.fetch.mockResolvedValue([{...video,url:'https://www.youtube.com/embed/abcdefghijk'}]);
    open(<VideoGallery/>);
    fireEvent.click(await screen.findByRole('button',{name:`${video.title} ${video.title} Events`}));
    const iframe=screen.getByRole('dialog').querySelector('iframe')!;
    expect(iframe.src).toContain('/embed/abcdefghijk?autoplay=1&rel=0&enablejsapi=1&origin=');
    expect(screen.queryByRole('button',{name:'Play All Continuously'})).not.toBeInTheDocument();
  });
  it.each([['photos', Gallery, 'Retry photos'], ['videos', VideoGallery, 'Retry videos']] as const)('keeps built-in %s available on upload-fetch failure', async (kind, Page, retry) => {
    mocks.fetch.mockRejectedValue(new Error('Unavailable'));
    open(<Page/>);
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(within(screen.getByRole('alert')).getByRole('button', {name: retry})).toBeEnabled();
    expect(kind === 'photos' ? screen.getByRole('heading', {name: 'School Annual Picnic'}) : screen.getByRole('button', {name: 'Binding Activity Binding Activity Activities'})).toBeVisible();
  });
});