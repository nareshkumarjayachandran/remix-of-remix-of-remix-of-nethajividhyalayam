import { buildMetaErrorSummary } from "./celebrationSocial.ts";
const GRAPH_BASE = "https://graph.facebook.com/v21.0";
export async function publishToFacebook(pageId: string, token: string, imageUrl: string, caption: string): Promise<{ ok: boolean; detail: string }> {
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

export async function publishToInstagram(igAccountId: string, token: string, imageUrl: string, caption: string): Promise<{ ok: boolean; detail: string }> {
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

