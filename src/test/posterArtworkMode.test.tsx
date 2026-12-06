import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PosterArtworkPanel from '@/components/celebration/PosterArtworkPanel';
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({supabase: {functions: {invoke}}}));
describe('Artwork mode choices', () => {
  it('keeps AI generation explicit when switching from the upload default', () => {
    const onMode=vi.fn();
    render(<PosterArtworkPanel title="World Soil Day" aiPrompt="Indian children gardening" formatId="square" artworkMode="upload" onArtworkModeChange={onMode} onPromptChange={vi.fn()} onImageChange={vi.fn()} />);
    const choices = within(screen.getByRole('group', {name:'Artwork option'}));
    expect(choices.getByRole('button', {name:'Upload Campus Photo'})).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(choices.getByRole('button', {name:'Generate AI Photo'}));
    expect(onMode).toHaveBeenCalledWith('ai');
    fireEvent.click(choices.getByRole('button', {name:'Classic Graphic Banner'}));
    expect(onMode).toHaveBeenCalledWith('graphic');
    expect(invoke).not.toHaveBeenCalled();
  });
  it('sets the selected default only on explicit request, without generating AI', () => {
    const onDefault = vi.fn();
    render(<PosterArtworkPanel title="Soil Day" aiPrompt="Children gardening" formatId="square" artworkMode="ai" defaultArtworkMode="upload" onSetDefault={onDefault} onArtworkModeChange={vi.fn()} onPromptChange={vi.fn()} onImageChange={vi.fn()} />);
    expect(onDefault).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', {name:'Set as My Default'}));
    expect(onDefault).toHaveBeenCalledOnce();
    expect(invoke).not.toHaveBeenCalled();
  });
});
