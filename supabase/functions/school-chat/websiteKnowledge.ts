/** Reviewed public feature instructions, shared by website builds and the assistant. Never add private records. */
export const websiteFeatures = [
  {
    id: "kingfisher-guide", path: "/", title: "Kingfisher Website Guide",
    description: "The Kingfisher Website Guide is permanently removed across the website at the owner's request.",
    usage: "There is no resting bird, bird control or automatic idle tour on the current website. No visitor action can activate it.",
    behaviour: "All Kingfisher media assets and unused animation code have been removed. Flight, icon introductions, fishing and resting animations are unavailable. Do not tell visitors to wait 15 seconds or click a bird. Only an explicit future owner request can restore this feature.",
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
    usage: "Authorised staff sign in to design, preview and export. Open Show Presets, then Lunar & Tamil Festivals for the same தமிழ் விழாக்கள் & முக்கிய திருநாட்கள் list as Tamil Panchangam, including year-specific dates, verification labels and date references. Select a dated Tamil festival to load a graphic banner with Tamil greetings and captions. Multiple occurrences remain separate; a year without a matching date does not reuse the previous year's date. Website and social publishing are explicit protected actions. Daily broadcasting follows saved category and India-time settings.", behaviour: "Graphic mode does not require AI artwork; selecting Tamil festivals does not generate artwork or publish automatically. Calculated festival dates are estimates, not official school closures. AI generation is optional and can consume credits. Never expose staff settings or claim a social delivery happened without confirmation." },
  { id: "feedesk", path: "/feedesk", title: "FeeDesk Staff Portal",
    description: "Protected school fee-management portal for authorised staff.",
    usage: "Staff sign in at FeeDesk. Parents use /admissions#fees for school fee payment.", behaviour: "Student details, balances, receipts, payment records and staff identities are private. The public assistant cannot read, approve or change them." },
  { id: "calendar", path: "/calendar", title: "School Calendar and Chennai Panchangam",
    description: "Selected-date events and Chennai/India-time Panchangam, with year-aware festival dates. Panchangam's selected-date festival panel shows only main Tamil traditional celebrations with Tamil names, not global observances; School Calendar retains the complete list. Supplementary Tamil festivals use reviewed 2026–2028 dates where available and independently calculated Chennai sunrise candidates in other years. Vaikuntha Ekadashi: 20 December 2026, none in civil 2027, 8 January and 27 December 2028. Calculated dates are not independently verified or official school holidays, and temple/almanac conventions may differ. Never claim that every festival in every year is officially verified.",
    usage: "Choose a date or month, open the calendar/Panchangam view, or return to Today. Panchangam includes a monthly grid with Gregorian and Tamil dates, sunrise tithi and nakshatra on larger screens; select a day for full details on phones. Below it are the Tamil-only monthly festivals list and twelve June-to-May Academic Year festival cards. Dates in either list select that day's Panchangam. Tamil festivals sections stay open, including when changing dates or reloading; School Calendar keeps its existing complete collapsible list.", behaviour: "Future recurring schedules are provisional unless confirmed by the school; do not infer a school closure from a festival alone." },
  { id: "animated-presentation", path: "/animated-presentation", title: "Presentation Tour",
    description: "An eight-slide animated English introduction for parents to Nethaji Vidhyalayam in Kovilambakkam, Chennai. In order: Welcome; Our story; Nursery early years; Primary years; Beyond the classroom; Values and family partnership; Admissions and campus visits; Parent Q&A — What would you like to know?",
    usage: "Open /animated-presentation directly, or choose Presentation Tour beside Watch Our School Tour on the homepage, beside Parents Photo Gallery, beside Join Our Team on Career, or after YouTube in the footer. Navigate with Previous/Next, the eight progress buttons, horizontal touch swipes, or Arrow/Page keys. Home goes to slide 1 and End to slide 8. Open /animated-presentation?slide=8 for Parent Q&A. Use Fullscreen or F, Notes or N for optional speaker notes (hidden by default), and Back to home to leave. Slide 7 has Explore admissions (/admissions) and Plan your visit (/contact). Slide 8 invites questions about settling in during the first week, teacher progress updates and what to bring for admission; individual concerns can have a private follow-up with a teacher or the office.",
    behaviour: "This is an interactive slide deck, not the separate six-video Watch Our School Tour viewer. Slides do not auto-advance and the selected slide stays in the URL. Reduced-motion preferences are respected. Opening the tour does not submit an admission enquiry or book a visit. Do not invent an admission document checklist; ask parents to confirm current requirements with the school office.",
  },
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
  for (const feature of data.features ?? []) {
    // A prior frontend release must not reactivate guidance for the retired bird.
    if (feature.id !== "kingfisher-guide") features.set(feature.id, feature);
  }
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