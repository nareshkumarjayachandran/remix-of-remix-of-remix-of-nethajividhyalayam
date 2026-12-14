# Project architecture rules

- Keep clicked calendar views in the URL and hover previews transient; stop automatic view switching after a click so selected content stays stable.

- Keep academic-year and completed-years-since-founding calculations in `src/lib/schoolDates.ts` so website pages and generated prospectuses always show consistent dates.
- Keep About Us topic content reusable in `src/components/about/` and serve each topic at its own route so navigation and page content stay aligned.
- Parse and toggle worksheet chapter selections through `src/lib/worksheetTopics.ts` using complete suggestion labels so commas within titles do not break selection.
- Keep Chennai panchangam calculations in `src/lib/panchangam.ts`, using Astronomy Engine and Lahiri sidereal longitudes; derive civil dates in Asia/Kolkata so visitors' timezones never change the school date.
- Format outgoing form-email timestamps through `supabase/functions/_shared/emailDates.ts` so server timezone cannot alter the school submission time.
- Keep Hostinger deployment in a single GitHub Actions workflow that builds locked dependencies and uploads only `dist/` over FTPS using repository secrets; serialize uploads to avoid overlapping production releases.
- Keep Kindle uploader identities and storage private; expose only safe catalog fields through the catalog function and issue short-lived downloads by published item ID so visitors cannot read unfinished uploads or staff details.
- Tamil voice setup help lives in the shared Voice Reader for blogs and books.
- Keep direct worksheet publishing in `src/lib/worksheetPublishing.ts`, using the existing private library upload service after checking protected staff roles; generate real DOCX files so the existing reader can parse them reliably.
- Map Kindle speech to explicit page/paragraph positions in `src/lib/kindleSpeech.ts` and highlight on speech start/end events, so translations, skipped lines, spreads, and full-book reading cannot drift through inferred offsets.
- Keep small-screen speech-follow scrolling in `BookPageContent` tied to the active paragraph, so stacked translations and full-screen readers follow actual speech without moving desktop pages.
- Navigation JSON-LD stays static in `index.html`, aligned with public routes.
- Keep route metadata in `src/lib/pageSeo.ts` and apply it through a single router-aware Helmet component, leaving static social tags as a fallback and no static canonical, so public pages identify themselves without duplicate canonicals.
- Emit route-specific HTML heads from the existing static sitemap during Vite builds using the same page metadata, so Hostinger serves accurate canonical and social tags without JavaScript or a runtime server.
- Keep Celebration & Banner Studio publishing in `public.celebration_posts` gated to protected staff/admin roles via `has_role`, while keeping banner design and PNG export client-side so staff can create graphics immediately and publish safely to the live homepage and events page.
- Keep celebration social publishing in the authenticated `publish-celebration-webhook` edge function calling the Meta Graph API directly with private 24-hour image links and a unique delivery claim per post; never expose tokens or auto-retry ambiguous timeouts.
- Keep daily celebration dates and the UTC-based annual weekday/range resolver in `_shared/dailyOccasions.ts`, shared by Studio browsing and the managed daily IST job, with one leased, uniquely claimed run per India civil date; use confirmed year-specific dates for lunar festivals to prevent duplicate or incorrectly dated posts.
- Unattended posters use WASM with bundled branding and Studio-style composition; share `_shared/bannerTitle.ts` via the Studio re-export, and expose images by published ID only.
- Keep Celebration Studio AI photo generation in the staff-authenticated `generate-celebration-poster` edge function via `@lovable.dev/ai-gateway` with text-free artwork overlaid client-side by the official school emblem and contact strip.
- Save Studio artwork to private banner storage for every website publication, independently of social delivery; display the saved image without theme recolouring so website posters match the Studio.
- Homepage shortcuts stay in normal flow (depth colours in global CSS); negative offsets hide announcements.
- Keep event video selection, private uploads, published-ID playback links, and staff video delivery functions isolated from photo drafts and automation; website-only branding must never be represented as baked into social MP4s.
- Track video delivery claims per post/platform and YouTube upload claims per post; use the connected YouTube gateway with bounded resumable chunks and require an explicit audience/privacy choice to prevent duplicates and accidental exposure.
- Keep Studio festival preset dates and dated annual/broadcast entries in `_shared/festivalDates.ts`, with source-backed Chennai/Tamil Nadu Gregorian dates per year; never reuse a lunar or Tamil solar MM-DD for an unverified year, and label Eid's official holiday dates as moon-sighting dependent.
- Resolve optional Studio decorative lines in `resolveBannerLines` without injecting defaults, so fresh and reset banners stay line-free while manual additions remain editable.

- Keep occasion date parsing and default badge colours in `_shared/dateBadge.ts`, shared by canvas and scheduled SVG posters, so date labels remain consistent without guessing unresolved dates.
- Keep artwork modes explicit; open/reset with the person's chosen default (Classic Graphic Banner fallback), retain photos in graphic mode, and auto-generate AI artwork once per AI-mode entry only when Generate AI Photo is the saved default and Daily Auto-Broadcast is ON; manual generation stays available, and editing or failed-response rerenders never replay it.
- Keep personal artwork defaults in `celebration_artwork_preferences` through `useArtworkPreference` with owner-only access; guests use a visit-only default so no browser persistence substitutes for Cloud.
- Keep title splitting, sizing and wrapping in `src/lib/bannerTitle.ts` for both Studio canvas paths so clean dual-size titles share wrapping, scaling and one movable title box.

- Keep photo-reel animation and MediaRecorder format selection in `src/lib/reelComposer.ts`, sharing label drawing with previews; accept only actual MP4 output in existing staff publishing so WebM is never mislabeled and baked branding stays distinct from player overlays.
- Fit source photos and videos without distortion or cropping; size player overlays to the visible video rectangle in fullscreen and use explicit reel export dimensions so social formats and natural proportions stay consistent.
- Reuse the poster contact-strip drawing for video overlays and baked photo reels without a contact background panel, so official contact icons and details remain aligned without changing poster layouts.

- Fetch latest homepage poster and video independently in `fetchLatestHomeCelebrations` and render via the existing published media viewers, so newer posts of one type never suppress the other.
- Use `useStaffPublishingAccess` in poster and video publishing panels; wait for the current user's protected role lookup before showing denial or enabling publishing, so login transitions cannot flash false warnings or reuse another user's access.

- Build video caption text and video hashtag sets in `src/lib/videoCaptions.ts`, reusing poster hashtag sets, so video and poster captions share school contacts and tags.
- Bake uploaded-video branding through `VideoBrander` using `drawReelBranding` and `recordPhotoReel` with the source audio, accepting only real MP4 output, so social uploads carry the same crest, label and contacts as photo reels.
- `BlogDetail`: in-article links via app router; external in new tab.
- Daily broadcast: AI artwork optional; on failure render `renderDailyPoster(null,…)` and publish, never pause.
- Daily art: owner's upload queue or AI choice, else classic. `dailyBroadcastTime.ts` gates hourly callbacks by saved IST hour; midnight default, one claim/date.

- Shares use `ShareButtons` with official `.org` URLs; social embeds use platform iframes via `galleryVideoLink`.
- Feed the Nethaji AI assistant from `ai-knowledge.json` (emitted at build by `src/lib/aiKnowledge.ts` from the sitemap, page metadata and blogs) plus live published Cloud announcements, dates and videos read in `school-chat`, so it updates on every publish without prompt edits; never expose private staff, fee or student records.
