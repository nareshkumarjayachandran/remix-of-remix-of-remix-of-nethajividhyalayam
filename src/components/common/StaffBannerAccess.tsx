import { useState } from "react";
import { Link } from "react-router-dom";
import { LockKeyhole, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStaffPublishingAccess } from "@/hooks/useStaffPublishingAccess";
import { supabase } from "@/integrations/supabase/client";

export default function StaffBannerAccess({ to, onSignIn }: { to?: string; onSignIn?: () => void }) {
  const access = useStaffPublishingAccess();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function signOut() {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch {
      setMessage("Sign out failed. Please try again.");
    } finally { setBusy(false); }
  }
  return <div className="mt-6">
    <div className="flex flex-wrap justify-center gap-2">
      {access.checking ? <Button variant="secondary" size="sm" disabled>Checking staff access…</Button> : access.user ? <>
        {access.isStaff && to && <Button asChild variant="secondary" size="sm"><Link to={to}><Settings size={15} className="mr-2" />Staff Manager</Link></Button>}
        <Button variant="secondary" size="sm" disabled={busy} onClick={() => void signOut()}><LogOut size={15} className="mr-2" />{busy ? "Signing out…" : "Staff Sign Out"}</Button>
      </> : to ? <Button asChild variant="secondary" size="sm"><Link to={to}><LockKeyhole size={15} className="mr-2" />Staff Sign In</Link></Button> : <Button variant="secondary" size="sm" onClick={onSignIn}><LockKeyhole size={15} className="mr-2" />Staff Sign In</Button>}
    </div>
    {message && <p role="alert" className="mt-2 text-sm">{message}</p>}
  </div>;
}