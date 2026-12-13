# Poster composition rules
- Keep editorial structure palettes and text-free reference photo prompts in `editorialStyles.ts`; use only verified local school branding in canvas output, because reference posters belong to a different campus.
- Treat editorial flourishes, poetic formatting and date stamps as explicit draft options so undo, redo and reset use existing draft history, and no reference-inspired styling causes AI generation.
- Resolve selected calendar dates through `calendarDates.ts` and sunrise Panchangam through `panchangam.ts`; keep recurring school schedules provisional and year-specific festival confidence visible, so future dates never imply confirmed school closures.

- Keep presentation-only action feedback and field focusing in `actionGuidance.ts`; never retry or change payment, publishing or permission operations when explaining a prerequisite.
- Keep parent album validation in the shared `parentsGalleryRules` module and uploads in `parentsGallery.ts`; preserve originals and produce small thumbnails so large event folders do not become browser ZIPs.

- Generate uncropped MP4 thumbnails in `videoThumbnail.ts` before gallery uploads, with cancellation and bounded waits; save alongside unchanged originals so playback cards show real previews.
