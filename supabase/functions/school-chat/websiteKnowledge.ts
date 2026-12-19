/** Reviewed public feature instructions, shared by website builds and the assistant. Never add private records. */
export const websiteFeatures = [
  {
    id: "kingfisher-guide", path: "/", title: "Kingfisher Website Guide",
    description: "The blue-and-orange animated kingfisher is the website's interactive tour guide, not a school pet or wildlife video.",
    usage: "Click the circular resting bird at the bottom-left to start its full website tour. It can also start after 15 seconds of inactivity. Click the flying bird to let it fly back and rest. It finishes by flying to its resting ring and sitting gently; click again to restart.",
    behaviour: "It introduces only important school destinations, especially Nethaji AI Assistant and Apply for Admission, with beak touches and compact labels without activating them. Video fullscreen, playback controls, carousel arrows and incidental buttons are excluded. Flight and turning anatomy has been repaired to remove duplicate exposed feet without copying a torso or legs between frames; fishing sprites and timing are still awaiting separate owner-guided repair and must not be described as visually validated. Flight frames share fixed eye and beak landmarks, using one photorealistic generated bird with twelve forward wingbeat frames and steady, position-locked hovering, with no cruise rocking. It visits rows from top to bottom, alternating left-to-right and right-to-left, completing a row before moving down. Scrolling follows the bird. Five phases use nine animation states: resting, takeoff, flying, turning left, turning right, hovering, diving, fish catch and landing. All active resting, launch, flight, turn and hunting poses share one photographic-style source sheet; twelve-frame two-wing flight and eight-frame turns preserve the blue-and-orange appearance; hunting sprites are normalized by chest and head proportions, not wing span. The resting bird fills its white circle with tightly framed consistent-size artwork, slow six-second idle pacing, gentle breathing and softly blended head movements and grooming, with brief closed-eye blinks; launch opens the wings and landing brakes before feet touch down. It occasionally perches with coral-orange feet on suitable controls and makes smooth edge swoops. It hunts at the actual page bottom in seven ordered stages: horizontal search flight, head-down turn, direct beak-first vertical dive without a spiral, water entry, beak fish catch, fast upward takeoff and spread-wing flight carrying the fish. The fish stays visible through takeoff and carrying flight, then one ordered gulp and shake lead directly to a gentle footer-ring landing and rest, without climbing back to the header or repeating the hunt. Images are AI-generated photorealistic poses from a 4800×3584 source sheet, not authentic wildlife footage or a literal 4K video; optimized individual frames are 296×296 and do not each contain 4K detail. It respects reduced motion, active forms, dialogs and playing media. Sizes adapt for desktop, tablet and phone; start/rest controls are unchanged.",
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
    description: "Selected-date events and Chennai/India-time Panchangam, with year-aware festival dates.",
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