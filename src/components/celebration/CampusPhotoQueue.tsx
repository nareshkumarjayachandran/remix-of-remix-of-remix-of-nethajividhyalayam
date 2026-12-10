import { useRef, useState, type ChangeEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CloudUpload, Loader2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

const BUCKET = "celebration-campus-photos";

interface QueuedPhoto { id: string; storage_path: string; file_name: string; url: string }

// Re-encode as JPEG (max 1600px) so the 9 AM poster renderer gets a small, predictable image.
const toJpeg = (file: File): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(src);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("convert"))), "image/jpeg", 0.86);
    };
    img.onerror = () => { URL.revokeObjectURL(src); reject(new Error("read")); };
    img.src = src;
  });

const CampusPhotoQueue = () => {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  const { data: photos = [], isLoading, error } = useQuery({
    queryKey: ["campus-photo-queue"],
    queryFn: async (): Promise<QueuedPhoto[]> => {
      const { data, error } = await supabase.from("celebration_campus_photos")
        .select("id,storage_path,file_name").is("used_at", null).order("created_at", { ascending: true });
      if (error) throw error;
      if (!data.length) return [];
      const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrls(data.map((d) => d.storage_path), 3600);
      return data.map((d, i) => ({ ...d, url: signed?.[i]?.signedUrl ?? "" }));
    },
  });

  const handleFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    if (!files.length) return;
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { toast({ title: "Please sign in as staff to save photos" }); return; }
    setUploading(true);
    let saved = 0;
    for (const file of files) {
      try {
        const blob = await toJpeg(file);
        const path = `${auth.user.id}/${crypto.randomUUID()}.jpg`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
        const { error: rowErr } = await supabase.from("celebration_campus_photos")
          .insert({ storage_path: path, file_name: file.name.slice(0, 200), uploaded_by: auth.user.id });
        if (rowErr) { await supabase.storage.from(BUCKET).remove([path]); throw rowErr; }
        saved++;
      } catch { /* counted below */ }
    }
    setUploading(false);
    void qc.invalidateQueries({ queryKey: ["campus-photo-queue"] });
    toast({ title: saved === files.length ? `${saved} photo(s) added to the daily queue` : `${saved} of ${files.length} photos saved`, variant: saved === files.length ? "default" : "destructive" });
  };

  const remove = async (p: QueuedPhoto) => {
    setRemoving(p.id);
    const { error } = await supabase.from("celebration_campus_photos").delete().eq("id", p.id);
    if (!error) await supabase.storage.from(BUCKET).remove([p.storage_path]);
    setRemoving(null);
    if (error) toast({ title: "Could not remove photo", variant: "destructive" });
    void qc.invalidateQueries({ queryKey: ["campus-photo-queue"] });
  };

  return (
    <div className="rounded-lg border border-border bg-background p-2 space-y-1.5" data-testid="campus-photo-queue">
      <div className="flex items-center justify-between gap-2 text-[11px] px-0.5">
        <span className="font-medium text-foreground flex items-center gap-1">
          <CalendarClock className="w-3.5 h-3.5" /> Daily 9 AM Photo Queue ({photos.length})
        </span>
        <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[11px]" disabled={uploading} onClick={() => inputRef.current?.click()}>
          {uploading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <CloudUpload className="w-3 h-3 mr-1" />}
          {uploading ? "Saving…" : "Add Photos to Queue"}
        </Button>
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
      </div>
      {error ? <p className="text-[11px] text-muted-foreground">Sign in as staff to see the photo queue.</p>
        : isLoading ? <p className="text-[11px] text-muted-foreground">Loading queue…</p>
        : photos.length === 0 ? <p className="text-[11px] text-muted-foreground">No photos queued. When empty, the 9 AM post uses the Classic Graphic Banner.</p>
        : (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {photos.map((p, i) => (
              <div key={p.id} className={`relative shrink-0 w-16 h-16 rounded-md overflow-hidden border-2 ${i === 0 ? "border-primary" : "border-border"}`} title={p.file_name}>
                {p.url && <img src={p.url} alt={p.file_name} className="w-full h-full object-cover" />}
                {i === 0 && <span className="absolute bottom-0 inset-x-0 bg-primary text-primary-foreground text-[9px] text-center leading-4">Next</span>}
                <button type="button" aria-label={`Remove ${p.file_name}`} disabled={removing === p.id} onClick={() => void remove(p)}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center hover:scale-110 transition-transform">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      <p className="text-[10px] text-muted-foreground">One photo is posted each morning in order (0 AI credits), then leaves the queue.</p>
    </div>
  );
};

export default CampusPhotoQueue;
