import { useState, type FormEvent } from "react";
import { Loader2, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function StudioStaffGate({ checking, signedIn, error }: { checking: boolean; signedIn: boolean; error?: unknown }) {
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  async function signIn(e: FormEvent) {
    e.preventDefault(); if (busy) return; setBusy(true); setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false); if (error) setMessage(error.message); else setPassword("");
  }
  if (checking) return <div className="flex items-center gap-2 text-sm text-muted-foreground py-10 justify-center"><Loader2 className="w-4 h-4 animate-spin" /> Checking staff access...</div>;
  return <div className="max-w-md mx-auto bg-card border border-border rounded-2xl p-6 shadow-md space-y-4">
    <h2 className="font-serif text-xl font-bold text-primary flex items-center gap-2"><Lock className="w-5 h-5 text-accent" /> Staff Sign In</h2>
    {signedIn ? <div className="space-y-3"><p className="text-sm text-muted-foreground">{error ? "Could not confirm staff access. Please try again." : "This account does not have staff access to Celebration Studio."}</p><Button variant="outline" onClick={() => void supabase.auth.signOut()}>Sign Out</Button></div> :
    <form onSubmit={signIn} className="space-y-3">
      <p className="text-sm text-muted-foreground">Celebration Studio is for school staff only. Sign in to open Photo Poster and Event Video Reel.</p>
      <div className="space-y-1.5"><Label htmlFor="studio-gate-email">Staff Email</Label><Input id="studio-gate-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
      <div className="space-y-1.5"><Label htmlFor="studio-gate-password">Password</Label><Input id="studio-gate-password" type="password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
      <Button type="submit" disabled={busy} className="w-full">{busy ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Lock className="w-4 h-4 mr-1.5" />}Staff Sign In</Button>
    </form>}
  </div>;
}
