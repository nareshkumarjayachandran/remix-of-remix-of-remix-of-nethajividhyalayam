import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CameraCapture from "@/components/translator/CameraCapture";
import MediaTranslationPanel from "@/components/translator/MediaTranslationPanel";
import LiveTranslator from "@/pages/LiveTranslator";
import { MEDIA_LIMIT, NOTE_SECONDS } from "@/lib/translatorMedia";
import { translate } from "@/lib/liveTranslator";

vi.mock("@/lib/liveTranslator", async importOriginal => ({
  ...await importOriginal<typeof import("@/lib/liveTranslator")>(), translate: vi.fn(async () => "வணக்கம்"), romanize: vi.fn(async () => "Vanakkam"),
}));
const stopTrack = vi.fn();
const stream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
const getUserMedia = vi.fn();
class Recorder {
  static isTypeSupported = () => true;
  static last: Recorder;
  state = "inactive";
  mimeType = "video/mp4";
  ondataavailable?: (event: { data: Blob }) => void;
  onstop?: () => void;
  onerror?: () => void;
  constructor() { Recorder.last = this; }
  start() { this.state = "recording"; }
  stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["video"], { type: this.mimeType }) }); this.onstop?.(); }
}
let onCapture: ReturnType<typeof vi.fn>;
let onWorking: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(HTMLElement.prototype, "scrollTo", { configurable: true, value: vi.fn() });
  onCapture = vi.fn(); onWorking = vi.fn();
  getUserMedia.mockResolvedValue(stream);
  vi.stubGlobal("MediaRecorder", Recorder);
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage: vi.fn() } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(callback => callback(new Blob(["photo"], { type: "image/jpeg" })));
  vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [], speak: vi.fn() });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });

async function open(kind: "photo" | "video") {
  render(<CameraCapture kind={kind} disabled={false} onCapture={onCapture} onWorking={onWorking} />);
  fireEvent.click(screen.getByRole("button", { name: kind === "photo" ? "Take photo" : "Record video" }));
  await screen.findByRole("button", { name: kind === "photo" ? "Capture photo" : "Start video recording" });
}
describe("temporary instant camera capture", () => {
  it("captures a photo locally, releases the camera and does not submit it to AI", async () => {
    await open("photo");
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: false }));
    const video = screen.getByLabelText("Live camera preview");
    Object.defineProperties(video, { videoWidth: { value: 1280 }, videoHeight: { value: 720 } });
    fireEvent.click(screen.getByRole("button", { name: "Capture photo" }));
    expect(onCapture).toHaveBeenCalledWith(expect.objectContaining({ type: "image/jpeg" }), "Captured photo.jpg");
    expect(stopTrack).toHaveBeenCalled();
    expect(onWorking).toHaveBeenLastCalledWith(false);
  });
  it("releases a camera permission result that arrives after cancellation", async () => {
    let resolve!: (stream: MediaStream) => void;
    getUserMedia.mockReturnValue(new Promise<MediaStream>(r => { resolve = r; }));
    render(<CameraCapture kind="photo" disabled={false} onCapture={onCapture} onWorking={onWorking} />);
    fireEvent.click(screen.getByRole("button", { name: "Take photo" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel camera" }));
    await act(async () => resolve(stream));
    expect(stopTrack).toHaveBeenCalled(); expect(onCapture).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Live camera preview")).not.toBeInTheDocument();
  });
  it("records video with sound and hands off only after Stop", async () => {
    await open("video");
    expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: true }));
    fireEvent.click(screen.getByRole("button", { name: "Start video recording" }));
    expect(onCapture).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Stop video recording" }));
    expect(onCapture).toHaveBeenCalledWith(expect.objectContaining({ type: "video/mp4" }), "Recorded video");
    expect(stopTrack).toHaveBeenCalled();
  });
  it("discards recording on cancel and releases tracks on unmount", async () => {
    await open("video");
    fireEvent.click(screen.getByRole("button", { name: "Start video recording" }));
    fireEvent.click(screen.getByRole("button", { name: "Discard recording" }));
    expect(onCapture).not.toHaveBeenCalled(); expect(stopTrack).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Record video" }));
    await screen.findByRole("button", { name: "Start video recording" });
    stopTrack.mockClear(); cleanup(); expect(stopTrack).toHaveBeenCalled();
  });
  it("stops automatically after the existing three-minute limit", async () => {
    await open("video"); vi.useFakeTimers();
    fireEvent.click(screen.getByRole("button", { name: "Start video recording" }));
    act(() => vi.advanceTimersByTime(NOTE_SECONDS * 1000));
    expect(onCapture).toHaveBeenCalledTimes(1); expect(stopTrack).toHaveBeenCalled();
  });
  it("rejects video exceeding the existing 20 MB limit", async () => {
    await open("video");
    fireEvent.click(screen.getByRole("button", { name: "Start video recording" }));
    act(() => Recorder.last.ondataavailable?.({ data: new Blob([new Uint8Array(MEDIA_LIMIT + 1)], { type: "video/mp4" }) }));
    expect(onCapture).not.toHaveBeenCalled(); expect(stopTrack).toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("exceeded 20 MB");
  });
  it("releases and unlocks after a recorder failure without handing off media", async () => {
    await open("video");
    fireEvent.click(screen.getByRole("button", { name: "Start video recording" }));
    act(() => Recorder.last.onerror?.());
    expect(stopTrack).toHaveBeenCalled(); expect(onCapture).not.toHaveBeenCalled();
    expect(onWorking).toHaveBeenLastCalledWith(false);
  });
  it("unlocks after denied permissions without discarding selected media", async () => {
    getUserMedia.mockRejectedValue(new Error("denied"));
    render(<CameraCapture kind="photo" disabled={false} onCapture={onCapture} onWorking={onWorking} />);
    fireEvent.click(screen.getByRole("button", { name: "Take photo" }));
    await screen.findByText("Allow camera access, or use Upload instead.");
    expect(onWorking).toHaveBeenLastCalledWith(false); expect(onCapture).not.toHaveBeenCalled();
  });
});

