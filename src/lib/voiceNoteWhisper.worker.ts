import { env, pipeline } from "@huggingface/transformers";
// Only model assets are downloaded; recordings never leave this worker/device.
env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
self.onmessage = async (event: MessageEvent<{ samples: Float32Array; language: string }>) => {
  try {
    const transcriber = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny", {
      device: "wasm", dtype: "q8",
      progress_callback: (progress: { status: string; progress?: number }) => {
        if (progress.status === "progress") self.postMessage({ status: "progress", message: `Downloading speech model… ${Math.round(progress.progress ?? 0)}%` });
      },
    });
    self.postMessage({ status: "progress", message: "Transcribing on your device… This can take a while." });
    const result = await transcriber(event.data.samples, { language: event.data.language, task: "transcribe", chunk_length_s: 30, stride_length_s: 5 });
    const text = (Array.isArray(result) ? result[0]?.text : result.text)?.trim() ?? "";
    self.postMessage({ status: "done", text });
    await transcriber.dispose();
  } catch (error) {
    self.postMessage({ status: "error", message: error instanceof Error ? error.message : "On-device transcription failed." });
  }
};
