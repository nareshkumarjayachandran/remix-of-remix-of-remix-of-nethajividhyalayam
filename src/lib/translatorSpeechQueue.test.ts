import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TranslatorSpeechQueue } from "./translatorSpeechQueue";

describe("translator speech ownership and recovery", () => {
  const phrase = () => ({ text: "Hello", onstart: null, onend: null, onerror: null } as SpeechSynthesisUtterance);
  let synth: SpeechSynthesis;
  let queue: TranslatorSpeechQueue;
  beforeEach(() => {
    vi.useFakeTimers();
    synth = { paused: false, cancel: vi.fn(), resume: vi.fn(), speak: vi.fn() } as unknown as SpeechSynthesis;
    queue = new TranslatorSpeechQueue(synth);
  });
  afterEach(() => { queue.cancel(); vi.useRealTimers(); });
  it("retains active and waiting utterances and plays sequentially", () => {
    const first = phrase(), second = phrase();
    queue.enqueue(first, vi.fn()); queue.enqueue(second, vi.fn());
    expect(synth.speak).toHaveBeenCalledTimes(1);
    expect((queue as any).active).toBe(first);
    first.onend!(new Event("end") as SpeechSynthesisEvent);
    expect(synth.speak).toHaveBeenLastCalledWith(second);
    expect(synth.speak).toHaveBeenCalledTimes(2);
  });
  it("resets stale native work and resumes before speaking", () => {
    queue.enqueue(phrase(), vi.fn());
    expect(vi.mocked(synth.cancel).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(synth.resume).mock.invocationCallOrder[0]);
    expect(vi.mocked(synth.resume).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(synth.speak).mock.invocationCallOrder[0]);
  });
  it("resumes a paused engine without replaying words", () => {
    const u = phrase(); queue.enqueue(u, vi.fn()); u.onstart!(new Event("start") as SpeechSynthesisEvent);
    Object.defineProperty(synth, "paused", { value: true });
    vi.advanceTimersByTime(1000);
    expect(synth.resume).toHaveBeenCalledTimes(2);
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });
  it("reports a failed start and lets the next phrase run", () => {
    const failed = vi.fn(), second = phrase();
    queue.enqueue(phrase(), failed); queue.enqueue(second, vi.fn());
    vi.advanceTimersByTime(8000);
    expect(failed).toHaveBeenCalledOnce();
    expect(synth.speak).toHaveBeenLastCalledWith(second);
  });
  it("bounds a started but frozen phrase without repeating it", () => {
    const u = phrase(), failed = vi.fn(); queue.enqueue(u, failed);
    u.onstart!(new Event("start") as SpeechSynthesisEvent);
    vi.advanceTimersByTime(30000);
    expect(failed).toHaveBeenCalledOnce(); expect(synth.speak).toHaveBeenCalledTimes(1);
    expect((queue as any).active).toBeNull();
  });
  it("cancellation releases references, timers and queued speech silently", () => {
    const u = phrase(), failed = vi.fn(); queue.enqueue(u, failed); queue.enqueue(phrase(), failed);
    const staleEnd = u.onend!;
    queue.cancel(); staleEnd.call(u, new Event("end") as SpeechSynthesisEvent);
    vi.advanceTimersByTime(180000);
    expect(synth.speak).toHaveBeenCalledTimes(1); expect(failed).not.toHaveBeenCalled();
    expect((queue as any).active).toBeNull(); expect(vi.getTimerCount()).toBe(0);
  });
  it("recovers after synchronous engine failure", () => {
    vi.mocked(synth.speak).mockImplementationOnce(() => { throw new Error("engine unavailable"); });
    const failed = vi.fn(); queue.enqueue(phrase(), failed); queue.enqueue(phrase(), vi.fn());
    expect(failed).toHaveBeenCalledOnce(); expect(synth.speak).toHaveBeenCalledTimes(2);
  });
  it("releases automatic microphone waiters on completion and cancellation", () => {
    const ended = vi.fn(), canceled = vi.fn(), u = phrase();
    queue.enqueue(u, vi.fn(), ended); queue.enqueue(phrase(), vi.fn(), canceled);
    u.onend!(new Event("end") as SpeechSynthesisEvent);
    expect(ended).toHaveBeenCalledOnce(); queue.cancel();
    expect(canceled).toHaveBeenCalledOnce();
  });

});