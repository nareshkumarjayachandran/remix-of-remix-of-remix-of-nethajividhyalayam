# Poster composition rules
- Use `graphicOccasionDraft` for Studio calendar and preset picks; clear background photos and select graphic mode so occasions never trigger stock-photo matching or AI generation.
- Keep editorial structure palettes and text-free reference photo prompts in `editorialStyles.ts`; use only verified local school branding in canvas output, because reference posters belong to a different campus.
- Treat editorial flourishes, poetic formatting and date stamps as explicit draft options so undo, redo and reset use existing draft history, and no reference-inspired styling causes AI generation.
- Resolve selected calendar dates through `calendarDates.ts` and sunrise Panchangam through `panchangam.ts`; keep recurring school schedules provisional and year-specific festival confidence visible, so future dates never imply confirmed school closures.

- Keep presentation-only action feedback and field focusing in `actionGuidance.ts`; never retry or change payment, publishing or permission operations when explaining a prerequisite.
- Keep parent album validation in the shared `parentsGalleryRules` module and uploads in `parentsGallery.ts`; preserve originals and produce small thumbnails so large event folders do not become browser ZIPs.

- Generate uncropped MP4 thumbnails in `videoThumbnail.ts` before gallery uploads, with cancellation and bounded waits; save alongside unchanged originals so playback cards show real previews.
- Validate gallery video links through the shared `galleryVideoLink` parser; normalise YouTube embeds and allow only HTTPS direct MP4 URLs so no media files are stored for links.
- Fetch staff storage totals through the protected Cloud usage function; never substitute a per-file cap or guessed allowance for total remaining space.

- Validate external photo URLs with the shared `galleryPhotoLink` parser; require a loaded browser preview before saving, and never proxy or copy arbitrary linked images into Cloud storage.

- Share translator language names and validation from `_shared/translatorLanguages`; restrict local phrasebook matching to its actual language pair so other targets always use translation.
- Keep translator media bounded and temporary in `translatorMedia`; download URLs only in the browser and decode audio to mono WAV, so no school storage or server URL proxy is needed.

- Keep native-first voice matching and bounded cancellable loading in `translatorVoices.ts`; use owner-approved Hindi for missing Devanagari voices and Tamil phonetics for supported South Indian scripts, retain Sanskrit overrides and mute, and label approximate speech so captions stay unchanged and unsupported scripts never use guessed voices.
- Own Live Translator utterances in `translatorSpeechQueue.ts` until completion; serialize playback, resume paused engines, bound stalls and clear timers on cancellation without replaying started phrases, so Chrome recovery cannot duplicate speech.
- Keep Sanskrit English-letter pronunciation in offline `sanskritTranslit.ts`, preserving inherent vowels and conjuncts; share it through `romanize` so every transcript path stays free and independent of speech availability.
- Keep modern Devanagari and Telugu/Kannada/Malayalam script guides in offline `regionalTranslit.ts` through `romanize`; isolate approximate modern schwa handling from Sanskrit so pronunciation never changes native captions or voice selection.
- Derive approximate Tamil-script reading from existing Latin guides in `tamilPronunciation.ts` through shared `Pronunciation`; omit duplicate Tamil readings for Tamil text, so every transcript path stays offline and native translations remain unchanged.
- Keep translator history retention and delete ordering in `translatorHistory.ts`; delete original media before its row and retain failures for retry, so private files never lose their cleanup reference.

- Keep Auto conversation phrase detection and temporary PCM capture in `autoConversation.ts`, with staff/consent checks in `auto-conversation`; serialize capture through translation and speech, cancel on navigation/background/account changes, and never send automatic clips to Google while the owner requires it OFF.
