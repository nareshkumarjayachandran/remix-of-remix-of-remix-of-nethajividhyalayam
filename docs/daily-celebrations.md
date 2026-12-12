# Daily celebration broadcast

The managed `daily-celebration-9am-ist` schedule invokes `daily-celebration-broadcast` hourly at minute 30 UTC (the top of each Asia/Kolkata hour). Only the saved India-time hour proceeds; other callbacks return before artwork or publishing. Generation begins then; publishing follows when the image is ready. No browser needs to remain open.

## Staff controls

Sign in to Celebration Studio, choose a posting hour (12:00 AM midnight by default), categories and destinations, switch Daily Auto-Broadcast ON, and select Save Daily Schedule (stores the rules only; publishes nothing). Default is OFF. Publish Today Immediately posts the current day at once and confirms the public destinations before sending.

The calendar covers every civil date through curated fixed-date anniversaries/observances or a rotating school-life fallback. It is not a claim that every date has an official national/international observance. Lunar festivals, traditional calendar birthdays and campus dates must be added with their confirmed date for the applicable year; no fixed Gregorian dates are guessed. References are provided in the picker; editorial review remains recommended before adding more historical dates.

Multiple matching occasions share one poster and appear in its captions. Only one image and one publication attempt is permitted per India date. A 15-minute database lease prevents concurrent generation, and the unique daily claim prevents a second invocation from regenerating or republishing completed, failed or ambiguous work. If AI artwork is unavailable, the run falls back to the free Classic Graphic Banner instead of pausing. A stored pause reason still needs attention before choosing Resume After Fixing; resumption does not replay the failed day.

Website publication is independent of social delivery failures. Social status is recorded; timeouts are not retried. OFF stops future scheduled generations; if switched off during generation, the scheduled publication is cancelled before it posts. Already published images/posts remain online.

## Images and access

Artwork uses the existing workspace image model. Browser-free overlays use resvg WASM and jpeg-js with a bundled official emblem and Noto Sans bold font (SIL Open Font License, https://openfontlicense.org/). Generated JPEGs stay in the existing private celebration-banners bucket. `celebration-poster-view` accepts only published celebration IDs visible on Home or Events and issues one-hour viewing links; Meta receives 24-hour image links.

Only protected staff/admin roles can view/change settings, dated occasions and history or run broadcasts. Managed callbacks use the generated cron authentication helper. The scheduler owner is rechecked for staff permissions before automatic work.

## Verified December 3, 2026

- 22 targeted tests passed, including India-time schedule, OFF/ON, pause guards, categories and all 365 days of fallback coverage.
- Signed-in staff saved settings, generated one real AI poster and published it to Home and Events; images rendered at 1080×1080.
- Managed authenticated callback returned 200 and correctly skipped while OFF; forged scheduler requests returned 401.
- Mobile controls showed no horizontal overflow at 393px.
- Facebook/Instagram destinations restored, but automation remains OFF. No social test post was sent; their live posting permissions have not been verified.