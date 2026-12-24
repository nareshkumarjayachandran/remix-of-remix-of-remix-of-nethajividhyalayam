import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StaffBannerAccess from '@/components/common/StaffBannerAccess';

const mocks = vi.hoisted(() => ({ access: { user: null as null | { id: string }, checking: false, isStaff: false }, signOut: vi.fn() }));
vi.mock('@/hooks/useStaffPublishingAccess', () => ({ useStaffPublishingAccess: () => mocks.access }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { signOut: mocks.signOut } } }));
afterEach(cleanup);
beforeEach(() => { vi.resetAllMocks(); mocks.access = { user: null, checking: false, isStaff: false }; });
const show = (props: { to?: string; onSignIn?: () => void }) => render(<MemoryRouter><StaffBannerAccess {...props} /></MemoryRouter>);
describe('Staff banner access', () => {
  it.each(['/parents-gallery?view=photos', '/parents-gallery?view=videos', '/celebration-studio', '/kindle-admin'])('opens the existing staff destination %s', to => {
    show({ to }); expect(screen.getByRole('link', { name: 'Staff Sign In' })).toHaveAttribute('href', to);
  });
  it('opens the existing Studio sign-in without navigation', () => {
    const onSignIn = vi.fn(); show({ onSignIn }); fireEvent.click(screen.getByRole('button', { name: 'Staff Sign In' })); expect(onSignIn).toHaveBeenCalledOnce();
  });
  it('does not expose staff management before access is verified', () => {
    mocks.access = { user: { id: 'staff' }, checking: true, isStaff: false }; show({ to: '/kindle-admin' });
    expect(screen.getByRole('button', { name: 'Checking staff access…' })).toBeDisabled(); expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
  it('lets verified staff manage and sign out', async () => {
    mocks.access = { user: { id: 'staff' }, checking: false, isStaff: true }; mocks.signOut.mockResolvedValue({ error: null }); show({ to: '/kindle-admin' });
    expect(screen.getByRole('link', { name: 'Staff Manager' })).toHaveAttribute('href', '/kindle-admin'); fireEvent.click(screen.getByRole('button', { name: 'Staff Sign Out' }));
    await waitFor(() => expect(mocks.signOut).toHaveBeenCalledOnce());
  });
  it('keeps failed sign-out retryable without granting non-staff management', async () => {
    mocks.access = { user: { id: 'visitor' }, checking: false, isStaff: false }; mocks.signOut.mockResolvedValue({ error: new Error('private detail') }); show({ to: '/kindle-admin' });
    expect(screen.queryByRole('link')).not.toBeInTheDocument(); fireEvent.click(screen.getByRole('button', { name: 'Staff Sign Out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Sign out failed. Please try again.'); expect(screen.getByRole('button', { name: 'Staff Sign Out' })).toBeEnabled();
  });
});