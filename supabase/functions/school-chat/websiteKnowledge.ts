/** Reviewed public feature instructions, shared by website builds and the assistant. Never add private records. */
export const websiteFeatures = [
  {
    id: "kingfisher-guide", path: "/", title: "Kingfisher Website Guide",
    description: "The blue-and-orange animated kingfisher is the website's interactive tour guide, not a school pet or wildlife video.",
    usage: "Click the resting bird on a visible website button or page edge to start its tour, or wait for 15 seconds of inactivity. There is no white resting circle. Click the flying bird to return to a suitable perch. Repeated takeoff clicks do not cancel flight; landing clicks queue a restart. Bird size stays fixed for the current device during every state.",
    behaviour: "The supplied V3 kingfisher uses registered HD sprite sheets: 184 animation frame slots including intentional holds, a 20-frame flight loop, complete 16-frame left and right turns from the latest uploaded package, with no legacy Kingfisher pictures, restored hop/wing-opening takeoff, one-shot fish carrying/swallowing and 24-frame settling. It introduces only public features fully visible in the current viewport, in alternating row order, including safe visible buttons and external links, with subtle edge exits/re-entry between rows and a scouting curve when no features are available. A small boundary tolerance retains already-visible moving targets. It uses compact name labels, measured beak-tip-only pointing and occasional roomy stable perches approached in flight before settling; quiet-rest artwork is normalized to avoid enlargement after landing; it never activates links or automatically scrolls. Off-screen footer fishing remains pending until the visitor naturally scrolls to the pond and becomes idle. Scouting, target lock, beak-first dive, waterline masking, local independent impact/exit effects, one fish carry and single midair swallow lead to a gentle return, braking, feet-first touchdown and settling on a suitable visible button edge with a continuous visible bird, a held final touchdown pose before idle. Typing, scrolling, clicking, menus or media trigger courteous return. It preserves the 15-second idle start, click wake/rest, original school functionality and 72/92/112px device sizes. The 1080px source canvases are resampled artwork, not guaranteed photographic HD detail or documentary wildlife motion. On waking the bird leaves its natural perch with no shrinking or growing. It can fly completely beyond the left or right viewport edge and smoothly re-enter, but cannot travel outside the browser itself. All 274 supplied bird pose files are catalogued with descriptive action names and original source paths; repeated files are holds, not 274 unique behaviours. Perched fish-handling and grounded hunting artwork remain context-specific reserves rather than appearing in midair. Catch playback now includes all 16 fishing pictures in forward order; landing uses braking frames 1–3, touchdown frames 4–5, then balance and settling frames 6–24. The reviewed supplement matches all 36 existing carry/swallow source frames; its mouth-stage order is held, angled, head-first, partial, tail remaining, then closed. Carrying finishes at a wingbeat boundary before the one-shot swallow, and normal flight resumes at frame 17. Fishing is animated throughout: a wing-beating approach to the pond, a hover, a beak-first dive, a splash exit with the fish and a flapping climb before the single midair swallow. This V3 update is awaiting the owner's preview/QA approval before production publication; do not describe it as already deployed.",
  },
  { id: "live-translator", path: "/live-translator", title: "Nethaji Live Translator",
    description: "Multilingual interpreter, two-way conversation, live voice and notes, photo and video translation with compact language selectors.",
    usage: "Choose the speaker and listening languages. Use Conversation, Headphone Interpreter or Live Voice; media inputs offer Record, Upload and URL, with Live also available for voice notes. Install the website translator on Android from the browser. Website releases update the installed web app; it is not a native APK.",
    behaviour: "Free-only translator: local phrasebook and photo OCR, school-key Google Cloud Translation, consented staff-protected Groq Free transcription with on-device fallback. Google Speech-to-Text and paid AI fallbacks remain OFF. Device voices and offline pronunciation depend on language support; zero delay and perfect accuracy are not guaranteed. Signed-in activity and original media are private, normally kept three days; Save retains an entry and Delete removes it. The assistant cannot read that history. Phone/tablet use a three-action dock and desktop four tabs.",
  },
  { id: "spoken-english", path: "/spoken-english", title: "Spoken English with Sparky",
    description: "Children practise English with the Sparky tutor, topic exercises, pronunciation feedback and conversation.",
    usage: "Choose a topic and allow the microphone when you want speaking practice. Tamil help is available.", behaviour: "Microphone and device audio support affect voice practice; do not promise instant or perfect feedback." },
  { id: "worksheet-maker", path: "/worksheet-maker", title: "Worksheet Maker",
    description: "Curriculum-aligned Samacheer Kalvi and Merry Birds practice worksheets with grade, subject, topic, language and question choices.",
    usage: "Select worksheet requirements, generate and review questions, then print or download. Protected staff can publish to the Kindle library.", behaviour: "Do not claim AI worksheet generation is free or that the assistant has published a worksheet." },
  { id: "question-paper", path: "/question-paper", title: "Question Paper Creator",
    description: "Create school question papers using the available subject and paper settings.",
    usage: "Open Question Paper Creator and complete its required fields before generating and reviewing output.", behaviour: "Generation is an explicit user action, not something the assistant performs by linking to the page." },
  { id: "kindle-reader", path: "/kindle-reader", title: "Kindle Library and Voice Reader",
    description: "Read published school library books with page controls and voice reading.",
    usage: "Choose a published book, adjust reading options and use Voice Reader; Tamil voice setup help is available.", behaviour: "Only published library items are public. Unfinished uploads and staff identities remain private; voice availability depends on the device." },
  { id: "parents-gallery", path: "/parents-gallery", title: "Parents Event Photo Gallery",
    description: "Separate passcode-protected school event albums with zoom and original downloads.",
    usage: "Get the album passcode from authorised school staff and unlock the album. Use the provided full-album download link when available.", behaviour: "Never reveal passcodes, private thumbnails or album contents. The assistant cannot bypass album verification." },
  { id: "celebration-studio", path: "/celebration-studio", title: "Celebration and Banner Studio",
    description: "Protected staff tool for original school posters, event video reels and daily celebration broadcasting.",
    usage: "Authorised staff sign in to design, preview and export; website and social publishing are explicit protected actions. Daily broadcasting follows saved category and India-time settings.", behaviour: "Graphic mode does not require AI artwork; AI generation is optional and can consume credits. Never expose staff settings or claim a social delivery happened without confirmation." },
  { id: "feedesk", path: "/feedesk", title: "FeeDesk Staff Portal",
    description: "Protected school fee-management portal for authorised staff.",
    usage: "Staff sign in at FeeDesk. Parents use /admissions#fees for school fee payment.", behaviour: "Student details, balances, receipts, payment records and staff identities are private. The public assistant cannot read, approve or change them." },
  { id: "calendar", path: "/calendar", title: "School Calendar and Chennai Panchangam",
    description: "Selected-date events and Chennai/India-time Panchangam, with year-aware festival dates. Panchangam's selected-date festival panel shows only main Tamil traditional celebrations with Tamil names, not global observances; School Calendar retains the complete list. Supplementary Tamil festivals use reviewed 2026–2028 dates where available and independently calculated Chennai sunrise candidates in other years. Vaikuntha Ekadashi: 20 December 2026, none in civil 2027, 8 January and 27 December 2028. Calculated dates are not independently verified or official school holidays, and temple/almanac conventions may differ. Never claim that every festival in every year is officially verified.",
    usage: "Choose a date or month, open the calendar/Panchangam view, or return to Today.", behaviour: "Future recurring schedules are provisional unless confirmed by the school; do not infer a school closure from a festival alone." },
] as const;

