import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PosterArtworkPanel from '@/components/celebration/PosterArtworkPanel';
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({supabase: {functions: {invoke}}}));
describe('Artwork mode choices', () => {
  it('keeps AI generation explicit when switching from the upload default', () => {
    const onMode=vi.fn();
    render(<PosterArtworkPanel title="World Soil Day" aiPrompt="Indian children gardening" formatId="square" artworkMode="upload" onArtworkModeChange={onMode} onPromptChange={vi.fn()} onImageChange={vi.fn()} />);
    expect((screen.getByLabelText('Artwork option') as HTMLSelectElement).value).toBe('upload');
    fireEvent.change(screen.getByLabelText('Artwork option'), {target:{value:'ai'}});
    expect(onMode).toHaveBeenCalledWith('ai');
    fireEvent.change(screen.getByLabelText('Artwork option'), {target:{value:'graphic'}});
    expect(onMode).toHaveBeenCalledWith('graphic');
    expect(invoke).not.toHaveBeenCalled();
  });
});
