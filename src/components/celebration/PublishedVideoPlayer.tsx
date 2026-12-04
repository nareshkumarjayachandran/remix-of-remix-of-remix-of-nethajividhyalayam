import { useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import BrandedVideoPlayer from './BrandedVideoPlayer';

export default function PublishedVideoPlayer({ postId, title, date, branding }: { postId: string; title: string; date: string; branding: boolean }) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setUrl(''); setError(false);
    void supabase.functions.invoke('celebration-video-view', { body: { postId } }).then(({ data, error }) => {
      if (!active) return;
      if (error || typeof data?.videoUrl !== 'string') setError(true);
      else setUrl(data.videoUrl);
    });
    return () => { active = false; };
  }, [postId, version]);
  if (error) return <div className="min-h-48 flex flex-col items-center justify-center gap-3 bg-muted rounded-lg"><p className="text-sm text-muted-foreground">Video unavailable</p><Button variant="outline" onClick={() => setVersion(v => v + 1)}><RefreshCw className="w-4 h-4 mr-2" />Reload Video</Button></div>;
  if (!url) return <div className="min-h-48 flex items-center justify-center bg-muted rounded-lg"><Loader2 aria-label="Loading video" className="w-6 h-6 animate-spin" /></div>;
  return <BrandedVideoPlayer key={url} src={url} title={title} date={date} branding={branding} onError={() => setError(true)} />;
}