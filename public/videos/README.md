# School Videos

Place your video files (.mp4, .webm, etc.) in this folder.

Then reference them in `src/data/schoolVideos.ts` like:

```ts
{ title: "My Video", url: "/videos/my-video.mp4", category: "Campus" }
```

## Homepage activity replacements

Keep these paths stable: both the homepage playlist and the public gallery use them.

| File | Activity | Topic |
| --- | --- | --- |
| campus-tour.mp4 | Binding Activity | Activities |
| annual-day.mp4 | Colouring Activity | Creative Arts |
| sports-day.mp4 | Impression Activity | Creative Arts |
| science-exhibition.mp4 | Shapes Activity | Academics |
| cultural-program.mp4 | Shishu Theatre | Events |
| classroom-activities.mp4 | Yellow Fiesta | Events |

The owner selected full lengths and no added logos or text. Web exports use 1280×720 H.264, yuv420p, AAC original audio, and a front-loaded MP4 index. Respect phone rotation metadata before encoding; fit the whole foreground without stretching or cropping children, using the school-sketch surround for Shapes Activity and Yellow Fiesta. Remove only uniform edge-connected black/yellow bars per frame; preserve full-frame introductions and varying footage shapes, without cropping children. Colouring Activity has gentle whole-frame brightness/colour balancing, not object repainting. The other three clips are unchanged. The surround source is retained as `school-sketch.png.asset.json`. Matching thumbnails live in `thumbnails/`; the source list uses a release query to refresh visitors' cached media. The opening `hero-background.mp4` is unchanged.

Four full-length MP4s are now stored directly in Git: `annual-day.mp4`, `science-exhibition.mp4`, `cultural-program.mp4` and `campus-tour.mp4`. Exact copies of the four image assets are stored in `public/photos/media/`. Existing asset pointers and CDN originals are retained for older releases; no original media has been deleted or re-encoded.

Impression Activity (`sports-day.mp4`) and Yellow Fiesta (`classroom-activities.mp4`) exceed Lovable's 10 MB file-writing limit and remain in media storage. The `school-activity-media` Vite plugin skips every MP4 already present in `public/videos/`, redirects only missing files during preview, and downloads/verifies only those missing files into `dist/videos/` at build time for the existing Hostinger upload. Hostinger retains stable same-origin paths, with no runtime dependence on Lovable-only relative asset URLs. Compression improves startup but cannot guarantee uninterrupted playback on every connection.

Shishu Theatre alone uses the owner-requested lively Playful & Magical Theatre instrumental soundtrack instead of the original storytelling/room sound. Its video stream is copied unchanged, with the same full duration, thumbnail and controls; other activity soundtracks remain untouched.

Yellow Fiesta now uses a different Yellow celebration surround (sunflowers, balloons and bunting) only outside real footage. Detect uniform edge-connected yellow/black bars on all four sides from the original source. Fit content to the largest available 1280×720 rectangle; landscape scenes have no illustrated surround, with only tiny residual gaps edge-extended. Portrait scenes keep their entire content and artwork occupies only the remaining spaces. Original audio is copied unchanged.

Full-length playback optimization retains every scene and the 1280×720 frame. The five heavier clips use H.264 CRF 26 with an 850 kb/s peak target, two-second keyframes and faststart; audio packets are copied without remixing. Shapes Activity and the opening hero are unchanged. The banner pauses while the tour viewer is open and when the document is hidden; recovery gestures cannot restart it behind the viewer. Closing resumes the existing source and position without reloading. No highlights replace the full-length playlist, and no player controls are changed. These improvements reduce resource contention and data demand, not a guarantee of buffer-free playback on every connection.
