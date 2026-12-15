import { afterEach, describe, expect, it, vi } from "vitest";
import { transcribeVoiceNote } from "@/lib/voiceNoteTranscription";
import { supabase } from "@/integrations/supabase/client";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: vi.fn() } } }));
vi.mock("@/lib/translatorMedia", () => ({ validateMediaFile: vi.fn(), prepareAudio: vi.fn(async () => Object.assign(new Blob([new Uint8Array(364)], { type: "audio/wav" }), { arrayBuffer: async () => new ArrayBuffer(364) })) }));
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
describe("automatic transcription integration", () => {
  function setup() {
    vi.mocked(supabase.auth.getSession).mockResolvedValue({ data: { session: { access_token: "test-session" } }, error: null } as never);
    const terminate = vi.fn();
    vi.stubGlobal("Worker", class {
      onmessage?: (event: { data: object }) => void;
      terminate = terminate;
      postMessage() { queueMicrotask(() => this.onmessage?.({ data: { status: "done", text: "Local transcript" } })); }
    });
    return terminate;
  }
  const input = new Blob(["audio"], { type: "audio/wav" });
  it("uses one successful Groq request without starting local recognition", async () => {
    const terminate = setup(), fetch = vi.fn(async () => new Response(JSON.stringify({ text: "Groq transcript" })));
    vi.stubGlobal("fetch", fetch);
    await expect(transcribeVoiceNote(input, "en", "auto", true, new AbortController().signal, vi.fn())).resolves.toBe("Groq transcript");
    expect(fetch).toHaveBeenCalledOnce(); expect(terminate).not.toHaveBeenCalled();
  });
  it("aborts a stalled Groq request after 15 seconds then runs local once", async () => {
    vi.useFakeTimers(); const terminate = setup();
    const fetch = vi.fn((_url: string, options: RequestInit) => new Promise<Response>((_resolve, reject) => options.signal!.addEventListener("abort", () => reject(new DOMException("Timeout", "AbortError")))));
    vi.stubGlobal("fetch", fetch);
    const pending = transcribeVoiceNote(input, "en", "auto", true, new AbortController().signal, vi.fn());
    await vi.advanceTimersByTimeAsync(0);
    expect(fetch).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(15000);
    await expect(pending).resolves.toBe("Local transcript");
    expect(fetch).toHaveBeenCalledOnce(); expect(terminate).toHaveBeenCalledOnce();
  });
  it("does not even check a session or send audio without consent", async () => {
    setup(); const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    await expect(transcribeVoiceNote(input, "ta", "auto", false, new AbortController().signal, vi.fn())).resolves.toBe("Local transcript");
    expect(supabase.auth.getSession).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled();
  });
});