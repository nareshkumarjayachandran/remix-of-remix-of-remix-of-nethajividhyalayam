# Media translator
- Keep voice-note, photo and video speech processing explicit and temporary; disclose AI processing before submission and never save media to school storage.
- Preserve selected uploads when language choices change; lock navigation during recording/processing and release microphone tracks/object URLs on stop or unmount so media cannot leak across modes.
- Keep camera capture in CameraCapture with cancellable permission requests, bounded video recording and explicit AI submission; reuse the page's speech pipeline for Live Voice to avoid competing microphone sessions.
- Keep media source actions together in the panel header; use CameraCapture's explicit open request to preserve cancellation and cleanup independently of header presentation.
