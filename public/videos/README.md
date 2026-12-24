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

The immutable MP4 pointers live in `src/assets/activity-videos/`. The `school-activity-media` Vite plugin redirects these same paths to public media storage during preview, and downloads/verifies the complete files into `dist/videos/` at build time for the existing Hostinger upload. Large MP4s must not live in Git. Hostinger retains stable same-origin paths, with no runtime dependence on Lovable-only relative asset URLs. Compression improves startup but cannot guarantee uninterrupted playback on every connection.

Shishu Theatre alone uses the owner-requested lively Playful & Magical Theatre instrumental soundtrack instead of the original storytelling/room sound. Its video stream is copied unchanged, with the same full duration, thumbnail and controls; other activity soundtracks remain untouched.

Yellow Fiesta now uses a different Yellow celebration surround (sunflowers, balloons and bunting) only outside real footage. Detect uniform edge-connected yellow/black bars on all four sides from the original source. Fit content to the largest available 1280×720 rectangle; landscape scenes have no illustrated surround, with only tiny residual gaps edge-extended. Portrait scenes keep their entire content and artwork occupies only the remaining spaces. Original audio is copied unchanged.

The homepage mouse-dot tour uses `school-highlights.mp4`, a separate silent 30-second, 960×540, 24 fps H.264 faststart reel (~3.2 MB). Selected five-second moments: Binding 54–59 s, Colouring 59–64 s, Impression 448–453 s, Shapes 22–27 s, Shishu Theatre 24–29 s, Yellow Fiesta 68–73 s. It alternates with the original opening video. The six full tour entries and controls are unchanged. Opening the full tour pauses the background; closing resumes its position without loading a new resource.
