import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import ActionGuidance from '@/components/common/ActionGuidance';
import { GuidanceButton } from '@/components/ui/guidance-button';
import { showActionGuidance } from '@/lib/actionGuidance';

beforeAll(() => { Element.prototype.scrollIntoView = vi.fn(); });
afterEach(cleanup);
function Form({ action }: { action: () => void }) {
 return <MemoryRouter><ActionGuidance /><form onSubmit={e => { e.preventDefault(); action(); }}>
  <label htmlFor="parent">Parent Name *</label><input id="parent" required />
  <label htmlFor="email">Email *</label><input id="email" type="email" required />
  <button type="submit">Submit</button>
 </form></MemoryRouter>;
}
it('keeps submission blocked and focuses the first missing field, not the last invalid field', async () => {
 const action = vi.fn(); render(<Form action={action} />);
 act(() => { (screen.getByRole('button', { name: 'Submit' }).closest('form') as HTMLFormElement).requestSubmit(); });
 await waitFor(() => expect(screen.getByLabelText('Parent Name *')).toHaveFocus());
 expect(screen.getByRole('alert')).toHaveTextContent('Please complete Parent Name');
 expect(action).not.toHaveBeenCalled();
 fireEvent.input(screen.getByLabelText('Parent Name *'), { target: { value: 'Parent' } });
 expect(screen.queryByRole('alert')).not.toBeInTheDocument();
 act(() => { (screen.getByRole('button', { name: 'Submit' }).closest('form') as HTMLFormElement).requestSubmit(); });
 await waitFor(() => expect(screen.getByLabelText('Email *')).toHaveFocus());
 fireEvent.input(screen.getByLabelText('Email *'), { target: { value: 'parent@example.org' } });
 act(() => { (screen.getByRole('button', { name: 'Submit' }).closest('form') as HTMLFormElement).requestSubmit(); });
 expect(action).toHaveBeenCalledOnce();
});
it('reports an invalid email without performing the action', async () => {
 const action = vi.fn(); render(<Form action={action} />);
 fireEvent.input(screen.getByLabelText('Parent Name *'), { target: { value: 'Parent' } });
 fireEvent.input(screen.getByLabelText('Email *'), { target: { value: 'wrong' } });
 act(() => { (screen.getByRole('button', { name: 'Submit' }).closest('form') as HTMLFormElement).requestSubmit(); });
 await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Please check Email'));
 expect(screen.getByLabelText('Email *')).toHaveFocus(); expect(action).not.toHaveBeenCalled();
});
it('opens a collapsed section and focuses the custom validation field', () => {
 render(<MemoryRouter><ActionGuidance /><details><summary>Edit</summary><input id="amount" aria-label="Amount" /></details></MemoryRouter>);
 act(() => showActionGuidance('Please enter Amount', '#amount'));
 expect(screen.getByLabelText('Amount')).toHaveFocus();
 expect(screen.getByLabelText('Amount').closest('details')).toHaveAttribute('open');
 expect(screen.getByRole('alert')).toHaveTextContent('Please enter Amount');
});
it('a blocked action remains clickable but cannot submit the form or call its action', () => {
 const action=vi.fn(), submit=vi.fn();
 render(<form onSubmit={submit}><input id="topic" aria-label="Topic" /><GuidanceButton type="submit" blockedReason="Enter Topic" focusSelector="#topic" onClick={action}>Generate</GuidanceButton></form>);
 fireEvent.click(screen.getByRole('button'));
 expect(screen.getByLabelText('Topic')).toHaveFocus(); expect(action).not.toHaveBeenCalled(); expect(submit).not.toHaveBeenCalled();
});
it('does not unlock a busy action when a prerequisite is missing', () => {
 const action=vi.fn(); render(<GuidanceButton disabled blockedReason="Enter Topic" onClick={action}>Working</GuidanceButton>);
 fireEvent.click(screen.getByRole('button')); expect(screen.getByRole('button')).toBeDisabled(); expect(action).not.toHaveBeenCalled();
});
