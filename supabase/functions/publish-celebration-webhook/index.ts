import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { hasCelebrationStaffRole, isAllowedCelebrationWebhook, socialCaption, validateSocialSelection } from "../_shared/celebrationSocial.ts";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status") }).strict(),
  z.object({ action: z.literal("send"), postId: z.string().uuid(), platforms: z.array(z.enum(["facebook", "instagram"])).min(1).max(2), language: z.enum(["en", "ta", "bilingual"]) }).strict(),
]);
const respond = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return respond({ error: "Posting service unavailable" }, 503);
    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const bearer = req.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
    if (!bearer) return respond({ error: "Staff sign-in required" }, 401);
    const { data: auth, error: authError } = await admin.auth.getUser(bearer);
    if (authError || !auth.user) return respond({ error: "Staff sign-in required" }, 401);
    const { data: roles, error: roleError } = await admin.from("user_roles").select("role").eq("user_id", auth.user.id);
    if (roleError || !hasCelebrationStaffRole((roles ?? []).map(r => r.role))) return respond({ error: "School staff permission required" }, 403);
    const text = await req.text();
    if (text.length > 2048) return respond({ error: "Request too large" }, 413);
    let body: unknown;
    try { body = JSON.parse(text); } catch { return respond({ error: "Invalid request" }, 400); }
    const parsed = schema.safeParse(body);
    if (!parsed.success) return respond({ error: "Invalid posting request" }, 400);
    const webhook = Deno.env.get("CELEBRATION_WEBHOOK_URL") ?? "";
    const configured = isAllowedCelebrationWebhook(webhook);
    if (parsed.data.action === "status") return respond({ configured });
    if (!configured) return respond({ error: "Add a valid Make.com or Zapier webhook in Secrets before social posting." }, 503);
    const { postId, platforms, language } = parsed.data;
    const { data: post, error: postError } = await admin.from("celebration_posts").select("id,title,caption_en,caption_ta,is_published,created_by").eq("id", postId).maybeSingle();
    if (postError) return respond({ error: "Could not load celebration" }, 503);
    if (!post?.is_published || post.created_by !== auth.user.id) return respond({ error: "Publish your own celebration to the website first." }, 403);
    const caption = socialCaption(post.caption_en, post.caption_ta, language);
    const selectionError = validateSocialSelection(platforms, caption);
    if (selectionError) return respond({ error: selectionError }, 400);
    const imagePath = `${auth.user.id}/${postId}/banner.jpg`;
    const { data: image, error: imageError } = await admin.storage.from("celebration-banners").download(imagePath);
    if (imageError || !image || image.size > 5 * 1024 * 1024) return respond({ error: "Save the banner image before posting." }, 400);
    const bytes = new Uint8Array(await image.slice(0, 3).arrayBuffer());
    if (bytes[0] !== 255 || bytes[1] !== 216 || bytes[2] !== 255) return respond({ error: "Social posting requires a JPEG banner." }, 400);
    const { data: signed, error: signError } = await admin.storage.from("celebration-banners").createSignedUrl(imagePath, 86400);
    if (signError || !signed) return respond({ error: "Could not prepare the banner download." }, 503);
    // A unique post_id claims the dispatch atomically; double-clicks never send twice.
    const { data: delivery, error: claimError } = await admin.from("celebration_social_deliveries").insert({ post_id: postId, requested_by: auth.user.id, platforms, language, image_path: imagePath }).select("id,status,message").single();
    if (claimError?.code === "23505") {
      const { data: existing } = await admin.from("celebration_social_deliveries").select("id,status,message").eq("post_id", postId).single();
      return respond({ delivery: existing, duplicate: true });
    }
    if (claimError || !delivery) return respond({ error: "Could not save the social posting request." }, 503);
    let status = "uncertain";
    let message = "Delivery could not be confirmed. Check Make.com before posting again.";
    try {
      const response = await fetch(webhook, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "application/json", "Idempotency-Key": delivery.id },
        body: JSON.stringify({ version: 1, delivery_id: delivery.id, post_id: post.id, event_title: post.title, image_url: signed.signedUrl, image_expires_in_seconds: 86400, image_mime_type: "image/jpeg", caption, caption_en: post.caption_en, caption_ta: post.caption_ta, platforms, post_to_facebook: platforms.includes("facebook"), post_to_instagram: platforms.includes("instagram"), language, website_url: "https://nethajividhyalayam.org/events" }),
      });
      // Never echo the webhook response: it can contain credentials or private URLs.
      await response.body?.cancel();
      status = response.ok ? "accepted" : "failed";
      message = response.ok ? "Accepted by automation. Check Make.com for Facebook/Instagram publication." : `Automation returned HTTP ${response.status}. Check Make.com before posting again.`;
    } catch { /* Timeouts are ambiguous, never automatically retry. */ }
    const { error: saveError } = await admin.from("celebration_social_deliveries").update({ status, message, updated_at: new Date().toISOString() }).eq("id", delivery.id);
    if (saveError) return respond({ delivery: { ...delivery, status: "uncertain", message: "Request sent; status could not be saved. Check Make.com." } });
    return respond({ delivery: { ...delivery, status, message } });
  } catch { return respond({ error: "Social posting unavailable. Your website celebration is unchanged." }, 503); }
});