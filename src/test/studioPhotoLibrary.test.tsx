import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StudioPhotoLibrary from '@/components/celebration/StudioPhotoLibrary';
import { loadStudioLibraryPhoto, matchStudioLibraryPhoto, STUDIO_LIBRARY_PHOTOS } from '@/lib/studioPhotoLibrary';

class TestImage {
  static latest: TestImage;
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  crossOrigin = ''; src = ''; naturalWidth = 1600; naturalHeight = 900;
  constructor() { TestImage.latest = this; }
}
beforeEach(() => vi.stubGlobal('Image', TestImage));
afterEach(() => vi.unstubAllGlobals());

describe('Free realistic library selection', () => {
  it.each([
    ['Deepavali', 'diya'],
    ['Republic Day', 'indian-flag'],
    ['World Book Day', 'books'],
    ['National Mathematics Day', 'chess'],
    ['National Sports Day', 'sports'],
    ['World Environment Day', 'garden'],
    ['School Assembly', 'classroom'],
    ['Pongal', 'festival-lights'],
    ['Eid al-Fitr', 'classroom'],
  ])('matches %s to an appropriate licensed photo', (title, id) => {
    expect(matchStudioLibraryPhoto(title).id).toBe(id);
  });
  it('uses specific subject matching before generic National Day wording', () => {
    expect(matchStudioLibraryPhoto('National Science Day').id).toBe('chess');
    expect(matchStudioLibraryPhoto('International Day of Forests').id).toBe('garden');
  });
  it('only applies a full-size successfully loaded photograph', async () => {
    const onApply = vi.fn();
    render(<StudioPhotoLibrary active={false} disabled={false} onApply={onApply} />);
    fireEvent.click(screen.getByRole('button', { name: /Realistic Online Photos/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply Golden Diyas' }));
    expect(onApply).not.toHaveBeenCalled();
    expect(TestImage.latest.crossOrigin).toBe('anonymous');
    TestImage.latest.onload!();
    await waitFor(() => expect(onApply).toHaveBeenCalledWith(STUDIO_LIBRARY_PHOTOS[0].url));
  });
  it('keeps the previous draft on failure and permits an explicit retry', async () => {
    const onApply = vi.fn();
    render(<StudioPhotoLibrary active disabled={false} backgroundImageUrl="old-photo" onApply={onApply} />);
    fireEvent.click(screen.getByRole('button', { name: /Realistic Online Photos/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply Golden Diyas' }));
    TestImage.latest.onerror!();
    await screen.findByRole('alert');
    expect(onApply).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Apply Golden Diyas' }));
    TestImage.latest.onload!();
    await waitFor(() => expect(onApply).toHaveBeenCalledTimes(1));
  });
  it('does not reapply an already active photo', () => {
    const onApply = vi.fn();
    render(<StudioPhotoLibrary active disabled={false} backgroundImageUrl={STUDIO_LIBRARY_PHOTOS[0].url} onApply={onApply} />);
    fireEvent.click(screen.getByRole('button', { name: /Realistic Online Photos/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply Golden Diyas' }));
    expect(onApply).not.toHaveBeenCalled();
  });
  it('rejects an unknown image rather than fetching an arbitrary URL', async () => {
    await expect(loadStudioLibraryPhoto('https://untrusted.example/photo', new AbortController().signal)).rejects.toThrow('Choose a photo from the library.');
  });
  it('cancels a pending load without applying a partial photo', async () => {
    const controller = new AbortController();
    const pending = loadStudioLibraryPhoto('diya', controller.signal);
    controller.abort();
    await expect(pending).rejects.toThrow('Photo selection cancelled.');
    expect(TestImage.latest.onload).toBeNull();
  });
});
