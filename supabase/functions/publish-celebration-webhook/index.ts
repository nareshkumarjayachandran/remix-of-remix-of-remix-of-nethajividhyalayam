import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { buildMetaErrorSummary, hasCelebrationStaffRole, resolveDirectMetaConfig, socialCaption, validateSocialSelection } from "../_shared/celebrationSocial.ts";

const GRAPH_BASE = "https://graph.facebook.com/v21.0";
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status") }).strict(),
  z.object({ action: z.literal("send"), postId: z.string().uuid(), platforms: z.array(z.enum(["facebook", "instagram"])).min(1).max(2), language: z.enum(["en", "ta", "bilingual"]) }).strict(),
]);
const respond = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

async function publishToFacebook(pageId: string, token: string, imageUrl: string, caption: string): Promise<{ ok: boolean; detail: string }> {
  const res = await fetch(`${GRAPH_BASE}/${pageId}/photos`, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ url: imageUrl, caption, published: true }),
  });
  const raw = await res.text();
  if (!res.ok) return { ok: false, detail: buildMetaErrorSummary(res.status, raw) };
  return { ok: true, detail: "Facebook published" };
}

async function publishToInstagram(igAccountId: string, token: string, imageUrl: string, caption: string): Promise<{ ok: boolean; detail: string }> {
  const createRes = await fetch(`${GRAPH_BASE}/${igAccountId}/media`, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ image_url: imageUrl, caption }),
  });
  const createRaw = await createRes.text();
  if (!createRes.ok) return { ok: false, detail: buildMetaErrorSummary(createRes.status, createRaw) };
  const creationId = (JSON.parse(createRaw) as { id?: string })?.id;
  if (!creationId) return { ok: false, detail: "Instagram did not return a media container ID" };

  // Poll briefly so Instagram finishes fetching the signed banner before publishing.
  for (let attempt = 0; attempt < 5; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const statusRes = await fetch(`${GRAPH_BASE}/${creationId}?fields=status_code`, {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!statusRes.ok) break;
    const statusJson = await statusRes.json().catch(() => null) as { status_code?: string } | null;
    if (statusJson?.status_code === "FINISHED") break;
    if (statusJson?.status_code === "ERROR" || statusJson?.status_code === "EXPIRED") {
      return { ok: false, detail: `Instagram media processing failed (${statusJson.status_code})` };
    }
  }

  const pubRes = await fetch(`${GRAPH_BASE}/${igAccountId}/media_publish`, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(20000),
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ creation_id: creationId }),
  });
  const pubRaw = await pubRes.text();
  if (!pubRes.ok) return { ok: false, detail: buildMetaErrorSummary(pubRes.status, pubRaw) };
  return { ok: true, detail: "Instagram published" };
}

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
    const meta = resolveDirectMetaConfig({
      token: Deno.env.get("META_PAGE_ACCESS_TOKEN"),
      facebookPageId: Deno.env.get("META_FACEBOOK_PAGE_ID"),
      instagramAccountId: Deno.env.get("META_INSTAGRAM_ACCOUNT_ID"),
    });
    if (parsed.data.action === "status") {
      return respond({
        configured: meta.anyReady,
        mode: meta.anyReady ? "meta_direct" : "unconfigured",
        platforms: { facebook: meta.facebookReady, instagram: meta.instagramReady },
      });
    }
    if (!meta.anyReady) return respond({ error: "Add your Meta Page Access Token and Page/Instagram IDs in Secrets before posting." }, 503);
    const { postId, platforms, language } = parsed.data;
    if (platforms.includes("facebook") && !meta.facebookReady) return respond({ error: "Facebook Page ID is not configured in Secrets." }, 400);
    if (platforms.includes("instagram") && !meta.instagramReady) return respond({ error: "Instagram Business Account ID is not configured in Secrets." }, 400);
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
    let message = "Publication could not be confirmed. Check Facebook/Instagram before posting again.";
    try {
      const results: { platform: string; ok: boolean; detail: string }[] = [];
      if (platforms.includes("facebook")) {
        const fb = await publishToFacebook(meta.facebookPageId, meta.token, signed.signedUrl, caption);
        results.push({ platform: "Facebook", ...fb });
      }
      if (platforms.includes("instagram")) {
        const ig = await publishToInstagram(meta.instagramAccountId, meta.token, signed.signedUrl, caption);
        results.push({ platform: "Instagram", ...ig });
      }
      const succeeded = results.filter(r => r.ok);
      const failed = results.filter(r => !r.ok);
      if (succeeded.length === results.length) {
        status = "published";
        message = `Published directly to ${succeeded.map(r => r.platform).join(" & ")}.`;
      } else if (succeeded.length > 0) {
        status = "partial";
        message = `Published to ${succeeded.map(r => r.platform).join(", ")}; failed on ${failed.map(r => `${r.platform} (${r.detail})`).join(", ")}.`;
      } else {
        status = "failed";
        message = failed.map(r => `${r.platform}: ${r.detail}`).join(" • ");
      }
    } catch { /* Timeouts are ambiguous, never automatically retry. */ }
    const { error: saveError } = await admin.from("celebration_social_deliveries").update({ status, message, updated_at: new Date().toISOString() }).eq("id", delivery.id);
    if (saveError) return respond({ delivery: { ...delivery, status: "uncertain", message: "Request sent; status could not be saved. Check Facebook/Instagram." } });
    return respond({ delivery: { ...delivery, status, message } });
  } catch { return respond({ error: "Social posting unavailable. Your website celebration is unchanged." }, 503); }
});