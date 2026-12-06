import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PosterArtworkPanel from '@/components/celebration/PosterArtworkPanel';
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({supabase: {functions: {invoke}}}));
describe('Artwork mode choices', () => {
  beforeEach(() => invoke.mockReset().mockResolvedValue({data:{imageDataUrl:'data:image/png;base64,test'},error:null}));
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
  it('automatically generates once on AI entry and does not regenerate on edits or saving default', async () => {
    const onImage = vi.fn();
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, signedIn:true, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:onImage, onSetDefault:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} artworkMode="upload" />);
    expect(invoke).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" />);
    await waitFor(() => expect(onImage).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledTimes(1);
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" aiPrompt="Children planting flowers" title="New title" defaultArtworkMode="ai" />);
    expect(invoke).toHaveBeenCalledTimes(1);
    rerender(<PosterArtworkPanel {...props} artworkMode="graphic" />);
    expect(invoke).toHaveBeenCalledTimes(1);
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" />);
    await waitFor(() => expect(onImage).toHaveBeenCalledTimes(2));
  });
  it('waits for sign-in/default loading, then generates on opening the AI default', async () => {
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, artworkMode:'ai' as const, defaultArtworkMode:'ai' as const, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} signedIn={false} defaultReady={false} />);
    expect(invoke).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} signedIn defaultReady />);
    await waitFor(() => expect(props.onImageChange).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('does not automatically retry a failed generation on rerender', async () => {
    invoke.mockResolvedValue({data:null,error:new Error('Blocked')});
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, artworkMode:'ai' as const, signedIn:true, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} />);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Could not generate AI poster right now.'));
    rerender(<PosterArtworkPanel {...props} title="Updated" />);
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('keeps Auto Off across artwork choices and edits but allows manual generation', async () => {
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, signedIn:true, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} artworkMode="upload" />);
    fireEvent.click(screen.getByRole('switch', {name:'Automatic AI generation'}));
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" />);
    expect(invoke).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} artworkMode="graphic" />);
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" aiPrompt="Children planting flowers" />);
    expect(screen.getByRole('switch', {name:'Automatic AI generation'})).toHaveAttribute('aria-checked', 'false');
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole('button', {name:/^Generate AI Photo$/}).find((button) => !button.closest('[role="group"]'))!);
    await waitFor(() => expect(props.onImageChange).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole('switch', {name:'Automatic AI generation'}));
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('generates once when Auto is enabled in an ungenerated AI entry, without toggle retries', async () => {
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, signedIn:true, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} artworkMode="upload" />);
    fireEvent.click(screen.getByRole('switch', {name:'Automatic AI generation'}));
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" />);
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('switch', {name:'Automatic AI generation'}));
    await waitFor(() => expect(props.onImageChange).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole('switch', {name:'Automatic AI generation'}));
    fireEvent.click(screen.getByRole('switch', {name:'Automatic AI generation'}));
    expect(invoke).toHaveBeenCalledTimes(1);
  });
});
