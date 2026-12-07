import type {} from "../_shared/ai-gateway/models.d.ts";
import {
  GatewayError,
  PaymentRequiredError,
  PermissionDeniedError,
  RateLimitError,
  RequestRejectedError,
  generateImage,
} from "npm:@lovable.dev/ai-gateway@0.1.21";
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";
import { hasCelebrationStaffRole } from "../_shared/celebrationSocial.ts";

const requestSchema = z.object({
  prompt: z.string().trim().min(10, "Describe the poster scene in at least 10 characters.").max(900),
  formatId: z.enum(["square", "story", "landscape"]).default("square"),
  title: z.string().trim().max(100).optional(),
  posterLayout: z.enum(["classic", "editorial"]).default("classic"),
}).strict();

const FORMAT_SIZE_MAP = {
  square: "1024x1024",
  story: "1024x1536",
  landscape: "1536x1024",
} as const;

const respond = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

function buildSchoolPosterPrompt(userPrompt: string, title?: string, posterLayout: "classic" | "editorial" = "classic"): string {
  const subjectNote = title ? `Occasion theme: ${title}. ` : "";
  const framingRule = posterLayout === "editorial"
    ? "Editorial magazine poster composition: Frame the main subjects (students seated or mid-shot, or the honored subject) cleanly in the LOWER 54% of the frame with warm natural courtyard lighting. Keep the UPPER 44% of the frame open, uncluttered, and softly darker (deep twilight sky, shaded campus arches, or soft dark foliage vignette) with no faces or busy objects in the upper half so a large serif headline overlays cleanly."
    : "Keep clean, uncluttered breathing room in the top 36% (softly darker atmospheric backdrop) and bottom 16% of the frame so school branding and headlines overlay cleanly without covering faces.";
  return [
    subjectNote + userPrompt.trim(),
    "Composition rules: High-resolution editorial school photography or dignified fine-art tribute suitable for an Indian nursery and primary school in Chennai.",
    "When students appear, show joyful Indian primary school children wearing crisp saffron-orange collared shirts and neat warm beige/khaki shorts or skirts.",
    framingRule,
    "Strictly NO text, NO letters, NO numbers, NO watermarks, NO logos, and NO borders inside the image.",
  ].join(" ");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return respond({ error: "Poster generator unavailable" }, 503);

    const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const bearer = req.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
    if (!bearer) return respond({ error: "Sign in as school staff to generate AI posters." }, 401);

    const { data: auth, error: authError } = await admin.auth.getUser(bearer);
    if (authError || !auth.user) return respond({ error: "Your staff session expired. Please sign in again." }, 401);

    const { data: roleRows, error: roleError } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", auth.user.id);
    if (roleError) return respond({ error: "Could not verify staff access." }, 500);
    if (!hasCelebrationStaffRole((roleRows ?? []).map((r) => String(r.role)))) {
      return respond({ error: "Only school staff or admins can generate AI poster artwork." }, 403);
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = requestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message ?? "Invalid poster request.";
      return respond({ error: issue }, 400);
    }

    const finalPrompt = buildSchoolPosterPrompt(parsed.data.prompt, parsed.data.title, parsed.data.posterLayout);
    const size = FORMAT_SIZE_MAP[parsed.data.formatId];

    const result = await generateImage({
      model: "openai/gpt-image-2.5-sunburst",
      prompt: finalPrompt,
      size,
      quality: "medium",
      output_format: "jpeg",
      n: 1,
    });

    const first = result.data?.[0];
    if (first?.b64_json) {
      return respond({ imageDataUrl: `data:image/jpeg;base64,${first.b64_json}` });
    }
    if (first?.url) {
      return respond({ imageDataUrl: first.url });
    }
    return respond({ error: "No image was returned. Please adjust the scene description and try again." }, 502);
  } catch (err) {
    if (err instanceof PaymentRequiredError) {
      return respond({ error: "AI image credits are exhausted. Please top up credits to generate new posters." }, 402);
    }
    if (err instanceof RateLimitError) {
      return respond({ error: "Too many poster requests right now. Please wait a moment and try again." }, 429);
    }
    if (err instanceof PermissionDeniedError) {
      return respond({ error: "AI image generation is currently blocked by workspace settings." }, 403);
    }
    if (err instanceof RequestRejectedError) {
      return respond({ error: "That scene description could not be generated. Try rephrasing it gently." }, 400);
    }
    if (err instanceof GatewayError) {
      console.error("AI poster generation gateway error:", err.code, err.httpStatus, err.message);
      return respond({ error: "Could not generate the poster image right now. Please try again shortly." }, 502);
    }
    console.error("Unexpected error in generate-celebration-poster:", err);
    return respond({ error: "Unexpected error generating poster artwork." }, 500);
  }
});