export interface CelebrationTheme {
  id: string;
  name: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  pillBg: string;
  pillText: string;
}

export interface CelebrationDraft {
  presetId: string;
  themeId: string;
  title: string;
  subtitle: string;
  greeting: string;
  eventDate: string;
  eventTime: string;
  location: string;
  captionEn: string;
  captionTa: string;
}

export type BannerFormatId = "square" | "story" | "landscape";

export interface BannerFormat {
  id: BannerFormatId;
  label: string;
  hint: string;
  width: number;
  height: number;
}

export const SCHOOL_BRAND = {
  name: "NETHAJI VIDHYALAYAM",
  subname: "NURSERY AND PRIMARY SCHOOL",
  address: "5/325, Rajiv Nagar, S.Kolathur Main Road, Kovilambakkam, Chennai – 600129",
  phones: "+91 9841594945 / +91 6380967675",
  website: "nethajividhyalayam.org",
  emblemPath: "/pwa-512x512.png",
} as const;

export const BANNER_FORMATS: BannerFormat[] = [
  { id: "square", label: "Square (1:1)", hint: "Instagram & Facebook", width: 1080, height: 1080 },
  { id: "story", label: "Story (9:16)", hint: "WhatsApp & Insta Story", width: 1080, height: 1920 },
  { id: "landscape", label: "Banner (16:9)", hint: "Website & YouTube", width: 1600, height: 900 },
];

export const CELEBRATION_THEMES: CelebrationTheme[] = [
  {
    id: "royal-gold",
    name: "Royal Navy & Gold",
    bgStart: "#0f294a",
    bgEnd: "#1e4473",
    accent: "#f4b942",
    border: "#f4b942",
    textPrimary: "#ffffff",
    textSecondary: "#dbeafe",
    pillBg: "#f4b942",
    pillText: "#0f294a",
  },
  {
    id: "saffron-maroon",
    name: "Festive Saffron & Maroon",
    bgStart: "#5c1322",
    bgEnd: "#8f241e",
    accent: "#fbbf24",
    border: "#fcd34d",
    textPrimary: "#fffbeb",
    textSecondary: "#fde68a",
    pillBg: "#fbbf24",
    pillText: "#5c1322",
  },
  {
    id: "pongal-harvest",
    name: "Harvest Emerald & Gold",
    bgStart: "#0f4232",
    bgEnd: "#1b6b4d",
    accent: "#facc15",
    border: "#fde047",
    textPrimary: "#ffffff",
    textSecondary: "#d1fae5",
    pillBg: "#facc15",
    pillText: "#0f4232",
  },
  {
    id: "patriotic-tri",
    name: "Patriotic Tricolour",
    bgStart: "#132a4f",
    bgEnd: "#14532d",
    accent: "#fb923c",
    border: "#fdba74",
    textPrimary: "#ffffff",
    textSecondary: "#e2e8f0",
    pillBg: "#fb923c",
    pillText: "#132a4f",
  },
  {
    id: "lotus-crimson",
    name: "Warm Temple Crimson",
    bgStart: "#6b1535",
    bgEnd: "#9d174d",
    accent: "#fde047",
    border: "#f9a8d4",
    textPrimary: "#ffffff",
    textSecondary: "#fce7f3",
    pillBg: "#fde047",
    pillText: "#6b1535",
  },
];

export interface CelebrationPreset {
  id: string;
  label: string;
  themeId: string;
  title: string;
  subtitle: string;
  greeting: string;
  eventDate: string;
  eventTime: string;
  location: string;
  tamilGreeting: string;
  hashtags: string;
}

