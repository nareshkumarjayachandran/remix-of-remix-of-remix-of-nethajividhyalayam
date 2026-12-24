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

The owner selected full lengths and no added logos or text. Web exports use 1280×720 H.264, yuv420p, AAC original audio, and a front-loaded MP4 index. Respect phone rotation metadata before encoding; fit the whole foreground without stretching or cropping children, using a soft background for portrait clips. Existing bars or artwork embedded in the original footage are retained. Matching thumbnails live in `thumbnails/`; the source list uses a release query to refresh visitors' cached media. The opening `hero-background.mp4` is unchanged.

The immutable MP4 pointers live in `src/assets/activity-videos/`. The `school-activity-media` Vite plugin redirects these same paths to public media storage during preview, and downloads/verifies the complete files into `dist/videos/` at build time for the existing Hostinger upload. Large MP4s must not live in Git. Hostinger retains stable same-origin paths, with no runtime dependence on Lovable-only relative asset URLs. Compression improves startup but cannot guarantee uninterrupted playback on every connection.
