import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { renderCelebrationBanner } from "./celebrationCanvas";
import type { CelebrationDraft } from "./celebrationPresets";
export { socialCaption, validateSocialSelection } from "../../supabase/functions/_shared/celebrationSocial";
import type { SocialLanguage, SocialPlatform } from "../../supabase/functions/_shared/celebrationSocial";
export type { SocialLanguage, SocialPlatform };

export interface SocialDelivery { id: string; post_id?: string; status: string; message: string; }
export interface SocialPostingStatus { configured: boolean; facebookReady: boolean; instagramReady: boolean; }

const SCHOOL_SITE_ORIGIN = "https://nethajividhyalayam.org";

export function celebrationShareUrl(showOnEvents: boolean): string {
  return showOnEvents ? `${SCHOOL_SITE_ORIGIN}/events` : `${SCHOOL_SITE_ORIGIN}/`;
}

export function buildFacebookShareUrl(shareUrl: string, caption: string): string {
  const params = new URLSearchParams({ u: shareUrl });
  const trimmed = caption.trim();
  if (trimmed) params.set("quote", trimmed);
  return `https://www.facebook.com/sharer/sharer.php?${params.toString()}`;
}

export function hasFacebookDeliveryFailed(delivery: Pick<SocialDelivery, "status" | "message">): boolean {
  const status = delivery.status.toLowerCase();
  if (status === "published") return false;
  const msg = (delivery.message ?? "").toLowerCase();
  if (status === "partial") return /failed on\s+[^.]*facebook/.test(msg);
  if (status === "failed") return msg.includes("facebook") || !msg.includes("instagram");
  if (status === "uncertain") return msg.includes("facebook");
  return false;
}

async function invoke(body: object) {
  const { data, error } = await supabase.functions.invoke("publish-celebration-webhook", { body });
  if (error) {
    if (error instanceof FunctionsHttpError) {
      const details = await error.context.json().catch(() => null);
      throw new Error(details?.error ?? "Social posting unavailable.");
    }
    throw error;
  }
  return data;
}

export async function socialPostingStatus(): Promise<SocialPostingStatus> {
  const data = await invoke({ action: "status" });
  return {
    configured: data?.configured === true,
    facebookReady: data?.platforms?.facebook === true,
    instagramReady: data?.platforms?.instagram === true,
  };
}

export async function socialPostingConfigured(): Promise<boolean> {
  return (await socialPostingStatus()).configured;
}

export async function fetchSocialDeliveries(): Promise<SocialDelivery[]> {
  const { data, error } = await supabase.from("celebration_social_deliveries").select("id,post_id,status,message");
  if (error) throw error;
  return data ?? [];
}

export async function saveCelebrationArtwork(postId: string, userId: string, draft: CelebrationDraft): Promise<void> {
  // Feed posts use a square JPEG regardless of the downloadable banner format.
  const canvas = document.createElement("canvas");
  await document.fonts.ready;
  await renderCelebrationBanner(canvas, draft, "square");
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error("Could not export banner.")), "image/jpeg", 0.94));
  const path = `${userId}/${postId}/banner.jpg`;
  const { error } = await supabase.storage.from("celebration-banners").upload(path, blob, { contentType: "image/jpeg", upsert: false });
  if (error) throw error;
  const { error: updateError } = await supabase.from("celebration_posts").update({ banner_path: path }).eq("id", postId);
  if (updateError) throw updateError;
}

export async function sendCelebrationSocial(postId: string, userId: string, draft: CelebrationDraft, platforms: SocialPlatform[], language: SocialLanguage): Promise<SocialDelivery> {
  const { data: post, error } = await supabase.from("celebration_posts").select("banner_path").eq("id", postId).single();
  if (error) throw error;
  if (!post.banner_path) await saveCelebrationArtwork(postId, userId, draft);
  const data = await invoke({ action: "send", postId, platforms, language });
  if (!data?.delivery) throw new Error("Publication status unavailable. Check Facebook/Instagram before posting again.");
  return data.delivery;
}