it("uses the existing live speech pipeline inside Voice notes and stops on return", async () => {
  class Recognition {
    static last: Recognition;
    lang = ""; continuous = false; interimResults = false;
    onresult?: (event: unknown) => void;
    stop = vi.fn(); abort = vi.fn(); start = vi.fn();
    constructor() { Recognition.last = this; }
  }
  vi.stubGlobal("SpeechRecognition", Recognition);
  render(<LiveTranslator />);
  fireEvent.click(screen.getByRole("tab", { name: "Voice notes" }));
  fireEvent.click(screen.getByRole("button", { name: "Live" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Speak aloud" }));
  fireEvent.click(screen.getByRole("button", { name: "Start listening" }));
  expect(Recognition.last.lang).toBe("en-IN");
  act(() => Recognition.last.onresult?.({ resultIndex: 0, results: [{ 0: { transcript: "Hello" }, isFinal: true }] }));
  await screen.findByText("வணக்கம்");
  expect(await screen.findByText("Tanglish: Vanakkam")).toHaveClass("text-xs", "text-muted-foreground");
  fireEvent.click(screen.getByRole("button", { name: "Delete transcript" }));
  expect(screen.queryByText("வணக்கம்")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Back to voice notes" }));
  expect(Recognition.last.stop).toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole("button", { name: "Record" })).toBeVisible());
});

it("orders Voice notes choices Live, Record, Upload, URL", () => {
  render(<MediaTranslationPanel kind="audio" from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} onLiveVoice={vi.fn()} />);
  const group = screen.getByRole("group", { name: "Voice note input options" });
  expect([...group.querySelectorAll("button")].map(b => b.textContent)).toEqual(["Live", "Record", "Upload", "URL"]);
});

it.each(["photo", "video"] as const)("opens %s capture from the header and guards translation without media", async kind => {
  getUserMedia.mockRejectedValue(new Error("denied"));
  render(<MediaTranslationPanel kind={kind} from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: "Record" }));
  await screen.findByText(kind === "photo" ? "Allow camera access, or use Upload instead." : "Allow camera and microphone access, or use Upload instead.");
  fireEvent.click(screen.getByRole("button", { name: "Transcribe & translate with AI" }));
  expect(screen.getByText(`Choose a ${kind} or paste a direct media link first.`)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "URL" }));
  expect(screen.getByLabelText(`Direct ${kind} URL`)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Upload" }));
  expect(screen.getByLabelText(`${kind === "photo" ? "Photo" : "Video"} file`)).toBeVisible();
});


