import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TranslatorSignIn from '@/components/translator/TranslatorSignIn';

const auth = vi.hoisted(() => ({ signInWithPassword: vi.fn(), signOut: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth } }));
afterEach(cleanup);
beforeEach(() => vi.resetAllMocks());
describe('Translator existing-account sign-in', () => {
  it('uses email/password and closes only after successful sign-in', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null });
    const done = vi.fn();
    render(<TranslatorSignIn user={null} onSignedIn={done} />);
    fireEvent.change(screen.getByLabelText('School account email'), { target: { value: 'teacher@example.org' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'test-password' } });
    fireEvent.submit(screen.getByRole('form', { name: 'Translator sign-in' }));
    await waitFor(() => expect(done).toHaveBeenCalledOnce());
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'teacher@example.org', password: 'test-password' });
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });
  it('keeps failed sign-in open and allows retry without revealing server details', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { message: 'private server detail' } });
    const done = vi.fn();
    render(<TranslatorSignIn user={null} onSignedIn={done} />);
    fireEvent.submit(screen.getByRole('form', { name: 'Translator sign-in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Check your school account');
    expect(done).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  });
  it('blocks duplicate submissions while waiting', async () => {
    auth.signInWithPassword.mockReturnValue(new Promise(() => {}));
    render(<TranslatorSignIn user={null} onSignedIn={() => {}} />);
    const form = screen.getByRole('form', { name: 'Translator sign-in' });
    fireEvent.submit(form); fireEvent.submit(form);
    expect(auth.signInWithPassword).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Signing in…' })).toBeDisabled();
  });
});