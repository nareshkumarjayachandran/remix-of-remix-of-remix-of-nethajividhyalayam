import { Blob as NodeBlob } from "node:buffer";
import { describe, expect, it, vi, afterEach } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: vi.fn() } } }));
import { supabase } from "@/integrations/supabase/client";
import { PhraseDetector, resample16k, conversationDirection, transcribeAuto, AutoConversationListener, autoLiveMode } from "./autoConversation";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.clearAllMocks(); vi.useRealTimers(); });
describe("automatic selected-language conversation", () => {
  it("keeps Auto in Headphone Interpreter", () => {
    expect(autoLiveMode("interpreter")).toBe("interpreter");
  });
  it("keeps Auto in Live Voice with audio history", () => {
    expect(autoLiveMode("audio")).toBe("audio");
  });
  it("keeps Auto in Conversation", () => {
    expect(autoLiveMode("conversation")).toBe("conversation");
  });
  it("opens a live feed when Auto starts from photo or video tools", () => {
    expect(autoLiveMode("photo")).toBe("conversation");
    expect(autoLiveMode("video")).toBe("conversation");
  });
  it("routes English to Tamil and Tamil to English without flipping expectations", () => {
    expect(conversationDirection("english", ["en", "ta"])).toEqual({ from: "en", to: "ta" });
    expect(conversationDirection("tamil", ["en", "ta"])).toEqual({ from: "ta", to: "en" });
  });
  it("rejects unselected speech instead of guessing a direction", () => {
    expect(() => conversationDirection("hindi", ["en", "ta"])).toThrow("either selected language");
  });
  it("recognizes locale codes and Filipino's Whisper alias", () => {
    expect(conversationDirection("tl", ["fil", "ta"])).toEqual({ from: "fil", to: "ta" });
    expect(conversationDirection("ta-IN", ["en", "ta"]).from).toBe("ta");
  });
  it("never uploads silence and waits for a complete phrase", () => {
    const detector = new PhraseDetector(16000);
    expect(detector.push(new Float32Array(16000))).toBeNull();
    expect(detector.push(new Float32Array(8000).fill(0.1))).toBeNull();
    expect(detector.push(new Float32Array(8000))).toBeNull();
    expect(detector.push(new Float32Array(4000))?.length).toBe(20000);
    expect(detector.push(new Float32Array(16000))).toBeNull();
  });
  it("discards short noise and bounds uninterrupted speech", () => {
    const detector = new PhraseDetector(16000);
    detector.push(new Float32Array(1000).fill(0.1));
    expect(detector.push(new Float32Array(16000))).toBeNull();
    const frames = new Float32Array(4096).fill(0.1); let phrase: Float32Array | null = null;
    for (let i=0;i<47;i++) phrase = detector.push(frames) || phrase;
    expect(phrase?.length).toBeLessThanOrEqual(192000);
  });
  it("resamples real hardware rates to 16 kHz", () => {
    const output = resample16k(new Float32Array(48000).fill(0.1), 48000);
    expect(output.length).toBe(16000); expect(output[100]).toBeCloseTo(0.1);
  });
  it("sends consented bounded WAV only to protected Groq function, never Google", async () => {
    vi.stubGlobal("Blob", NodeBlob);
    vi.mocked(supabase.functions.invoke).mockResolvedValue({ data: { text: "Hello", from: "en", to: "ta", provider: "Groq" }, error: null } as never);
    await transcribeAuto(new Float32Array(8000),16000,["en","ta"],new AbortController().signal);
    expect(supabase.functions.invoke).toHaveBeenCalledWith("auto-conversation", expect.objectContaining({ body: expect.objectContaining({ languages:["en","ta"], consent:true }) }));
    const body = vi.mocked(supabase.functions.invoke).mock.calls[0][1]!.body as any;
    expect(body.googleConsent).toBeUndefined(); expect(atob(body.audio).slice(0,4)).toBe("RIFF");
  });
  it("surfaces provider failures without retry or Google fallback", async () => {
    vi.stubGlobal("Blob", NodeBlob);
    vi.mocked(supabase.functions.invoke).mockResolvedValue({ data:null, error:{context:{json:async()=>({error:"Free plan limit reached"})}} } as never);
    await expect(transcribeAuto(new Float32Array(8000),16000,["en","ta"],new AbortController().signal)).rejects.toThrow("Free plan limit reached");
  });
  it("pauses capture through transcription/playback and reports delay without another provider", async () => {
    vi.useFakeTimers(); vi.stubGlobal("Blob", NodeBlob);
    const processor: any = { connect:vi.fn(),disconnect:vi.fn(),onaudioprocess:null };
    const trackStop=vi.fn(),closed=vi.fn(async()=>{}),status=vi.fn(),failed=vi.fn();
    vi.stubGlobal("navigator",{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop:trackStop}],getAudioTracks:()=>[]})}});
    vi.stubGlobal("AudioContext",class {sampleRate=16000;destination={};resume=async()=>{};close=closed;createMediaStreamSource(){return{connect:vi.fn(),disconnect:vi.fn()}}createScriptProcessor(){return processor}});
    let finish!: (data:any)=>void, playbackDone!:()=>void;
    vi.mocked(supabase.functions.invoke).mockImplementation(()=>new Promise(r=>{finish=r}) as any);
    const result=vi.fn(()=>new Promise<void>(r=>{playbackDone=r}));
    const listener=new AutoConversationListener(["en","ta"],result,status,failed);await listener.start();
    const emit=(v:number)=>processor.onaudioprocess?.({inputBuffer:{getChannelData:()=>new Float32Array(4096).fill(v)},outputBuffer:{getChannelData:()=>new Float32Array(4096)}});
    const phrase=()=>{for(let i=0;i<3;i++)emit(.1);for(let i=0;i<3;i++)emit(0)};
    phrase();await vi.advanceTimersByTimeAsync(2501);
    expect(status).toHaveBeenLastCalledWith(expect.stringContaining("Google fallback is OFF"));
    phrase();expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);
    finish({data:{text:"hello",from:"en",to:"ta",provider:"Groq"},error:null});await vi.advanceTimersByTimeAsync(0);
    expect(result).toHaveBeenCalledWith("hello","en");phrase();expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);
    playbackDone();await vi.advanceTimersByTimeAsync(0);listener.stop();
    expect(trackStop).toHaveBeenCalledOnce();expect(closed).toHaveBeenCalledOnce();expect(processor.onaudioprocess).toBeNull();expect(failed).not.toHaveBeenCalled();
  });
  it("stopping during microphone permission releases late tracks without starting capture", async () => {
    let resolve!: (s:MediaStream)=>void;
    const stop=vi.fn();
    vi.stubGlobal("navigator", { mediaDevices:{ getUserMedia:()=>new Promise<MediaStream>(r=>{resolve=r;}) } });
    const listener=new AutoConversationListener(["en","ta"],vi.fn(),vi.fn(),vi.fn());
    const start=listener.start(); listener.stop(); resolve({getTracks:()=>[{stop}]} as unknown as MediaStream);
    await start; expect(stop).toHaveBeenCalledOnce(); vi.unstubAllGlobals();
  });
});
