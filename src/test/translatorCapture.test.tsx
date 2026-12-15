import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CameraCapture from "@/components/translator/CameraCapture";
import MediaTranslationPanel from "@/components/translator/MediaTranslationPanel";
import LiveTranslator from "@/pages/LiveTranslator";
import { MEDIA_LIMIT, NOTE_SECONDS } from "@/lib/translatorMedia";

vi.mock("@/lib/liveTranslator", async importOriginal => ({
  ...await importOriginal<typeof import("@/lib/liveTranslator")>(), translate: vi.fn(async () => "வணக்கம்"),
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
  fireEvent.click(screen.getByRole("button", { name: "Live voice" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Speak aloud" }));
  fireEvent.click(screen.getByRole("button", { name: "Start listening" }));
  expect(Recognition.last.lang).toBe("en-IN");
  act(() => Recognition.last.onresult?.({ resultIndex: 0, results: [{ 0: { transcript: "Hello" }, isFinal: true }] }));
  await screen.findByText("வணக்கம்");
  fireEvent.click(screen.getByRole("button", { name: "Back to voice notes" }));
  expect(Recognition.last.stop).toHaveBeenCalled();
  await waitFor(() => expect(screen.getByRole("button", { name: "Record voice note" })).toBeVisible());
});

it("orders Voice notes choices Live, Record, Upload, URL", () => {
  render(<MediaTranslationPanel kind="audio" from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} onLiveVoice={vi.fn()} />);
  const group = screen.getByRole("group", { name: "Voice note input options" });
  expect([...group.querySelectorAll("button")].map(b => b.textContent)).toEqual(["Live voice", "Record voice note", "Upload", "URL"]);
});

it.each(["photo", "video"] as const)("opens %s capture from the header and guards translation without media", async kind => {
  getUserMedia.mockRejectedValue(new Error("denied"));
  render(<MediaTranslationPanel kind={kind} from="en" to="ta" speak={vi.fn()} onWorking={vi.fn()} />);
  fireEvent.click(screen.getByRole("button", { name: kind === "photo" ? "Take photo" : "Record video" }));
  await screen.findByText(kind === "photo" ? "Allow camera access, or use Upload instead." : "Allow camera and microphone access, or use Upload instead.");
  fireEvent.click(screen.getByRole("button", { name: "Transcribe & translate with AI" }));
  expect(screen.getByText(`Choose a ${kind} or paste a direct media link first.`)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "URL" }));
  expect(screen.getByLabelText(`Direct ${kind} URL`)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Upload" }));
  expect(screen.getByLabelText(`${kind === "photo" ? "Photo" : "Video"} file`)).toBeVisible();
});
