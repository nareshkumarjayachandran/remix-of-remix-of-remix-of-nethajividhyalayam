# Project architecture rules

- Keep academic-year and completed-years-since-founding calculations in `src/lib/schoolDates.ts` so website pages and generated prospectuses always show consistent dates.
- Keep About Us topic content reusable in `src/components/about/` and serve each topic at its own route so navigation and page content stay aligned.
- Parse and toggle worksheet chapter selections through `src/lib/worksheetTopics.ts` using complete suggestion labels so commas within titles do not break selection.
- Keep Chennai panchangam calculations in `src/lib/panchangam.ts`, using Astronomy Engine and Lahiri sidereal longitudes; derive civil dates in Asia/Kolkata so visitors' timezones never change the school date.
- Format outgoing form-email timestamps through `supabase/functions/_shared/emailDates.ts` so server timezone cannot alter the school submission time.
- Keep Hostinger deployment in a single GitHub Actions workflow that builds locked dependencies and uploads only `dist/` over FTPS using repository secrets; serialize uploads to avoid overlapping production releases.
- Keep Kindle uploader identities and storage private; expose only safe catalog fields through the catalog function and issue short-lived downloads by published item ID so visitors cannot read unfinished uploads or staff details.
- Keep Tamil voice setup help in the shared Voice Reader so blogs and book reading use the same device-aware fallback without external speech services.
- Keep direct worksheet publishing in `src/lib/worksheetPublishing.ts`, using the existing private library upload service after checking protected staff roles; generate real DOCX files so the existing reader can parse them reliably.
- Map Kindle speech to explicit page/paragraph positions in `src/lib/kindleSpeech.ts` and highlight on speech start/end events, so translations, skipped lines, spreads, and full-book reading cannot drift through inferred offsets.
- Keep small-screen speech-follow scrolling in `BookPageContent` tied to the active paragraph, so stacked translations and full-screen readers follow actual speech without moving desktop pages.
- Keep primary navigation JSON-LD in the static `index.html` head aligned with public routes so crawlers receive it without running JavaScript.
- Keep route metadata in `src/lib/pageSeo.ts` and apply it through a single router-aware Helmet component, leaving static social tags as a fallback and no static canonical, so public pages identify themselves without duplicate canonicals.
- Emit route-specific HTML heads from the existing static sitemap during Vite builds using the same page metadata, so Hostinger serves accurate canonical and social tags without JavaScript or a runtime server.
- Keep Celebration & Banner Studio publishing in `public.celebration_posts` gated to protected staff/admin roles via `has_role`, while keeping banner design and PNG export client-side so staff can create graphics immediately and publish safely to the live homepage and events page.
- Keep celebration social publishing in the authenticated `publish-celebration-webhook` edge function calling the Meta Graph API directly with private 24-hour image links and a unique delivery claim per post; never expose tokens or auto-retry ambiguous timeouts.
- Keep Celebration Studio AI photo generation in the staff-authenticated `generate-celebration-poster` edge function via `@lovable.dev/ai-gateway` with text-free artwork overlaid client-side by the official school emblem and contact strip.
