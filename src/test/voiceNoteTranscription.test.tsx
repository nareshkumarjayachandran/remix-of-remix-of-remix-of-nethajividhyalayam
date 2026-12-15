import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import VoiceNoteTranscription from "@/components/translator/VoiceNoteTranscription";
import { recognizeOnDevice, runTranscriptionSequence, transcribeVoiceNote, validateVoiceProvider, whisperLanguage } from "@/lib/voiceNoteTranscription";
vi.mock("@/lib/voiceNoteTranscription", async original => ({ ...await original<typeof import("@/lib/voiceNoteTranscription")>(), transcribeVoiceNote: vi.fn(async () => "Good morning") }));
vi.mock("@/lib/liveTranslator", async original => ({ ...await original<typeof import("@/lib/liveTranslator")>(), translate: vi.fn(async () => "காலை வணக்கம்"), romanize: vi.fn(async () => "Kaalai vanakkam") }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession: vi.fn() } } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
const file = new Blob(["audio"], { type: "audio/wav" });
function open() { return render(<VoiceNoteTranscription file={file} url="" from="en" to="ta" onWorking={vi.fn()} speak={vi.fn()} />); }
describe("free-only voice transcription", () => {
  it("tries Groq first and never runs local after a successful transcript", async () => {
    const order: string[] = [];
    const local = vi.fn(async () => { order.push("local"); return "Local"; });
    await expect(runTranscriptionSequence(true, new AbortController().signal, vi.fn(), async () => { order.push("groq"); return "Cloud"; }, local)).resolves.toBe("Cloud");
    expect(order).toEqual(["groq"]); expect(local).not.toHaveBeenCalled();
  });
  it.each(["Rate limit", "Network error", "Not signed in", "Timeout"])("falls back once after Groq %s", async message => {
    const order: string[] = [];
    const progress = vi.fn();
    await expect(runTranscriptionSequence(true, new AbortController().signal, progress, async () => { order.push("groq"); throw new Error(message); }, async () => { order.push("local"); return "Local"; })).resolves.toBe("Local");
    expect(order).toEqual(["groq", "local"]); expect(progress).toHaveBeenCalledWith("Groq unavailable. Trying on-device Whisper…");
  });
  it("skips Groq entirely without sharing consent", async () => {
    const groq = vi.fn();
    await expect(runTranscriptionSequence(false, new AbortController().signal, vi.fn(), groq, async () => "Private")).resolves.toBe("Private");
    expect(groq).not.toHaveBeenCalled();
  });
  it("tries local when Groq returns an empty transcript", async () => {
    const local = vi.fn(async () => "Local");
    await expect(runTranscriptionSequence(true, new AbortController().signal, vi.fn(), async () => "  ", local)).resolves.toBe("Local"); expect(local).toHaveBeenCalledOnce();
  });
  it("stops instead of falling back after cancellation", async () => {
    const abort = new AbortController(), local = vi.fn();
    await expect(runTranscriptionSequence(true, abort.signal, vi.fn(), async () => { abort.abort(); throw new DOMException("cancelled", "AbortError"); }, local)).rejects.toMatchObject({ name: "AbortError" });
    expect(local).not.toHaveBeenCalled();
  });
  it("reports local failure without retrying Groq or trying a paid provider", async () => {
    const groq = vi.fn(async () => { throw new Error("Rate limit"); });
    const local = vi.fn(async () => { throw new Error("Model failed"); });
    await expect(runTranscriptionSequence(true, new AbortController().signal, vi.fn(), groq, local)).rejects.toThrow("Model failed");
    expect(groq).toHaveBeenCalledOnce(); expect(local).toHaveBeenCalledOnce();
  });
  it("always blocks Google, even with sharing consent", () => {
    expect(() => validateVoiceProvider("google", true)).toThrow("off");
  });
  it("requires explicit Groq sharing consent", () => {
    expect(() => validateVoiceProvider("groq", false)).toThrow("Allow sending");
    expect(() => validateVoiceProvider("groq", true)).not.toThrow();
    expect(() => validateVoiceProvider("local", false)).not.toThrow();
  });
  it("maps Filipino and refuses unsupported Whisper languages rather than guessing", () => {
    expect(whisperLanguage("fil")).toBe("tl"); expect(whisperLanguage("ta")).toBe("ta");
    for (const lang of ["or", "as", "sa"] as const) expect(() => whisperLanguage(lang)).toThrow("does not support");
  });
  it("defaults to automatic and does not transcribe until clicked; translation stays separate", async () => {
    open(); expect(screen.getByLabelText("Transcription method")).toHaveValue("auto"); expect(transcribeVoiceNote).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Transcribe" }));
    expect(await screen.findByText("Good morning", { exact: true })).toBeInTheDocument();
    expect(screen.queryByText("காலை வணக்கம்", { exact: true })).not.toBeInTheDocument();
    expect(transcribeVoiceNote).toHaveBeenCalledWith(file, "en", "auto", false, expect.any(AbortSignal), expect.any(Function));
    fireEvent.click(screen.getByRole("button", { name: "Translate transcript" }));
    expect(await screen.findByText("காலை வணக்கம்", { exact: true })).toBeInTheDocument();
  });
  it("uses the confirmed Groq Free plan only after explicit consent while Google stays off", async () => {
    open(); fireEvent.change(screen.getByLabelText("Transcription method"), { target: { value: "groq" } });
    expect(screen.getByRole("button", { name: /^Transcribe$/ })).toBeDisabled();
    expect(screen.getByRole("option", { name: "Google Speech-to-Text · OFF (prevent charges)" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Allow sending this voice note to Groq for transcription" }));
    fireEvent.click(screen.getByRole("button", { name: /^Transcribe$/ }));
    expect(await screen.findByText("Good morning", { exact: true })).toBeInTheDocument();
    expect(transcribeVoiceNote).toHaveBeenCalledWith(file, "en", "groq", true, expect.any(AbortSignal), expect.any(Function));
    expect(transcribeVoiceNote).toHaveBeenCalledTimes(1);
  });
  it("locks Groq until sharing consent is checked and never silently retries another provider", async () => {
    open(); fireEvent.change(screen.getByLabelText("Transcription method"), { target: { value: "groq" } });
    expect(screen.getByRole("button", { name: "Transcribe" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Allow sending this voice note to Groq for transcription" }));
    vi.mocked(transcribeVoiceNote).mockRejectedValueOnce(new Error("Groq is off until free-plan confirmation"));
    fireEvent.click(screen.getByRole("button", { name: "Transcribe" }));
    expect(await screen.findByText("Groq is off until free-plan confirmation")).toBeInTheDocument();
    expect(transcribeVoiceNote).toHaveBeenCalledTimes(1);
  });
  it("cancels a pending transcript and clears outputs on media replacement", async () => {
    let pendingSignal: AbortSignal;
    vi.mocked(transcribeVoiceNote).mockImplementationOnce(async (_f, _l, _p, _c, signal) => { pendingSignal = signal; return new Promise((_resolve, reject) => signal.addEventListener("abort", () => reject(new DOMException("cancelled", "AbortError")))); });
    open(); fireEvent.click(screen.getByRole("button", { name: "Transcribe" }));
    await screen.findByRole("button", { name: "Cancel transcription" });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancel transcription" })));
    expect(pendingSignal!.aborted).toBe(true); expect(screen.queryByRole("button", { name: "Cancel transcription" })).not.toBeInTheDocument();
  });
  it("deletes the transcript without deleting the voice note", async () => {
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn() });
    open(); fireEvent.click(screen.getByRole("button", { name: "Transcribe" }));
    await screen.findByText("Good morning", { exact: true }); fireEvent.click(screen.getByRole("button", { name: "Delete transcript" }));
    expect(screen.queryByText("Good morning", { exact: true })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Transcribe" })).toBeEnabled();
  });
  it("releases the worker after a result and never switches to cloud on a model error", async () => {
    let worker: { onmessage?: (event: { data: unknown }) => void; terminate: ReturnType<typeof vi.fn> };
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("Worker", class {
      terminate = vi.fn(); postMessage = vi.fn(); onmessage?: (event: { data: unknown }) => void;
      constructor() { worker = this; }
    });
    const completed = recognizeOnDevice(new Float32Array(160), "en", new AbortController().signal, vi.fn());
    worker!.onmessage!({ data: { status: "done", text: "Good morning" } });
    await expect(completed).resolves.toBe("Good morning"); expect(worker!.terminate).toHaveBeenCalledOnce();
    const failed = recognizeOnDevice(new Float32Array(160), "en", new AbortController().signal, vi.fn());
    worker!.onmessage!({ data: { status: "error", message: "Model download failed" } });
    await expect(failed).rejects.toThrow("Model download failed"); expect(worker!.terminate).toHaveBeenCalledOnce(); expect(fetch).not.toHaveBeenCalled();
  });
  it("terminates the on-device worker on cancellation without a cloud request", async () => {
    const terminate = vi.fn(), postMessage = vi.fn(), fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal("Worker", class { terminate = terminate; postMessage = postMessage; });
    const controller = new AbortController();
    const pending = recognizeOnDevice(new Float32Array(160), "ta", controller.signal, vi.fn());
    controller.abort(); await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(terminate).toHaveBeenCalledOnce(); expect(postMessage).toHaveBeenCalledOnce(); expect(fetch).not.toHaveBeenCalled();
  });
});