export type KnowledgeFeature = { id: string; path: string; title: string; description: string; usage: string; behaviour: string };
export type SiteKnowledge = {
  generatedAt?: string;
  pages?: { path: string; title: string; description: string }[];
  blogs?: { path: string; title: string; category: string; date: string; summary: string; content: string }[];
  features?: KnowledgeFeature[];
};

export function formatWebsiteKnowledge(data: SiteKnowledge = {}): string {
  // The deployed catalog fills gaps even before the website deployment reaches Hostinger.
  const features = new Map<string, KnowledgeFeature>(websiteFeatures.map((feature) => [feature.id, feature]));
  for (const feature of data.features ?? []) features.set(feature.id, feature);
  const pages = (data.pages ?? []).map((p) => `- [${p.title}](${p.path}): ${p.description}`).join("\n");
  const blogs = (data.blogs ?? []).map((b) => `### [${b.title}](${b.path}) (${b.category}, ${b.date})\n${b.summary}\n${b.content}`).join("\n\n");
  const tools = [...features.values()].map((f) => `### [${f.title}](${f.path})\n${f.description}\nHow to use: ${f.usage}\nBehaviour and limits: ${f.behaviour}`).join("\n\n");
  return `===== PUBLIC WEBSITE FEATURES AND CONTROLS =====\n${tools}\n\n===== ALL WEBSITE PAGES (use these exact paths) =====\n${pages}\n\n===== SCHOOL BLOG ARTICLES =====\n${blogs}`;
}

/** Fetch on each question and choose the newest successful release, never a ten-minute cache. */
export async function loadFreshWebsiteKnowledge(urls: string[], fetcher: typeof fetch = fetch): Promise<string> {
  const releases = await Promise.all(urls.map(async (url) => {
    try {
      const response = await fetcher(url, { headers: { "Cache-Control": "no-cache, no-store" }, signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(4000) : undefined });
      if (!response.ok) return null;
      const data = await response.json() as SiteKnowledge;
      if (!data || !Array.isArray(data.pages) || !Array.isArray(data.blogs)) return null;
      return data;
    } catch { return null; }
  }));
  const newest = releases.filter((data): data is SiteKnowledge => data !== null)
    .sort((a, b) => (Date.parse(b.generatedAt ?? "") || 0) - (Date.parse(a.generatedAt ?? "") || 0))[0];
  return formatWebsiteKnowledge(newest);
}