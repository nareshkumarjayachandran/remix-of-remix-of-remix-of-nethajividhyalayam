# Media translator
- Keep voice-note, photo and video speech processing explicit and temporary; disable paid AI processing and never save media to school storage.
- Preserve selected uploads when language choices change; lock navigation during recording/processing and release microphone tracks/object URLs on stop or unmount so media cannot leak across modes.
- Keep camera capture in CameraCapture with cancellable permission requests, bounded video recording without paid AI submission; reuse the page's speech pipeline for Live Voice to avoid competing microphone sessions.
- Keep media source actions together in the panel header; use CameraCapture's explicit open request to preserve cancellation and cleanup independently of header presentation.

- Use native audio controls plus direct Delete for voice notes, and the shared custom menu for photo/video; deletion pauses playback and releases temporary URLs without deleting school data.
- Render pronunciation separately from native translation and speech so romanization failure or latency cannot block interpretation; keep cache visit-only.

- Free-only operation must block paid inference in client helpers and both deployed translator endpoints, including automatic pronunciation; explain unsupported general/media translation rather than falling back to AI.
- Translate in order: offline phrasebook, then Google Cloud Translation through `live-translate` (school key, never Lovable AI); Tanglish via local `tamilTranslit`; photo OCR via in-browser `freeOcr` (tesseract.js), so no step spends AI credits.
