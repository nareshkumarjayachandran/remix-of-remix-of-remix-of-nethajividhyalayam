import { useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function TranslatorSignIn({ user, onSignedIn }: { user: User | null; onSignedIn: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try {
      const result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (result.error) { setError('Sign-in failed. Check your school account email and password and try again.'); return; }
      setPassword(''); onSignedIn();
    } catch { setError('Could not connect. Check your internet connection and try again.'); }
    finally { setBusy(false); }
  }
  async function signOut() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const result = await supabase.auth.signOut();
      if (result.error) setError('Could not sign out. Please try again.');
    } catch { setError('Could not sign out. Please try again.'); }
    finally { setBusy(false); }
  }
  return user ? <div className="space-y-4">
    <p className="break-all text-sm">Signed in as <strong>{user.email}</strong></p>
    <p className="text-sm text-muted-foreground">Your activity history is private. Auto listening still requires school staff access and your consent.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button variant="outline" disabled={busy} onClick={() => void signOut()}>{busy ? 'Signing out…' : 'Sign out'}</Button>
  </div> : <form onSubmit={submit} className="space-y-4" aria-label="Translator sign-in">
    <p className="text-sm text-muted-foreground">Sign in with your existing school account to use the microphone, camera and all translation modes.</p>
    <div className="space-y-2"><Label htmlFor="translator-email">School account email</Label><Input id="translator-email" type="email" autoComplete="username" required disabled={busy} value={email} onChange={e => { setEmail(e.target.value); setError(''); }} /></div>
    <div className="space-y-2"><Label htmlFor="translator-password">Password</Label><Input id="translator-password" type="password" autoComplete="current-password" required disabled={busy} value={password} onChange={e => { setPassword(e.target.value); setError(''); }} /></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
    <p className="text-xs text-muted-foreground">Signing in keeps private activity for three days. Saved activity stays until you delete it. No new account is created here.</p>
  </form>;
}