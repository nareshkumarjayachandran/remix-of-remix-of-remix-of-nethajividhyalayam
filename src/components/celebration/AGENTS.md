# Event video editing
- Keep the source event video and finished MP4 separate in `EventVideoPanel`; retain trim controls for re-edit and pass only ready output to staff publishing, so editing never duplicates an opening or uploads a raw long source.

- Pass event-title duration from `EventVideoPanel` into photo, uploaded-video preview and baking paths; keep school-name timing independent so choosing a title duration cannot change the crest or school identity.
- Keep preview canvases smaller than export canvases and cache static branding in `reelComposer`; update preview position less frequently than drawing so React does not interrupt recording frames.
