/** Own utterances until completion; submit one at a time to avoid native queue stalls. */
export class TranslatorSpeechQueue {
  private pending: { utterance: SpeechSynthesisUtterance; failed: () => void }[] = [];
  private active: SpeechSynthesisUtterance | null = null;
  private clearActive: (() => void) | null = null;

  constructor(private synth: SpeechSynthesis) {}

  enqueue(utterance: SpeechSynthesisUtterance, failed: () => void) {
    this.pending.push({ utterance, failed });
    if (!this.active) this.next();
  }

  cancel() {
    this.pending = [];
    this.clearActive?.();
    this.synth.cancel();
  }

  private next() {
    const item = this.pending.shift();
    if (!item) return;
    const { utterance, failed } = item;
    this.active = utterance; // Strong reference survives Chrome garbage collection.
    let started = false;
    let finished = false;
    let startTimer: ReturnType<typeof setTimeout>;
    let endTimer: ReturnType<typeof setTimeout>;
    const pulse = setInterval(() => {
      if (this.synth.paused) this.synth.resume();
    }, 1000);
    const cleanup = () => {
      finished = true;
      clearInterval(pulse);
      clearTimeout(startTimer);
      clearTimeout(endTimer);
      utterance.onstart = utterance.onend = utterance.onerror = null;
      this.active = null;
      this.clearActive = null;
    };
    this.clearActive = cleanup;
    const finish = (error: boolean, reset = false) => {
      if (finished) return;
      cleanup();
      if (reset) this.synth.cancel();
      if (error) failed();
      this.next();
    };
    utterance.onstart = () => { started = true; clearTimeout(startTimer); };
    utterance.onend = () => finish(false);
    utterance.onerror = event => finish(event.error !== "canceled" && event.error !== "interrupted", true);
    startTimer = setTimeout(() => { if (!started) finish(true, true); }, 8000);
    // Never replay an already-started phrase: it could duplicate audible words.
    endTimer = setTimeout(() => finish(true, true), Math.min(180000, Math.max(30000, utterance.text.length * 250)));
    try {
      this.synth.cancel(); // No app-owned phrase is playing here; clear stale native work only.
      this.synth.resume();
      this.synth.speak(utterance);
    } catch {
      finish(true, true);
    }
  }
}