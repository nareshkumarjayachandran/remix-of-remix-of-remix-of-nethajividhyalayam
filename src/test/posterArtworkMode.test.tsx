import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PosterArtworkPanel from '@/components/celebration/PosterArtworkPanel';
const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/integrations/supabase/client', () => ({supabase: {functions: {invoke}}}));
describe('Artwork mode choices', () => {
  beforeEach(() => invoke.mockReset().mockResolvedValue({data:{imageDataUrl:'data:image/png;base64,test'},error:null}));
  it('toggles already-branded photos without uploading or generating artwork', () => {
    const onChange = vi.fn();
    const props = { title: 'School Day', aiPrompt: '', formatId: 'square' as const, artworkMode: 'upload' as const, onArtworkModeChange: vi.fn(), onPromptChange: vi.fn(), onImageChange: vi.fn(), onPhotoAlreadyBrandedChange: onChange };
    const { rerender } = render(<PosterArtworkPanel {...props} />);
    const checkbox = screen.getByRole('checkbox', { name: 'Photo already includes the school logo and title' });
    expect(checkbox).not.toBeChecked();
    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenLastCalledWith(true);
    rerender(<PosterArtworkPanel {...props} photoAlreadyBranded />);
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(invoke).not.toHaveBeenCalled();
    expect(props.onImageChange).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} artworkMode="graphic" photoAlreadyBranded />);
    expect(screen.queryByRole('checkbox', { name: 'Photo already includes the school logo and title' })).not.toBeInTheDocument();
  });
  it('defaults to Classic Graphic Banner without an Auto switch inside Generate AI Photo', () => {
    const onMode=vi.fn();
    render(<PosterArtworkPanel title="World Soil Day" aiPrompt="Indian children gardening" formatId="square" artworkMode="graphic" onArtworkModeChange={onMode} onPromptChange={vi.fn()} onImageChange={vi.fn()} />);
    const choices = within(screen.getByRole('group', {name:'Artwork option'}));
    expect(choices.getByRole('button', {name:'Classic Graphic Banner'})).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('switch', {name:'Automatic AI generation'})).not.toBeInTheDocument();
    fireEvent.click(choices.getByRole('button', {name:'Generate AI Photo'}));
    expect(onMode).toHaveBeenCalledWith('ai');
    fireEvent.click(choices.getByRole('button', {name:'Upload Campus Photo'}));
    expect(onMode).toHaveBeenCalledWith('upload');
    expect(invoke).not.toHaveBeenCalled();
  });
  it('does not auto-generate AI when switching to AI unless AI is default and Daily 9 AM Auto-Broadcast is ON', () => {
    const onDefault = vi.fn();
    render(<PosterArtworkPanel title="Soil Day" aiPrompt="Children gardening" formatId="square" artworkMode="ai" defaultArtworkMode="graphic" signedIn dailyAutoBroadcastEnabled onSetDefault={onDefault} onArtworkModeChange={vi.fn()} onPromptChange={vi.fn()} onImageChange={vi.fn()} />);
    expect(onDefault).not.toHaveBeenCalled();
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', {name:'Set as My Default'}));
    expect(onDefault).toHaveBeenCalledOnce();
    expect(invoke).not.toHaveBeenCalled();
  });
  it('does not auto-generate when AI is default but Daily 9 AM Auto-Broadcast is OFF, while allowing manual generation', async () => {
    const onImage = vi.fn();
    render(<PosterArtworkPanel title="Soil Day" aiPrompt="Children gardening" formatId="square" artworkMode="ai" defaultArtworkMode="ai" signedIn dailyAutoBroadcastEnabled={false} onArtworkModeChange={vi.fn()} onPromptChange={vi.fn()} onImageChange={onImage} />);
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole('button', {name:/^Generate AI Photo$/}).find((button) => !button.closest('[role="group"]'))!);
    await waitFor(() => expect(onImage).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('auto-generates once when AI is default and Daily 9 AM Auto-Broadcast is ON, without regenerating on edits', async () => {
    const onImage = vi.fn();
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, defaultArtworkMode:'ai' as const, signedIn:true, dailyAutoBroadcastEnabled:true, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:onImage, onSetDefault:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} artworkMode="graphic" />);
    expect(invoke).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" />);
    await waitFor(() => expect(onImage).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledTimes(1);
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" aiPrompt="Children planting flowers" title="New title" />);
    expect(invoke).toHaveBeenCalledTimes(1);
    rerender(<PosterArtworkPanel {...props} artworkMode="graphic" />);
    expect(invoke).toHaveBeenCalledTimes(1);
    rerender(<PosterArtworkPanel {...props} artworkMode="ai" />);
    await waitFor(() => expect(onImage).toHaveBeenCalledTimes(2));
  });
  it('waits for sign-in, default loading, and Daily 9 AM Auto-Broadcast ON before auto-generating', async () => {
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, artworkMode:'ai' as const, defaultArtworkMode:'ai' as const, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} signedIn={false} defaultReady={false} dailyAutoBroadcastEnabled={false} />);
    expect(invoke).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} signedIn defaultReady dailyAutoBroadcastEnabled={false} />);
    expect(invoke).not.toHaveBeenCalled();
    rerender(<PosterArtworkPanel {...props} signedIn defaultReady dailyAutoBroadcastEnabled />);
    await waitFor(() => expect(props.onImageChange).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('does not automatically retry a failed generation on rerender', async () => {
    invoke.mockResolvedValue({data:null,error:new Error('Blocked')});
    const props = {title:'Soil Day', aiPrompt:'Children gardening', formatId:'square' as const, artworkMode:'ai' as const, defaultArtworkMode:'ai' as const, signedIn:true, dailyAutoBroadcastEnabled:true, onArtworkModeChange:vi.fn(), onPromptChange:vi.fn(), onImageChange:vi.fn()};
    const {rerender} = render(<PosterArtworkPanel {...props} />);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Could not generate AI poster right now.'));
    rerender(<PosterArtworkPanel {...props} title="Updated" />);
    expect(invoke).toHaveBeenCalledTimes(1);
  });
  it('supports bulk multi-photo and folder upload without re-working an already active photo', () => {
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((f: Blob | MediaSource) => `blob:test/${(f as File).name}`);
    URL.revokeObjectURL = vi.fn();
    const onImage = vi.fn();
    const props = {
      title: 'Soil Day',
      aiPrompt: 'Children gardening',
      formatId: 'square' as const,
      artworkMode: 'upload' as const,
      onArtworkModeChange: vi.fn(),
      onPromptChange: vi.fn(),
      onImageChange: onImage,
    };
    const { container, rerender, unmount } = render(<PosterArtworkPanel {...props} />);
    expect(screen.getByRole('button', { name: 'Bulk Off' })).toBeInTheDocument();
    const folderInput = container.querySelector('input[webkitdirectory]');
    expect(folderInput).toBeInTheDocument();

    const fileA = new File(['a'], 'campus-a.png', { type: 'image/png', lastModified: 100 });
    const fileB = new File(['b'], 'campus-b.png', { type: 'image/png', lastModified: 200 });
    fireEvent.change(folderInput!, { target: { files: [fileA, fileB] } });
    expect(onImage).toHaveBeenCalledTimes(1);
    expect(onImage).toHaveBeenCalledWith('blob:test/campus-a.png');
    expect(screen.getByText('Bulk Photos (1 / 2)')).toBeInTheDocument();

    rerender(<PosterArtworkPanel {...props} backgroundImageUrl="blob:test/campus-a.png" />);
    // Re-selecting the same active photo or re-uploading the exact same files skips redundant work
    fireEvent.click(screen.getAllByRole('option')[0]!);
    expect(onImage).toHaveBeenCalledTimes(1);
    fireEvent.change(folderInput!, { target: { files: [fileA, fileB] } });
    expect(onImage).toHaveBeenCalledTimes(1);

    unmount();
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
  });
});
