# Media translator
- Keep voice-note, photo and video processing explicit and free-only; persist originals only in the owner-approved private translator history, never public school galleries.
- Preserve selected uploads when language choices change; lock navigation during recording/processing and release microphone tracks/object URLs on stop or unmount so media cannot leak across modes.
- Keep camera capture in CameraCapture with cancellable permission requests, bounded video recording without paid AI submission; reuse the page's speech pipeline for Live Voice to avoid competing microphone sessions.
- Keep media source actions together in the panel header; use CameraCapture's explicit open request to preserve cancellation and cleanup independently of header presentation.

- Use native audio controls plus direct Delete for voice notes, and the shared custom menu for photo/video; deletion pauses playback and releases temporary URLs without deleting school data.
- Render pronunciation separately from native translation and speech so romanization failure or latency cannot block interpretation; keep cache visit-only.

- Block Lovable AI and unconfirmed paid providers; keep Google speech OFF and Groq server-gated by the owner-confirmed Free plan setting, so no automatic transcription fallback can incur charges.
- Translate in order: offline phrasebook, then Google Cloud Translation through `live-translate` (school key, never Lovable AI); Tanglish via local `tamilTranslit`; photo OCR via in-browser `freeOcr` (tesseract.js), so no step spends AI credits.

- Keep recorded-note transcription in `VoiceNoteTranscription` and on-device ASR in a cancellable Worker through `voiceNoteTranscription`; default automatic mode to one consented, staff-protected Groq attempt then local fallback, skip cloud without consent and stop the whole sequence on cancellation, so fallback cannot widen sharing or incur paid charges.
- Google Translate is reached only by outbound links (`googleTranslateLink`, %20-encoded) and an on-demand website widget loaded after a tap; the link tap also copies the sentence because the Android app can open empty; never embed or proxy Google pages, so nothing loads or shares text without user action.

- Keep the phone/tablet three-action dock and desktop four grouped tabs using existing mode controls; retain interpreter/conversation selection and shared settings sheets, and hide school chrome only on this route so other pages remain unchanged.
- Keep language-role colours scoped to the translator and Speaker/You hear labels visible at every breakpoint; retain the existing language controls and speech routing so presentation cannot alter translation direction.
- Keep language-role badges compact and avoid duplicate manual-language badges; Auto starts within each live mode, while media-only modes open Conversation, so shared listening retains the correct activity mode without occupying extra space.
- Keep signed-in translator activity in private Cloud history, including original uploads/recordings; ordinary entries expire after three days and saved entries persist until deletion, while guests and live microphone captions do not silently record audio.

- Bound the translator workspace and align the language bar and transcript to its shared inner edges; let idle transcripts size to content; retain dock clearance so compact layouts never obscure captions.
