import { describe, it, expect, vi, afterEach } from "vitest";
import { localTranslate, parseSseDeltas, romanize, translate, cloudTranslate } from "./liveTranslator";
const auth = vi.hoisted(() => ({ getSession: vi.fn(async () => ({ data: { session: { access_token: 'test-session' } } })) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth } }));

afterEach(() => vi.unstubAllGlobals());

describe("liveTranslator", () => {
  it('blocks guest Google requests before fetching', async () => {
    auth.getSession.mockResolvedValueOnce({ data: { session: null } } as any);
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    await expect(cloudTranslate('Guest sentence', 'en', 'ta')).rejects.toThrow('Sign in');
    expect(fetch).not.toHaveBeenCalled();
  });
  it("shows the server's safe Google rejection details without retrying or AI fallback", async () => {
    const error = "Google translation failed (HTTP 403, SERVICE_DISABLED). Cloud Translation API is disabled.";
    const fetch = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error }) });
    vi.stubGlobal("fetch", fetch);
    await expect(cloudTranslate("Diagnostic sentence", "en", "ta")).rejects.toThrow(error);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("translates common phrases instantly both ways", () => {
    expect(localTranslate("Thank you!", "en", "ta")).toBe("நன்றி");
    expect(localTranslate("வணக்கம்", "ta", "en")).toBe("Hello");
    expect(localTranslate("Where is the office", "en", "ta")).toBeNull();
  });
  it("does not apply the Tamil phrasebook to other language pairs", () => {
    expect(localTranslate("hello", "en", "fr")).toBeNull();
    expect(localTranslate("வணக்கம்", "ta", "hi")).toBeNull();
    expect(localTranslate("bonjour", "fr", "fr")).toBe("bonjour");
  });
  it("reports terminal translation stream failures", () => {
    expect(() => parseSseDeltas('data: {"type":"response.failed","response":{"error":{"message":"Translation unavailable"}}}\n')).toThrow("Translation unavailable");
  });
  it("collects text deltas and keeps partial lines", () => {
    const [d, rest] = parseSseDeltas('data: {"type":"response.output_text.delta","delta":"நான்"}\ndata: {"type":"x"}\ndata: {"ty');
    expect(d).toEqual(["நான்"]);
    expect(rest).toBe('data: {"ty');
  });
  it("does not request pronunciation for English", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect(await romanize("Hello", "en")).toBe(""); expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps pronunciation local without network calls", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    expect(await romanize("வணக்கம்", "ta")).toBe("Vanakkam");
    expect(await romanize("नमस्ते", "hi")).toBe("namaste");
    expect(await romanize("Bonjour", "fr")).toBe("");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("uses only the approved Google translation endpoint outside the phrasebook, without AI fallback", async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: false, json: async () => ({ error: "Google translation is unavailable" }) }); vi.stubGlobal("fetch", fetch);
    expect(await translate("Hello", "en", "ta", [])).toBe("வணக்கம்");
    expect(fetch).not.toHaveBeenCalled();
    await expect(translate("Where is the office", "en", "ta", [])).rejects.toThrow("Google translation is unavailable");
    await expect(translate("Hello", "en", "fr", [])).rejects.toThrow("Google translation is unavailable");
    await expect(cloudTranslate("Hello", "en", "ta", [])).rejects.toThrow("Google translation is unavailable");
    expect(fetch).toHaveBeenCalledTimes(3);
    for (const [url] of fetch.mock.calls) expect(url).toMatch(/\/functions\/v1\/live-translate$/);
  });
});
