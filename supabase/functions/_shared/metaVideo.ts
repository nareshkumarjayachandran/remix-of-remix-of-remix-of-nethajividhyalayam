import { buildMetaErrorSummary } from './celebrationSocial.ts';
const GRAPH_BASE = 'https://graph.facebook.com/v21.0';

export async function metaVideoRequest(path: string, token: string, method = 'GET', body?: Record<string, unknown>): Promise<Record<string, unknown>> {
  const secret = Deno.env.get('META_APP_SECRET');
  const url = new URL(`${GRAPH_BASE}/${path}`);
  if (secret) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret.trim()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const hash = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(token));
    url.searchParams.set('appsecret_proof', Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join(''));
  }
  const response = await fetch(url, { method, redirect: 'error', signal: AbortSignal.timeout(60000), headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const raw = await response.text();
  if (!response.ok) throw new Error(buildMetaErrorSummary(response.status, raw));
  return JSON.parse(raw);
}

export function videoProcessingState(platform: string, result: Record<string, unknown>): 'ready' | 'failed' | 'processing' {
  if (platform === 'instagram') {
    if (result.status_code === 'FINISHED' || result.status_code === 'PUBLISHED') return 'ready';
    if (result.status_code === 'ERROR' || result.status_code === 'EXPIRED') return 'failed';
  } else {
    const status = result.status as { video_status?: string } | undefined;
    if (status?.video_status === 'ready') return 'ready';
    if (status?.video_status === 'error') return 'failed';
  }
  return 'processing';
}