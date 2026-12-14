# Event video editing
- Keep the source event video and finished MP4 separate in `EventVideoPanel`; retain trim controls for re-edit and pass only ready output to staff publishing, so editing never duplicates an opening or uploads a raw long source.

- Pass event-title duration from `EventVideoPanel` into photo, uploaded-video preview and baking paths; keep school-name timing independent so choosing a title duration cannot change the crest or school identity.
- Keep preview canvases smaller than export canvases and cache static branding in `reelComposer`; update preview position less frequently than drawing so React does not interrupt recording frames.
- Share audio settings in `EventVideoPanel` and mix through `src/lib/reelAudio.ts` for both photo-only and combined exports; abort/close audio on cancellation and invalidate finished output when settings change, so published MP4s match the chosen mix.
- Keep online instrumental assets and source/licence metadata in `reelMusicLibrary.ts`; fetch through the recorder's cancellation signal, so curated tracks remain traceable and never silently become synthetic loops.
- Use `GuidanceButton` for unmet Studio prerequisites, giving inline click feedback and focusing the relevant field; retain native disabled locks during work and preserve staff access and duplicate-delivery guards.
- Gate the whole Studio (tabs included) with `StudioStaffGate`; visitors see only the page header and sign-in.
- Keep curated photo assets and verified source/licence metadata in `studioPhotoLibrary`; verify full-size CORS loading before one atomic photo/mode draft update, so exports and Undo remain safe without AI calls or schedule changes.

- Keep the manual Realistic Online Photos panel out of PosterArtworkPanel; retain the shared curated catalogue for occasion auto-matching so removing the browser does not disable automatic backgrounds.