export const CELEBRATION_PRESETS: CelebrationPreset[] = [
  {
    id: "pongal",
    label: "Pongal",
    themeId: "pongal-harvest",
    title: "Happy Pongal",
    subtitle: "Thai Pongal Harvest Celebration",
    greeting: "Wishing our students, parents, and families abundant joy, good health, and prosperity this harvest season.",
    eventDate: "January 14",
    eventTime: "9:00 AM – 12:00 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய தை பொங்கல் நல்வாழ்த்துக்கள்! நம் மாணவர்களும் குடும்பத்தினரும் நலமும் வளமும் பெற்று வாழ நேதாஜி வித்யாலயம் வாழ்த்துகிறது.",
    hashtags: "#HappyPongal #ThaiPongal #NethajiVidhyalayam #Kovilambakkam #ChennaiSchools",
  },
  {
    id: "republic-day",
    label: "Republic Day",
    themeId: "patriotic-tri",
    title: "Happy Republic Day",
    subtitle: "Flag Hoisting & Cultural Tribute",
    greeting: "Saluting the spirit of unity, discipline, and pride in our nation with our young citizens of tomorrow.",
    eventDate: "January 26",
    eventTime: "8:30 AM – 10:30 AM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய குடியரசு தின நல்வாழ்த்துக்கள்! தேசப்பற்றும் ஒற்றுமையும் ஓங்கட்டும்.",
    hashtags: "#RepublicDay #JaiHind #NethajiVidhyalayam #KovilambakkamSchool",
  },
  {
    id: "krishna-jayanthi",
    label: "Krishna Jayanthi",
    themeId: "saffron-maroon",
    title: "Happy Krishna Jayanthi",
    subtitle: "Gokulashtami Celebration",
    greeting: "May the blessings of Lord Krishna fill every child's life with wisdom, joy, and playful innocence.",
    eventDate: "August / September",
    eventTime: "9:30 AM – 12:30 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய ஸ்ரீ கிருஷ்ண ஜெயந்தி நல்வாழ்த்துக்கள்! குழந்தைகளின் வாழ்வில் மகிழ்ச்சியும் நலமும் பெருகட்டும்.",
    hashtags: "#KrishnaJayanthi #Gokulashtami #NethajiVidhyalayam #ValuesDrivenLearning",
  },
  {
    id: "independence-day",
    label: "Independence Day",
    themeId: "patriotic-tri",
    title: "Happy Independence Day",
    subtitle: "Celebrating Freedom & Unity",
    greeting: "Honouring our freedom fighters and inspiring young minds to build an Active Child – Active Bharat.",
    eventDate: "August 15",
    eventTime: "8:30 AM – 10:30 AM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய சுதந்திர தின நல்வாழ்த்துக்கள்! பாரத நாட்டின் பெருமை ஓங்கட்டும்.",
    hashtags: "#IndependenceDay #ActiveChildActiveBharat #NethajiVidhyalayam #Chennai",
  },
  {
    id: "navratri",
    label: "Navratri & Vijayadashami",
    themeId: "lotus-crimson",
    title: "Happy Vijayadashami",
    subtitle: "Saraswati Puja & Vidyarambham",
    greeting: "Seeking the blessings of Goddess Saraswati for knowledge, creativity, and bright beginnings for every learner.",
    eventDate: "October",
    eventTime: "9:00 AM – 12:00 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய ஆயுத பூஜை மற்றும் விஜயதசமி நல்வாழ்த்துக்கள்! கல்வி, கலை மற்றும் ஞானம் சிறக்கட்டும்.",
    hashtags: "#Vijayadashami #SaraswatiPuja #Vidyarambham #NethajiVidhyalayam",
  },
  {
    id: "deepavali",
    label: "Deepavali",
    themeId: "saffron-maroon",
    title: "Happy Deepavali",
    subtitle: "Festival of Lights & Joy",
    greeting: "May the light of knowledge brighten every home with peace, health, and happiness.",
    eventDate: "October / November",
    eventTime: "Warm Festive Wishes",
    location: "Nethaji Vidhyalayam Family",
    tamilGreeting: "அனைவருக்கும் இனிய தீபாவளி திருநாள் நல்வாழ்த்துக்கள்! ஒளியும் மகிழ்ச்சியும் இல்லந்தோறும் நிறையட்டும்.",
    hashtags: "#HappyDeepavali #FestivalOfLights #NethajiVidhyalayam #Kovilambakkam",
  },
  {
    id: "pushya-nakshatra",
    label: "Pushya Nakshatra",
    themeId: "saffron-maroon",
    title: "Swarnaprashan Programme",
    subtitle: "Monthly Pushya Nakshatra Wellness",
    greeting: "Join the Movement for a Healthy Bharat — traditional child wellness awareness inspired by Active Child – Active Bharat.",
    eventDate: "Upcoming Pushya Nakshatra",
    eventTime: "9:00 AM – 11:30 AM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "பூச நட்சத்திர ஸ்வர்ணபிராசன நலவாழ்வு நிகழ்வு – ஆரோக்கியமான பாரதத்திற்கான இயக்கத்தில் இணைந்திடுங்கள்.",
    hashtags: "#Swarnaprashan #PushyaNakshatra #ActiveChildActiveBharat #NethajiVidhyalayam",
  },
  {
    id: "annual-day",
    label: "Annual Day",
    themeId: "royal-gold",
    title: "Annual Day Celebration",
    subtitle: "Showcasing Young Talents & Excellence",
    greeting: "Cordially inviting parents and well-wishers to celebrate our students' cultural performances and achievements.",
    eventDate: "March 2026",
    eventTime: "9:30 AM – 3:30 PM",
    location: "School Auditorium, Kovilambakkam",
    tamilGreeting: "நேதாஜி வித்யாலயம் ஆண்டு விழாவிற்கு பெற்றோர்கள் மற்றும் நலம் விரும்பிகள் அனைவரையும் அன்புடன் வரவேற்கிறோம்.",
    hashtags: "#AnnualDay #NethajiVidhyalayam #StudentTalent #KovilambakkamSchool",
  },
  {
    id: "sports-day",
    label: "Sports Day",
    themeId: "pongal-harvest",
    title: "Annual Sports Day",
    subtitle: "Energy, Teamwork & Fair Play",
    greeting: "Cheering our young athletes as they shine on the field with spirit, discipline, and joyful energy.",
    eventDate: "February 2026",
    eventTime: "8:30 AM – 1:30 PM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "நேதாஜி வித்யாலயம் விளையாட்டு விழா – மாணவர்களின் திறமையும் ஒற்றுமையும் ஒளிரும் திருநாள்!",
    hashtags: "#SportsDay #ActiveChild #NethajiVidhyalayam #Kovilambakkam",
  },
  {
    id: "admissions-open",
    label: "Admissions Open",
    themeId: "royal-gold",
    title: "Admissions Open 2026–27",
    subtitle: "Pre-KG, LKG, UKG & Classes I to V",
    greeting: "Values-driven English medium learning, safe campus, and dedicated van facility in Kovilambakkam, Chennai.",
    eventDate: "Now Open",
    eventTime: "Mon – Sat | 8:50 AM – 3:30 PM",
    location: "5/325 Rajiv Nagar, Kovilambakkam",
    tamilGreeting: "2026–27 கல்வியாண்டிற்கான மாணவர் சேர்க்கை நடைபெறுகிறது (Pre-KG முதல் 5-ஆம் வகுப்பு வரை). இன்றே அணுகுங்கள்!",
    hashtags: "#AdmissionsOpen2026 #BestSchoolKovilambakkam #NethajiVidhyalayam #ChennaiSchools",
  },
];