it.each(["audio", "photo", "video"] as const)("deletes a temporary %s file and allows the same file to be selected again", async kind => {
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:test-media"), revokeObjectURL: vi.fn() }));
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const label = kind === "audio" ? "Voice note" : kind === "photo" ? "Photo" : "Video";
  const type = kind === "audio" ? "audio/wav" : kind === "photo" ? "image/png" : "video/mp4";
  render(<MediaTranslationPanel kind={kind} from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} />);
  const file = new File(["test media"], "sample", { type });
  fireEvent.change(screen.getByLabelText(`${label} file`), { target: { files: [file] } });
  expect(screen.getByText("sample")).toBeVisible();
  fireEvent.keyDown(screen.getByRole("button", { name: "Media options" }), { key: "ArrowDown" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Delete" }));
  expect(screen.queryByText("sample")).not.toBeInTheDocument();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test-media");
  fireEvent.click(screen.getByRole("button", { name: "Transcribe & translate with AI" }));
  expect(screen.getByText(`Choose a ${label.toLowerCase()} or paste a direct media link first.`)).toBeVisible();
  fireEvent.change(screen.getByLabelText(`${label} file`), { target: { files: [file] } });
  expect(screen.getByText("sample")).toBeVisible();
});

it("changes the audio playback speed from the media menu", async () => {
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:speed"), revokeObjectURL: vi.fn() }));
  const { container } = render(<MediaTranslationPanel kind="audio" from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} />);
  fireEvent.change(screen.getByLabelText("Voice note file"), { target: { files: [new File(["test"], "voice.wav", { type: "audio/wav" })] } });
  fireEvent.keyDown(screen.getByRole("button", { name: "Media options" }), { key: "ArrowDown" });
  fireEvent.click(await screen.findByRole("menuitemradio", { name: /^1\.5×$/ }));
  expect(container.querySelector("audio")?.playbackRate).toBe(1.5);
});

it("shows a recorded voice note with a deletable file menu", async () => {
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:recorded"), revokeObjectURL: vi.fn() }));
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  render(<MediaTranslationPanel kind="audio" from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: /^Record$/ }));
  await screen.findByRole("button", { name: "Stop recording" });
  Recorder.last.mimeType = "audio/webm";
  Recorder.last.stop = function () {
    this.state = "inactive"; this.ondataavailable?.({ data: new Blob([new Uint8Array(2048)], { type: this.mimeType }) }); this.onstop?.();
  };
  fireEvent.click(screen.getByRole("button", { name: "Stop recording" }));
  expect(screen.getByText("Recorded voice note")).toBeVisible();
  fireEvent.keyDown(screen.getByRole("button", { name: "Media options" }), { key: "ArrowDown" });
  expect(await screen.findByRole("menuitem", { name: "Download" })).toBeVisible();
  expect(screen.getByText("Playback speed")).toBeVisible();
  fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
  expect(screen.queryByText("Recorded voice note")).not.toBeInTheDocument();
  expect(stopTrack).toHaveBeenCalled();
});

it("cancels a deleted pending transcript without replaying or restoring it", async () => {
  let resolve!: (text: string) => void;
  let signal: AbortSignal | undefined;
  vi.mocked(translate).mockImplementationOnce((_text, _from, _to, _context, abort) => { signal = abort; return new Promise(r => { resolve = r; }); });
  class Recognition {
    static last: Recognition;
    onresult?: (event: unknown) => void;
    start() {} stop() {} abort() {}
    constructor() { Recognition.last = this; }
  }
  vi.stubGlobal("SpeechRecognition", Recognition);
  render(<LiveTranslator />);
  fireEvent.click(screen.getByRole("button", { name: "Start listening" }));
  act(() => Recognition.last.onresult?.({ resultIndex: 0, results: [{ 0: { transcript: "Test phrase" }, isFinal: true }] }));
  fireEvent.click(screen.getByRole("button", { name: "Delete transcript" }));
  expect(signal?.aborted).toBe(true);
  await act(async () => resolve("வணக்கம்"));
  expect(screen.queryByText("வணக்கம்")).not.toBeInTheDocument();
  expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
});
