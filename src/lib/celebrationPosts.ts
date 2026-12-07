import { supabase } from "@/integrations/supabase/client";

export interface CelebrationPostRecord {
  id: string;
  title: string;
  subtitle: string;
  greeting: string;
  event_date: string;
  event_time: string;
  location: string;
  preset_id: string;
  theme_id: string;
  caption_en: string;
  caption_ta: string;
  show_on_home: boolean;
  show_on_events: boolean;
  is_published: boolean;
  created_at: string;
  banner_path: string | null;
  media_type: string;
  video_path: string | null;
  video_duration: number | null;
  video_branding: boolean;
}

export interface CreateCelebrationPostInput {
  title: string;
  subtitle: string;
  greeting: string;
  event_date: string;
  event_time: string;
  location: string;
  preset_id: string;
  theme_id: string;
  caption_en: string;
  caption_ta: string;
  show_on_home: boolean;
  show_on_events: boolean;
  created_by: string;
}

const PUBLIC_COLUMNS =
  "id, title, subtitle, greeting, event_date, event_time, location, preset_id, theme_id, caption_en, caption_ta, show_on_home, show_on_events, is_published, created_at, banner_path, media_type, video_path, video_duration, video_branding";

export async function fetchPublishedCelebrations(filter?: {
  homeOnly?: boolean;
  eventsOnly?: boolean;
}): Promise<CelebrationPostRecord[]> {
  let query = supabase
    .from("celebration_posts")
    .select(PUBLIC_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (filter?.homeOnly) {
    query = query.eq("show_on_home", true).limit(3);
  }
  if (filter?.eventsOnly) {
    query = query.eq("show_on_events", true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as CelebrationPostRecord[];
}

export async function fetchAllCelebrationsForStaff(): Promise<CelebrationPostRecord[]> {
  const { data, error } = await supabase
    .from("celebration_posts")
    .select(PUBLIC_COLUMNS)
    .eq("media_type", "image")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as CelebrationPostRecord[];
}

export async function fetchLatestHomeCelebrations(): Promise<CelebrationPostRecord[]> {
  // Select independently so many newer posters cannot push the latest video out.
  const results = await Promise.all((["image", "video"] as const).map(async (mediaType) => {
    const { data, error } = await supabase
      .from("celebration_posts")
      .select(PUBLIC_COLUMNS)
      .eq("is_published", true)
      .eq("show_on_home", true)
      .eq("media_type", mediaType)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw error;
    return (data ?? []) as CelebrationPostRecord[];
  }));
  return results.flat();
}

export async function createCelebrationPost(
  input: CreateCelebrationPostInput,
): Promise<CelebrationPostRecord> {
  const { data, error } = await supabase
    .from("celebration_posts")
    .insert({ ...input, is_published: true })
    .select(PUBLIC_COLUMNS)
    .single();
  if (error) throw error;
  return data as CelebrationPostRecord;
}

export async function setCelebrationPublished(
  id: string,
  isPublished: boolean,
): Promise<void> {
  const { error } = await supabase
    .from("celebration_posts")
    .update({ is_published: isPublished, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}

export async function deleteCelebrationPost(id: string): Promise<void> {
  const { error } = await supabase
    .from("celebration_posts")
    .delete()
    .eq("id", id);
  if (error) throw error;
}