export function getThemeById(themeId: string): CelebrationTheme {
  return CELEBRATION_THEMES.find((t) => t.id === themeId) ?? CELEBRATION_THEMES[0]!;
}

export function buildCelebrationCaptions(preset: Pick<CelebrationPreset, "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location" | "tamilGreeting" | "hashtags">) {
  const schedule = [preset.eventDate, preset.eventTime, preset.location].filter((v) => v.trim()).join(" • ");
  const captionEn = [
    `✨ ${preset.title} — ${SCHOOL_BRAND.name}`,
    preset.subtitle ? `🎉 ${preset.subtitle}` : "",
    "",
    preset.greeting,
    schedule ? `\n📅 ${schedule}` : "",
    "",
    `📍 ${SCHOOL_BRAND.address}`,
    `📞 ${SCHOOL_BRAND.phones}`,
    `🌐 https://${SCHOOL_BRAND.website}`,
    "",
    preset.hashtags,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  const captionTa = [
    `✨ ${preset.title} — நேதாஜி வித்யாலயம்`,
    "",
    preset.tamilGreeting,
    schedule ? `\n📅 ${schedule}` : "",
    "",
    `📍 5/325, ராஜீவ் நகர், கோவிலம்பாக்கம், சென்னை – 600129`,
    `📞 ${SCHOOL_BRAND.phones}`,
    `🌐 https://${SCHOOL_BRAND.website}`,
    "",
    preset.hashtags,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  return { captionEn, captionTa };
}

export function draftFromPreset(presetId: string): CelebrationDraft {
  const preset = CELEBRATION_PRESETS.find((p) => p.id === presetId) ?? CELEBRATION_PRESETS[0]!;
  const { captionEn, captionTa } = buildCelebrationCaptions(preset);
  return {
    presetId: preset.id,
    themeId: preset.themeId,
    title: preset.title,
    subtitle: preset.subtitle,
    greeting: preset.greeting,
    eventDate: preset.eventDate,
    eventTime: preset.eventTime,
    location: preset.location,
    captionEn,
    captionTa,
  };
}

export function validateCelebrationDraft(draft: Pick<CelebrationDraft, "title" | "greeting">): string | null {
  if (!draft.title.trim()) return "Please enter a celebration title.";
  if (draft.title.trim().length > 100) return "Celebration title must be 100 characters or fewer.";
  if (!draft.greeting.trim()) return "Please enter a short greeting or message.";
  if (draft.greeting.trim().length > 400) return "Greeting message must be 400 characters or fewer.";
  return null;
}