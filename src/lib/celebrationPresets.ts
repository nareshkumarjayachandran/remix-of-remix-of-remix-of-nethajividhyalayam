import { festivalDateForYear, festivalDateLabel, FESTIVAL_DEFINITIONS } from '../../supabase/functions/_shared/festivalDates';
import {
  BANNER_FONTS,
  BANNER_FONT_GROUPS,
  type BannerFontCategory,
  type BannerFontId,
  type BannerFontOption,
} from "./bannerFonts";

export { BANNER_FONTS, BANNER_FONT_GROUPS };
export type { BannerFontCategory, BannerFontId, BannerFontOption };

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

export interface CustomBannerTheme {
  bgStart: string;
  bgEnd: string;
  accent: string;
}

export const DEFAULT_CUSTOM_3D_THEME: CustomBannerTheme = {
  bgStart: "#1e1b4b",
  bgEnd: "#0f766e",
  accent: "#fbbf24",
};

export const CUSTOM_3D_THEME_PRESETS: { label: string; theme: CustomBannerTheme }[] = [
  { label: "Royal Indigo & Teal", theme: { bgStart: "#1e1b4b", bgEnd: "#0f766e", accent: "#fbbf24" } },
  { label: "Sunset Saffron & Plum", theme: { bgStart: "#7c2d12", bgEnd: "#581c87", accent: "#fde047" } },
  { label: "Emerald & Sapphire", theme: { bgStart: "#064e3b", bgEnd: "#1d4ed8", accent: "#facc15" } },
  { label: "Crimson & Gold", theme: { bgStart: "#881337", bgEnd: "#9a3412", accent: "#fde047" } },
];

export type BannerSegmentId =
  | "logo"
  | "schoolName"
  | "title"
  | "titleOccasion"
  | "subtitle"
  | "greeting"
  | "eventMeta"
  | "dateBadge"
  | "footer";

export type DecorativeLineStyle = "solid" | "dashed" | "dotted" | "glow";

export interface BannerDecorativeLine {
  id: string;
  x: number;
  y: number;
  width: number;
  thickness: number;
  style?: DecorativeLineStyle;
  color?: string;
}

export type BannerSelectionId = BannerSegmentId | `line:${string}`;

export function isLineSelection(id: BannerSelectionId): id is `line:${string}` {
  return id.startsWith("line:");
}

export function lineIdFromSelection(id: `line:${string}`): string {
  return id.slice(5);
}

export const DEFAULT_DIVIDER_LINE: BannerDecorativeLine = {
  id: "default-divider",
  x: 0,
  y: -40,
  width: 30,
  thickness: 2,
  style: "solid",
};

export interface SegmentOffset {
  x: number;
  y: number;
}

export type BannerSegmentOffsets = Partial<Record<BannerSegmentId, SegmentOffset>>;
export type HiddenBannerSegments = Partial<Record<BannerSegmentId, boolean>>;
export type PosterLayoutId = "classic" | "editorial";

export interface CelebrationDraft {
  presetId: string;
  themeId: string;
  customTheme?: CustomBannerTheme;
  posterLayout?: PosterLayoutId;
  editorialStyle?: import("./editorialStyles").EditorialStyleId;
  editorialFlourish?: boolean;
  editorialPoetic?: boolean;
  editorialDateStamp?: boolean;
  title: string;
  subtitle: string;
  greeting: string;
  eventDate: string;
  eventTime: string;
  location: string;
  showEventDetails?: boolean;
  showDateBadge?: boolean;
  dateBadgeScale?: number;
  dateBadgeBackground?: string;
  dateBadgeDayColor?: string;
  artworkMode?: "ai" | "upload" | "graphic";
  photoAlreadyBranded?: boolean;
  schoolNameText?: string;
  schoolSubnameText?: string;
  footerContactText?: string;
  footerAddressText?: string;
  captionEn: string;
  captionTa: string;
  aiPrompt: string;
  backgroundImageUrl?: string;
  photoZoom?: number;
  photoOffsetX?: number;
  photoOffsetY?: number;
  logoScale?: number;
  fontFamily?: BannerFontId;
  titleColor?: string;
  subtitleColor?: string;
  greetingColor?: string;
  titleScale?: number;
  occasionScale?: number;
  subtitleScale?: number;
  greetingScale?: number;
  schoolNameScale?: number;
  eventMetaScale?: number;
  footerScale?: number;
  segmentOffsets?: BannerSegmentOffsets;
  hiddenSegments?: HiddenBannerSegments;
  decorativeLines?: BannerDecorativeLine[];
}

export function resolveBannerHiddenSegments(draft: Pick<CelebrationDraft, "hiddenSegments" | "photoAlreadyBranded" | "artworkMode" | "backgroundImageUrl">): HiddenBannerSegments {
  const hidden = draft.hiddenSegments ?? {};
  if (!draft.photoAlreadyBranded || draft.artworkMode !== "upload" || !draft.backgroundImageUrl?.trim()) return hidden;
  return { ...hidden, logo: true, schoolName: true, title: true, titleOccasion: true };
}

export const BANNER_COLOR_SWATCHES = [
  { label: "White", hex: "#ffffff" },
  { label: "Royal Gold", hex: "#f4b942" },
  { label: "Saffron", hex: "#ff7a00" },
  { label: "Sunshine", hex: "#fde047" },
  { label: "Emerald", hex: "#34d399" },
  { label: "Sky Blue", hex: "#38bdf8" },
  { label: "Rose", hex: "#f43f5e" },
  { label: "Royal Navy", hex: "#0f294a" },
] as const;

export type CelebrationCategory = "global" | "leaders" | "festivals";
export type CelebrationFilterCategory = "all" | "lunar" | "campus" | CelebrationCategory;

export const CELEBRATION_CATEGORIES: { id: CelebrationFilterCategory; label: string }[] = [
  { id: "all", label: "All Occasions" },
  { id: "lunar", label: "🌙 Lunar & Tamil Festivals" },
  { id: "global", label: "Student & Global Days" },
  { id: "leaders", label: "Freedom Fighters & Icons" },
  { id: "campus", label: "Campus & National Events" },
];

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
  primaryPhone: "+91 9841594945",
  email: "nethajividhyalayam@gmail.com",
  website: "nethajividhyalayam.org",
  websiteDisplay: "www.nethajividhyalayam.org",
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
  {
    id: "royal-indigo-teal",
    name: "Royal Indigo & Teal",
    bgStart: "#1e1b4b",
    bgEnd: "#0f766e",
    accent: "#fbbf24",
    border: "#fbbf24",
    textPrimary: "#ffffff",
    textSecondary: "#e0e7ff",
    pillBg: "#fbbf24",
    pillText: "#1e1b4b",
  },
  {
    id: "sunset-saffron-plum",
    name: "Sunset Saffron & Plum",
    bgStart: "#7c2d12",
    bgEnd: "#581c87",
    accent: "#fde047",
    border: "#fde047",
    textPrimary: "#ffffff",
    textSecondary: "#ffedd5",
    pillBg: "#fde047",
    pillText: "#581c87",
  },
  {
    id: "emerald-sapphire",
    name: "Emerald & Sapphire",
    bgStart: "#064e3b",
    bgEnd: "#1d4ed8",
    accent: "#facc15",
    border: "#facc15",
    textPrimary: "#ffffff",
    textSecondary: "#d1fae5",
    pillBg: "#facc15",
    pillText: "#064e3b",
  },
  {
    id: "crimson-gold",
    name: "Crimson & Gold",
    bgStart: "#881337",
    bgEnd: "#9a3412",
    accent: "#fde047",
    border: "#fde047",
    textPrimary: "#ffffff",
    textSecondary: "#ffe4e6",
    pillBg: "#fde047",
    pillText: "#881337",
  },
];

export interface CelebrationPreset {
  id: string;
  label: string;
  category: CelebrationCategory;
  themeId: string;
  title: string;
  subtitle: string;
  greeting: string;
  eventDate: string;
  eventTime: string;
  location: string;
  tamilGreeting: string;
  hashtags: string;
  aiPrompt: string;
}

export const CELEBRATION_PRESETS: CelebrationPreset[] = [
  {
    id: "international-yoga-day",
    label: "International Yoga Day",
    category: "global",
    themeId: "saffron-maroon",
    title: "International Yoga Day",
    subtitle: "Healthy Body, Calm & Focused Mind",
    greeting: "Nurturing balance, mindfulness, and lifelong wellness in every young learner at Nethaji Vidhyalayam.",
    eventDate: "June 21",
    eventTime: "8:30 AM – 10:00 AM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய சர்வதேச யோகா தின நல்வாழ்த்துக்கள்! ஆரோக்கியமான உடலும் அமைதியான மனமும் ஒவ்வொரு மாணவருக்கும் வளரட்டும்.",
    hashtags: "#InternationalYogaDay #YogaForKids #ActiveChildActiveBharat #NethajiVidhyalayam #ChennaiSchools",
    aiPrompt: "Warm sunrise photograph of cheerful Indian primary school children sitting cross-legged on colourful yoga mats in a sunlit green school courtyard, practising peaceful meditation and tree pose, warm golden light, soft blurred trees in background.",
  },
  {
    id: "international-chess-day",
    label: "International Chess Day",
    category: "global",
    themeId: "royal-gold",
    title: "International Chess Day",
    subtitle: "Building Sharp Minds & Strategy",
    greeting: "Every move teaches patience, focus, and creative thinking — celebrating our young chess champions!",
    eventDate: "July 20",
    eventTime: "10:00 AM – 12:30 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "சர்வதேச சதுரங்க தின நல்வாழ்த்துக்கள்! சிந்தனைத் திறனும் கவனமும் வளர்க்கும் சதுரங்க விளையாட்டை மாணவர்கள் மகிழ்வுடன் கற்கின்றனர்.",
    hashtags: "#InternationalChessDay #ChessInSchools #YoungMinds #NethajiVidhyalayam #Kovilambakkam",
    aiPrompt: "Editorial school photograph of two focused and smiling Indian primary school students sitting across a wooden table playing chess together in a bright classroom, shallow depth of field focusing on the chess pieces and their thoughtful expressions.",
  },
  {
    id: "friendship-day",
    label: "Friendship Day",
    category: "global",
    themeId: "saffron-maroon",
    title: "Happy Friendship Day",
    subtitle: "Kindness, Sharing & Lifelong Bonds",
    greeting: "Celebrating the purest friendships, joyful smiles, and caring hearts that make school days unforgettable.",
    eventDate: "First Sunday of August",
    eventTime: "Campus Celebration",
    location: "Nethaji Vidhyalayam Family",
    tamilGreeting: "அனைவருக்கும் இனிய நட்பு தின நல்வாழ்த்துக்கள்! அன்பும் பகிர்வும் நிறைந்த பள்ளிப் பருவ நட்பு என்றும் நிலைக்கட்டும்.",
    hashtags: "#HappyFriendshipDay #SchoolFriends #JoyfulLearning #NethajiVidhyalayam #Chennai",
    aiPrompt: "Warm outdoor candid photograph of four joyful Indian primary school children standing arm-in-arm laughing together on a sunlit leafy school campus lawn, natural golden sunlight and vibrant joyful expressions.",
  },
  {
    id: "place-to-shine",
    label: "Every Child Shines",
    category: "global",
    themeId: "saffron-maroon",
    title: "Every Child Deserves a Place to Shine",
    subtitle: "Values-Driven Nursery & Primary Education",
    greeting: "Confident voices, curious minds, and caring teachers guiding Pre-KG to Class V learners every single day.",
    eventDate: "Admissions Open 2026–27",
    eventTime: "Mon – Sat | 8:50 AM – 3:30 PM",
    location: "Kovilambakkam, Chennai",
    tamilGreeting: "ஒவ்வொரு குழந்தையும் ஒளிர ஒரு சிறந்த பள்ளி! ஒழுக்கம், ஆங்கிலத் திறன் மற்றும் அன்பான வழிகாட்டுதலுடன் நேதாஜி வித்யாலயம்.",
    hashtags: "#EveryChildShines #NethajiVidhyalayam #BestSchoolKovilambakkam #AdmissionsOpen #ChennaiSchools",
    aiPrompt: "Bright uplifting classroom photograph of enthusiastic Indian primary school children raising their hands eagerly with big smiles while participating in class, warm sunlit classroom with colourful educational charts softly blurred behind.",
  },
  {
    id: "teachers-day",
    label: "Teachers' Day",
    category: "global",
    themeId: "royal-gold",
    title: "Happy Teachers' Day",
    subtitle: "Honouring Our Guiding Lights",
    greeting: "Thanking our dedicated teachers who inspire curiosity, discipline, and kindness in every child.",
    eventDate: "September 5",
    eventTime: "9:30 AM – 12:30 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய ஆசிரியர் தின நல்வாழ்த்துக்கள்! மாணவர்களின் எதிர்காலத்தை ஒளிரச் செய்யும் ஆசிரியர்களுக்கு நெஞ்சார்ந்த நன்றி.",
    hashtags: "#HappyTeachersDay #DrRadhakrishnan #NethajiVidhyalayam #ThankYouTeachers",
    aiPrompt: "Heartwarming sunlit classroom photograph of a kind Indian school teacher smiling warmly while helping young primary school students read a picture book together at a wooden desk.",
  },
  {
    id: "childrens-day",
    label: "Children's Day",
    category: "global",
    themeId: "lotus-crimson",
    title: "Happy Children's Day",
    subtitle: "Celebrating Innocence, Joy & Wonder",
    greeting: "Wishing our little stars a day filled with laughter, creativity, and big dreams for a bright tomorrow!",
    eventDate: "November 14",
    eventTime: "9:00 AM – 1:00 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய குழந்தைகள் தின நல்வாழ்த்துக்கள்! ஒவ்வொரு குழந்தையின் கனவும் மகிழ்ச்சியும் சிறக்கட்டும்.",
    hashtags: "#HappyChildrensDay #LittleStars #NethajiVidhyalayam #KovilambakkamSchool",
    aiPrompt: "Joyful festive school photograph of smiling Indian primary school children holding colourful paper crafts and red roses in a brightly decorated sunlit school courtyard, vibrant happy mood.",
  },
  {
    id: "science-day",
    label: "National Science Day",
    category: "global",
    themeId: "royal-gold",
    title: "National Science Day",
    subtitle: "Sparking Curiosity & Young Innovators",
    greeting: "Honouring Sir C.V. Raman and encouraging every student to ask why, explore, and discover.",
    eventDate: "February 28",
    eventTime: "9:30 AM – 12:30 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "தேசிய அறிவியல் தின நல்வாழ்த்துக்கள்! மாணவர்களின் ஆராய்ச்சி மனப்பான்மையும் படைப்பாற்றலும் வளரட்டும்.",
    hashtags: "#NationalScienceDay #CVRaman #YoungScientists #NethajiVidhyalayam",
    aiPrompt: "Engaging editorial photograph of curious Indian primary school children smiling with wonder as they observe a safe colourful solar system model and magnifying glass experiment on a bright classroom table.",
  },
  {
    id: "environment-day",
    label: "World Environment Day",
    category: "global",
    themeId: "pongal-harvest",
    title: "World Environment Day",
    subtitle: "Plant a Sapling, Protect Our Earth",
    greeting: "Teaching our young soil protectors to care for trees, water, and a cleaner, greener planet.",
    eventDate: "June 5",
    eventTime: "9:00 AM – 11:00 AM",
    location: "School Garden, Kovilambakkam",
    tamilGreeting: "உலக சுற்றுச்சூழல் தின நல்வாழ்த்துக்கள்! மரம் நடுவோம், பசுமையான பூமியை அடுத்த தலைமுறைக்குப் பாதுகாப்போம்.",
    hashtags: "#WorldEnvironmentDay #GoGreen #YoungEcoWarriors #NethajiVidhyalayam",
    aiPrompt: "Fresh morning outdoor photograph of happy Indian primary school children gently planting a small green sapling in rich soil together in a lush school garden, dappled sunlight through leaves.",
  },
  {
    id: "netaji-jayanti",
    label: "Netaji Jayanti",
    category: "leaders",
    themeId: "patriotic-tri",
    title: "Netaji Subhas Chandra Bose Jayanti",
    subtitle: "Parakram Diwas — Courage & Patriotism",
    greeting: "Remembering the fearless spirit, discipline, and selfless patriotism of Netaji Subhas Chandra Bose.",
    eventDate: "January 23",
    eventTime: "9:00 AM Tribute",
    location: "Nethaji Vidhyalayam, Kovilambakkam",
    tamilGreeting: "வீரத் தலைவர் நேதாஜி சுபாஷ் சந்திர போஸ் பிறந்தநாள் (பராக்கிரம தினம்) நல்வாழ்த்துக்கள்! துணிவும் தேசப்பற்றும் மாணவர்களிடம் வளரட்டும்.",
    hashtags: "#NetajiJayanti #ParakramDiwas #SubhasChandraBose #NethajiVidhyalayam #JaiHind",
    aiPrompt: "Dignified warm fine-art oil-painting style tribute portrait of Netaji Subhas Chandra Bose in crisp olive uniform and round spectacles, soft Indian saffron-white-green sunrise aura in the background, respectful ceremonial mood.",
  },
  {
    id: "gandhi-jayanti",
    label: "Gandhi Jayanti",
    category: "leaders",
    themeId: "patriotic-tri",
    title: "Mahatma Gandhi Jayanti",
    subtitle: "Truth, Peace & Simplicity",
    greeting: "Honouring the Father of our Nation and inspiring children to walk the path of honesty, kindness, and service.",
    eventDate: "October 2",
    eventTime: "Morning Assembly Tribute",
    location: "Nethaji Vidhyalayam, Kovilambakkam",
    tamilGreeting: "மகாத்மா காந்தி ஜெயந்தி நல்வாழ்த்துக்கள்! சத்தியம், அகிம்சை மற்றும் எளிமையின் பாதையில் மாணவர்கள் நடைபோடட்டும்.",
    hashtags: "#GandhiJayanti #MahatmaGandhi #TruthAndPeace #NethajiVidhyalayam",
    aiPrompt: "Warm serene watercolour and fine-art illustration of a traditional wooden spinning wheel charkha, white khadi cloth, fresh jasmine blossoms, and golden morning sunbeams symbolizing peace and Mahatma Gandhi's ideals.",
  },
  {
    id: "vivekananda-jayanti",
    label: "Swami Vivekananda Jayanti",
    category: "leaders",
    themeId: "saffron-maroon",
    title: "Swami Vivekananda Jayanti",
    subtitle: "National Youth Day — Arise, Awake!",
    greeting: "Remembering Swami Vivekananda's timeless call for strength, character, and fearless self-confidence.",
    eventDate: "January 12",
    eventTime: "Morning Assembly Tribute",
    location: "Nethaji Vidhyalayam, Kovilambakkam",
    tamilGreeting: "சுவாமி விவேகானந்தர் பிறந்தநாள் மற்றும் தேசிய இளைஞர் தின நல்வாழ்த்துக்கள்! எழுமின், விழிமின், இலக்கை அடையும் வரை நில்லாதீர்.",
    hashtags: "#SwamiVivekananda #NationalYouthDay #AriseAwake #NethajiVidhyalayam",
    aiPrompt: "Inspiring warm painterly tribute artwork of Swami Vivekananda in traditional saffron turban and robe with calm radiant eyes, golden rising sun over serene ocean waves like Kanyakumari in the soft background.",
  },
  {
    id: "bharathiyar-jayanti",
    label: "Bharathiyar Jayanti",
    category: "leaders",
    themeId: "saffron-maroon",
    title: "Mahakavi Bharathiyar Jayanti",
    subtitle: "Courageous Poetry & Tamil Pride",
    greeting: "Celebrating the visionary Tamil poet who taught children to be fearless, compassionate, and proud of our heritage.",
    eventDate: "December 11",
    eventTime: "Tamil Literary Tribute",
    location: "Nethaji Vidhyalayam, Kovilambakkam",
    tamilGreeting: "மகாகவி பாரதியார் பிறந்தநாள் நல்வாழ்த்துக்கள்! அச்சமில்லை அச்சமில்லை என்ற துணிவும் தமிழ்ப் பற்றும் மாணவர்களிடம் ஓங்கட்டும்.",
    hashtags: "#BharathiyarJayanti #MahakaviBharathiyar #TamilHeritage #NethajiVidhyalayam",
    aiPrompt: "Respectful classical warm fine-art portrait tribute of Tamil poet Mahakavi Subramania Bharathiyar wearing his iconic white turban and dark coat with a gentle inspiring gaze, warm parchment and golden lamp glow behind.",
  },
  {
    id: "pongal",
    label: "Pongal",
    category: "festivals",
    themeId: "pongal-harvest",
    title: "Happy Pongal",
    subtitle: "Thai Pongal Harvest Celebration",
    greeting: "Wishing our students, parents, and families abundant joy, good health, and prosperity this harvest season.",
    eventDate: "January 14",
    eventTime: "9:00 AM – 12:00 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய தை பொங்கல் நல்வாழ்த்துக்கள்! நம் மாணவர்களும் குடும்பத்தினரும் நலமும் வளமும் பெற்று வாழ நேதாஜி வித்யாலயம் வாழ்த்துகிறது.",
    hashtags: "#HappyPongal #ThaiPongal #NethajiVidhyalayam #Kovilambakkam #ChennaiSchools",
    aiPrompt: "Vibrant festive South Indian Thai Pongal scene with a decorated earthen Pongal pot overflowing with sweet rice, fresh green sugarcane stalks, turmeric leaves, and colourful kolam rangoli in warm morning sunlight.",
  },
  {
    id: "republic-day",
    label: "Republic Day",
    category: "festivals",
    themeId: "patriotic-tri",
    title: "Happy Republic Day",
    subtitle: "Flag Hoisting & Cultural Tribute",
    greeting: "Saluting the spirit of unity, discipline, and pride in our nation with our young citizens of tomorrow.",
    eventDate: "January 26",
    eventTime: "8:30 AM – 10:30 AM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய குடியரசு தின நல்வாழ்த்துக்கள்! தேசப்பற்றும் ஒற்றுமையும் ஓங்கட்டும்.",
    hashtags: "#RepublicDay #JaiHind #NethajiVidhyalayam #KovilambakkamSchool",
    aiPrompt: "Joyful patriotic photograph of Indian primary school children smiling and saluting respectfully beneath a waving Indian tricolour national flag against a bright morning blue sky in a clean school courtyard.",
  },
  {
    id: "krishna-jayanthi",
    label: "Krishna Jayanthi",
    category: "festivals",
    themeId: "saffron-maroon",
    title: "Happy Krishna Jayanthi",
    subtitle: "Gokulashtami Celebration",
    greeting: "May the blessings of Lord Krishna fill every child's life with wisdom, joy, and playful innocence.",
    eventDate: "August / September",
    eventTime: "9:30 AM – 12:30 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய ஸ்ரீ கிருஷ்ண ஜெயந்தி நல்வாழ்த்துக்கள்! குழந்தைகளின் வாழ்வில் மகிழ்ச்சியும் நலமும் பெருகட்டும்.",
    hashtags: "#KrishnaJayanthi #Gokulashtami #NethajiVidhyalayam #ValuesDrivenLearning",
    aiPrompt: "Warm festive fine-art illustration of a radiant peacock feather, bamboo flute, decorated earthen butter pot with white butter, marigold garlands, and glowing brass lamps in soft golden evening light.",
  },
  {
    id: "independence-day",
    label: "Independence Day",
    category: "festivals",
    themeId: "patriotic-tri",
    title: "Happy Independence Day",
    subtitle: "Celebrating Freedom & Unity",
    greeting: "Honouring our freedom fighters and inspiring young minds to build an Active Child – Active Bharat.",
    eventDate: "August 15",
    eventTime: "8:30 AM – 10:30 AM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய சுதந்திர தின நல்வாழ்த்துக்கள்! பாரத நாட்டின் பெருமை ஓங்கட்டும்.",
    hashtags: "#IndependenceDay #ActiveChildActiveBharat #NethajiVidhyalayam #Chennai",
    aiPrompt: "Uplifting sunlit photograph of cheerful Indian primary school children holding small paper Indian tricolour flags with bright smiles during a festive morning assembly on a green school ground.",
  },
  {
    id: "navratri",
    label: "Navratri & Vijayadashami",
    category: "festivals",
    themeId: "lotus-crimson",
    title: "Happy Vijayadashami",
    subtitle: "Saraswati Puja & Vidyarambham",
    greeting: "Seeking the blessings of Goddess Saraswati for knowledge, creativity, and bright beginnings for every learner.",
    eventDate: "October",
    eventTime: "9:00 AM – 12:00 PM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "அனைவருக்கும் இனிய ஆயுத பூஜை மற்றும் விஜயதசமி நல்வாழ்த்துக்கள்! கல்வி, கலை மற்றும் ஞானம் சிறக்கட்டும்.",
    hashtags: "#Vijayadashami #SaraswatiPuja #Vidyarambham #NethajiVidhyalayam",
    aiPrompt: "Warm devotional South Indian festival scene of a classical wooden veena, neatly stacked school books adorned with fresh jasmine and marigold flowers, and a lit brass kuthuvilakku oil lamp on a silk cloth.",
  },
  {
    id: "deepavali",
    label: "Deepavali",
    category: "festivals",
    themeId: "saffron-maroon",
    title: "Happy Deepavali",
    subtitle: "Festival of Lights & Joy",
    greeting: "May the light of knowledge brighten every home with peace, health, and happiness.",
    eventDate: "October / November",
    eventTime: "Warm Festive Wishes",
    location: "Nethaji Vidhyalayam Family",
    tamilGreeting: "அனைவருக்கும் இனிய தீபாவளி திருநாள் நல்வாழ்த்துக்கள்! ஒளியும் மகிழ்ச்சியும் இல்லந்தோறும் நிறையட்டும்.",
    hashtags: "#HappyDeepavali #FestivalOfLights #NethajiVidhyalayam #Kovilambakkam",
    aiPrompt: "Rich festive twilight photograph of glowing clay diyas arranged around a vibrant flower kolam rangoli with marigold petals and warm golden bokeh lights in a peaceful Indian courtyard.",
  },
  {
    id: "pushya-nakshatra",
    label: "Pushya Nakshatra",
    category: "festivals",
    themeId: "saffron-maroon",
    title: "Swarnaprashan Programme",
    subtitle: "Monthly Pushya Nakshatra Wellness",
    greeting: "Join the Movement for a Healthy Bharat — traditional child wellness awareness inspired by Active Child – Active Bharat.",
    eventDate: "Upcoming Pushya Nakshatra",
    eventTime: "9:00 AM – 11:30 AM",
    location: "School Campus, Kovilambakkam",
    tamilGreeting: "பூச நட்சத்திர ஸ்வர்ணபிராசன நலவாழ்வு நிகழ்வு – ஆரோக்கியமான பாரதத்திற்கான இயக்கத்தில் இணைந்திடுங்கள்.",
    hashtags: "#Swarnaprashan #PushyaNakshatra #ActiveChildActiveBharat #NethajiVidhyalayam",
    aiPrompt: "Serene warm natural-light photograph of traditional Ayurvedic wellness elements: a gleaming brass mortar, fresh green tulsi leaves, golden honey drop, and smiling healthy young Indian children playing joyfully in soft sunlight.",
  },
  {
    id: "annual-day",
    label: "Annual Day",
    category: "festivals",
    themeId: "royal-gold",
    title: "Annual Day Celebration",
    subtitle: "Showcasing Young Talents & Excellence",
    greeting: "Cordially inviting parents and well-wishers to celebrate our students' cultural performances and achievements.",
    eventDate: "March 2026",
    eventTime: "9:30 AM – 3:30 PM",
    location: "School Auditorium, Kovilambakkam",
    tamilGreeting: "நேதாஜி வித்யாலயம் ஆண்டு விழாவிற்கு பெற்றோர்கள் மற்றும் நலம் விரும்பிகள் அனைவரையும் அன்புடன் வரவேற்கிறோம்.",
    hashtags: "#AnnualDay #NethajiVidhyalayam #StudentTalent #KovilambakkamSchool",
    aiPrompt: "Vibrant joyful school auditorium stage scene with happy Indian primary school children in colourful traditional cultural dance costumes smiling under warm golden stage lights with festive flower decorations.",
  },
  {
    id: "sports-day",
    label: "Sports Day",
    category: "festivals",
    themeId: "pongal-harvest",
    title: "Annual Sports Day",
    subtitle: "Energy, Teamwork & Fair Play",
    greeting: "Cheering our young athletes as they shine on the field with spirit, discipline, and joyful energy.",
    eventDate: "February 2026",
    eventTime: "8:30 AM – 1:30 PM",
    location: "School Ground, Kovilambakkam",
    tamilGreeting: "நேதாஜி வித்யாலயம் விளையாட்டு விழா – மாணவர்களின் திறமையும் ஒற்றுமையும் ஒளிரும் திருநாள்!",
    hashtags: "#SportsDay #ActiveChild #NethajiVidhyalayam #Kovilambakkam",
    aiPrompt: "Dynamic sunlit outdoor photograph of energetic smiling Indian primary school children running a friendly relay race on a bright green school sports field with colourful flags fluttering in the breeze.",
  },
  {
    id: "admissions-open",
    label: "Admissions Open",
    category: "festivals",
    themeId: "royal-gold",
    title: "Admissions Open 2026–27",
    subtitle: "Pre-KG, LKG, UKG & Classes I to V",
    greeting: "Values-driven English medium learning, safe campus, and dedicated van facility in Kovilambakkam, Chennai.",
    eventDate: "Now Open",
    eventTime: "Mon – Sat | 8:50 AM – 3:30 PM",
    location: "5/325 Rajiv Nagar, Kovilambakkam",
    tamilGreeting: "2026–27 கல்வியாண்டிற்கான மாணவர் சேர்க்கை நடைபெறுகிறது (Pre-KG முதல் 5-ஆம் வகுப்பு வரை). இன்றே அணுகுங்கள்!",
    hashtags: "#AdmissionsOpen2026 #BestSchoolKovilambakkam #NethajiVidhyalayam #ChennaiSchools",
    aiPrompt: "Welcoming bright morning photograph of smiling Indian nursery and primary school children walking happily with backpacks into a clean, safe, sunlit school campus lined with green plants.",
  },
];


// Additional editable manual presets; the shared year registry supplies dates.
const additionalFestivalPresets = [
  ['vinayaka-chaturthi', 'Vinayaka Chaturthi', 'Pillayar Chaturthi • Wisdom & New Beginnings', 'இனிய விநாயகர் சதுர்த்தி நல்வாழ்த்துக்கள்!', 'lotus-crimson', 'Decorated Ganesha idol, fresh flowers, brass lamps and colourful kolam'],
  ['maha-shivaratri', 'Maha Shivaratri', 'Peace • Reflection • Devotion', 'மகா சிவராத்திரி நல்வாழ்த்துக்கள்!', 'royal-gold', 'Serene Shiva temple, crescent moon, glowing lamps and deep blue night sky'],
  ['eid-ul-fitr', 'Eid-ul-Fitr (Ramzan)', 'Sharing Joy, Kindness & Gratitude', 'இனிய ரமலான் ஈகைத் திருநாள் நல்வாழ்த்துக்கள்!', 'pongal-harvest', 'Crescent moon, festive lanterns, elegant emerald and gold arches'],
  ['eid-ul-adha', 'Eid-ul-Adha (Bakrid)', 'Compassion • Generosity • Togetherness', 'இனிய பக்ரீத் நல்வாழ்த்துக்கள்!', 'pongal-harvest', 'Elegant mosque silhouette, warm festive lanterns, golden crescent moon'],
  ['tamil-new-year', 'Tamil New Year (Puthandu)', 'New Beginnings • Tamil Heritage', 'இனிய தமிழ் புத்தாண்டு நல்வாழ்த்துக்கள்!', 'pongal-harvest', 'Traditional Tamil new year kani arrangement, mangoes, flowers, brass lamp and kolam'],
  ['bhogi', 'Bhogi', 'Welcoming Fresh Beginnings', 'இனிய போகி திருநாள் நல்வாழ்த்துக்கள்!', 'saffron-maroon', 'South Indian harvest decorations, marigolds, sugarcane and colourful kolam'],
  ['mattu-pongal', 'Mattu Pongal / Thiruvalluvar Day', 'Gratitude • Tamil Wisdom', 'இனிய மாட்டுப் பொங்கல் மற்றும் திருவள்ளுவர் தின நல்வாழ்த்துக்கள்!', 'pongal-harvest', 'Decorated cows, harvest fields and festive Tamil village scene'],
  ['kaanum-pongal', 'Kaanum Pongal', 'Family • Friendship • Togetherness', 'இனிய காணும் பொங்கல் நல்வாழ்த்துக்கள்!', 'pongal-harvest', 'Joyful South Indian families celebrating harvest together in a green garden'],
  ['navratri-start', 'Navratri Begins', 'Nine Nights of Culture & Devotion', 'இனிய நவராத்திரி நல்வாழ்த்துக்கள்!', 'lotus-crimson', 'Colourful South Indian golu doll steps, festive lamps and flower garlands'],
  ['saraswati-puja', 'Saraswati Puja / Ayudha Puja', 'Celebrating Knowledge, Arts & Learning', 'இனிய சரஸ்வதி பூஜை மற்றும் ஆயுத பூஜை நல்வாழ்த்துக்கள்!', 'lotus-crimson', 'Veena, school books, flowers and lit brass kuthuvilakku lamp'],
  ['guru-purnima', 'Guru Purnima', 'Honouring Our Teachers & Gurus', 'இனிய குரு பூர்ணிமா நல்வாழ்த்துக்கள்!', 'royal-gold', 'Glowing full moon, traditional books and brass lamp honouring teachers'],
  ['christmas', 'Christmas', 'Peace • Joy • Goodwill', 'இனிய கிறிஸ்துமஸ் நல்வாழ்த்துக்கள்!', 'saffron-maroon', 'Decorated Christmas tree, warm fairy lights and colourful school festivities'],
  ['thaipusam', 'Thaipusam', 'Devotion • Courage • Tamil Heritage', 'இனிய தைப்பூசம் நல்வாழ்த்துக்கள்!', 'saffron-maroon', 'Golden vel, peacock feathers, glowing temple lamps and festive yellow marigold garlands'],
  ['panguni-uthiram', 'Panguni Uthiram', 'Harmony • Blessings • Sacred Celebration', 'இனிய பங்குனி உத்திரம் நல்வாழ்த்துக்கள்!', 'lotus-crimson', 'Traditional South Indian temple gopuram, flower garlands, glowing brass lamps and full moon'],
  ['chithra-pournami', 'Chithra Pournami', 'Full Moon Grace • Renewal & Gratitude', 'இனிய சித்ரா பௌர்ணமி நல்வாழ்த்துக்கள்!', 'royal-gold', 'Radiant golden full moon over calm river waters with glowing clay lamps and jasmine flowers'],
  ['avani-avittam', 'Avani Avittam / Raksha Bandhan', 'Sacred Bonds • Learning & Renewal', 'இனிய ஆவணி அவிட்டம் மற்றும் ரக்ஷா பந்தன் நல்வாழ்த்துக்கள்!', 'saffron-maroon', 'Traditional festive rakhi threads, brass lamp, marigold flowers and warm family warmth'],
  ['karthigai-deepam', 'Karthigai Deepam', 'Festival of Sacred Lamps & Light', 'இனிய திருக்கார்த்திகை தீபம் நல்வாழ்த்துக்கள்!', 'saffron-maroon', 'Rows of glowing terracotta agal vilakku oil lamps arranged on colourful kolam in warm twilight'],
  ['hanuman-jayanti', 'Hanuman Jayanti', 'Strength • Humility • Devotion', 'இனிய அனுமன் ஜெயந்தி நல்வாழ்த்துக்கள்!', 'saffron-maroon', 'Warm devotional saffron sunrise, glowing temple lamps, jasmine garlands and serene golden light'],
] as const;
for (const [id, label, subtitle, tamilGreeting, themeId, scene] of additionalFestivalPresets) {
  CELEBRATION_PRESETS.push({ id, label, category: 'festivals', themeId, title: `Happy ${label}`, subtitle,
    greeting: `Wishing our students, parents and families a joyful ${label}, filled with kindness, peace and happy learning.`,
    tamilGreeting, eventDate: '', eventTime: '', location: 'Nethaji Vidhyalayam Family',
    hashtags: `#${id.replace(/-/g, '')} #NethajiVidhyalayam #Kovilambakkam`,
    aiPrompt: `Vibrant culturally respectful school festival artwork: ${scene}. Rich colours, crisp detail, no lettering or logos.` });
}

const LUNAR_FESTIVAL_IDS = new Set<string>(FESTIVAL_DEFINITIONS.map((f) => f.id));
const FIXED_PRESET_MONTH_DAY: Record<string, string> = {
  'republic-day': '01-26', 'independence-day': '08-15', christmas: '12-25',
  'international-yoga-day': '06-21', 'international-chess-day': '07-20',
  'teachers-day': '09-05', 'childrens-day': '11-14', 'science-day': '02-28',
  'environment-day': '06-05', 'netaji-jayanti': '01-23', 'gandhi-jayanti': '10-02',
  'vivekananda-jayanti': '01-12', 'bharathiyar-jayanti': '12-11',
};

export function isLunarOrTamilFestival(presetId: string): boolean {
  return LUNAR_FESTIVAL_IDS.has(presetId);
}

export function presetIsoDateForYear(presetId: string, year: number): string | undefined {
  const festival = festivalDateForYear(presetId, year);
  if (festival) return festival.date;
  const mmdd = FIXED_PRESET_MONTH_DAY[presetId];
  return mmdd ? `${year}-${mmdd}` : undefined;
}

export function presetShortDateForYear(presetId: string, year: number): string | undefined {
  const iso = presetIsoDateForYear(presetId, year);
  if (!iso) return undefined;
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

export function filterAndSortPresets(
  category: CelebrationFilterCategory,
  year: number,
  todayIso: string,
): { presets: CelebrationPreset[]; nextUpcomingId: string | null } {
  const filtered = CELEBRATION_PRESETS.filter((preset) => {
    if (category === 'all') return true;
    if (category === 'lunar') return isLunarOrTamilFestival(preset.id);
    if (category === 'campus') return preset.category === 'festivals' && !isLunarOrTamilFestival(preset.id);
    return preset.category === category;
  });
  const anchorIso = todayIso.startsWith(`${year}-`) ? todayIso : `${year}-01-01`;
  const dated = filtered.map((preset, index) => ({
    preset,
    index,
    iso: presetIsoDateForYear(preset.id, year),
  }));
  const upcoming = dated
    .filter((item) => item.iso && item.iso >= anchorIso)
    .sort((a, b) => a.iso!.localeCompare(b.iso!));
  const past = dated
    .filter((item) => item.iso && item.iso < anchorIso)
    .sort((a, b) => a.iso!.localeCompare(b.iso!));
  const undated = dated.filter((item) => !item.iso);
  const ordered = [...upcoming, ...past, ...undated].map((item) => item.preset);
  return { presets: ordered, nextUpcomingId: upcoming[0]?.preset.id ?? null };
}

export function presetDateForYear(presetId: string, year: number): string | undefined {
  const festival = festivalDateLabel(presetId, year);
  if (festival) return festival;
  const fixed: Record<string, string> = { 'republic-day': '01-26', 'independence-day': '08-15', christmas: '12-25' };
  if (!fixed[presetId]) return undefined;
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${year}-${fixed[presetId]}T00:00:00Z`));
}

export function getThemeById(themeId: string): CelebrationTheme {
  return CELEBRATION_THEMES.find((t) => t.id === themeId) ?? CELEBRATION_THEMES[0]!;
}

function hexLuminance(hex: string): number {
  const cleaned = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return 0.2;
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function resolveCelebrationTheme(
  themeId: string,
  customTheme?: CustomBannerTheme,
): CelebrationTheme {
  if (themeId === "custom-3d") {
    const c = customTheme ?? DEFAULT_CUSTOM_3D_THEME;
    const bgLum = (hexLuminance(c.bgStart) + hexLuminance(c.bgEnd)) / 2;
    const accentLum = hexLuminance(c.accent);
    const lightBg = bgLum > 0.62;
    return {
      id: "custom-3d",
      name: "Custom 3D Theme",
      bgStart: c.bgStart,
      bgEnd: c.bgEnd,
      accent: c.accent,
      border: c.accent,
      textPrimary: lightBg ? "#0f172a" : "#ffffff",
      textSecondary: lightBg ? "#334155" : "#e2e8f0",
      pillBg: c.accent,
      pillText: accentLum > 0.52 ? "#0f172a" : "#ffffff",
    };
  }
  return getThemeById(themeId);
}

export const SCHOOL_CORE_HASHTAGS =
  "#NethajiVidhyalayam #Kovilambakkam #LearningTogether #SouthChennaiSchools #EducationWithValues #FutureLeaders #BeyondMarks #HolisticEducation #StudentDevelopment #LeadershipSkills #KindnessMatters #Discipline #ConfidenceBuilding #ValueBasedEducation #SchoolLife #LearningForLife #AcademicExcellence #CompassionateLeaders #QualityEducation #ChennaiSchools #CBSESchool #NethajiVidhyalayamChennai";

export const SCHOOL_LOCAL_HASHTAGS =
  "#Kovilambakkam #Madipakkam #Keelkattalai #Nanmangalam #Medavakkam #SKolathur #SouthChennaiSchools #ChennaiSchools #ChennaiEducation #NurseryAndPrimarySchool #FoundationalLearning";

export function mergeHashtags(...tagStrings: string[]): string {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tagStrings) {
    for (const token of raw.split(/[\s,]+/)) {
      const trimmed = token.trim();
      if (!trimmed.startsWith("#") || trimmed.length < 2) continue;
      const key = trimmed.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result.join(" ");
}

export const DEFAULT_CELEBRATION_HASHTAGS = mergeHashtags(SCHOOL_CORE_HASHTAGS, SCHOOL_LOCAL_HASHTAGS);

export const CAPTION_HASHTAG_BUNDLES: ReadonlyArray<{ id: string; label: string; tags: string }> = [
  { id: "local", label: "+ Local Area Tags", tags: SCHOOL_LOCAL_HASHTAGS },
  {
    id: "values",
    label: "+ Values & Ethos",
    tags: "#EducationWithValues #FutureLeaders #BeyondMarks #HolisticEducation #StudentDevelopment #LeadershipSkills #KindnessMatters #Discipline #ConfidenceBuilding #ValueBasedEducation #CompassionateLeaders",
  },
  {
    id: "academics",
    label: "+ School & Excellence",
    tags: "#NethajiVidhyalayam #LearningTogether #SchoolLife #LearningForLife #AcademicExcellence #QualityEducation #ChennaiSchools #CBSESchool #NethajiVidhyalayamChennai",
  },
  { id: "all", label: "+ All Official & Local Tags", tags: DEFAULT_CELEBRATION_HASHTAGS },
];

export function appendHashtagsToCaption(caption: string, tags: string): { caption: string; addedCount: number } {
  const existing = new Set(
    (caption.match(/#[A-Za-z0-9_]+/g) ?? []).map((t) => t.toLowerCase()),
  );
  const toAdd: string[] = [];
  for (const token of tags.split(/[\s,]+/)) {
    const trimmed = token.trim();
    if (!trimmed.startsWith("#") || trimmed.length < 2) continue;
    const key = trimmed.toLowerCase();
    if (existing.has(key)) continue;
    existing.add(key);
    toAdd.push(trimmed);
  }
  if (toAdd.length === 0) return { caption, addedCount: 0 };
  const base = caption.trimEnd();
  const separator = !base ? "" : /#[A-Za-z0-9_]+$/.test(base) ? " " : "\n\n";
  return { caption: `${base}${separator}${toAdd.join(" ")}`, addedCount: toAdd.length };
}

export function buildCelebrationCaptions(preset: Pick<CelebrationPreset, "title" | "subtitle" | "greeting" | "eventDate" | "eventTime" | "location" | "tamilGreeting" | "hashtags">) {
  const schedule = [preset.eventDate, preset.eventTime, preset.location].filter((v) => v.trim()).join(" • ");
  const combinedHashtags = mergeHashtags(preset.hashtags, DEFAULT_CELEBRATION_HASHTAGS);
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
    combinedHashtags,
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
    combinedHashtags,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  return { captionEn, captionTa };
}

export function draftFromPreset(presetId: string, year = Number(new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()))): CelebrationDraft {
  const original = CELEBRATION_PRESETS.find((p) => p.id === presetId) ?? CELEBRATION_PRESETS[0]!;
  const preset = { ...original, eventDate: presetDateForYear(original.id, year) ?? original.eventDate };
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
    aiPrompt: preset.aiPrompt,
  };
}

/** Studio occasion picks start as graphics; artwork is chosen explicitly afterward. */
export function graphicOccasionDraft(next: CelebrationDraft, showEventDetails?: boolean): CelebrationDraft {
  return {
    ...next,
    showEventDetails: showEventDetails ?? false,
    artworkMode: "graphic",
    backgroundImageUrl: undefined,
    photoZoom: 1,
    photoOffsetX: 0,
    photoOffsetY: 0,
  };
}

export function tamilFestivalDraft(year: number, occasion: { id: string; monthDay: string; title: string }): CelebrationDraft {
  const preset: CelebrationPreset = {
    ...CELEBRATION_PRESETS.find(p => p.id === "pongal")!,
    id: occasion.id, label: occasion.title, title: occasion.title,
    subtitle: "தமிழ் விழாக்கள் & முக்கிய திருநாட்கள்",
    greeting: `Wishing our students, parents and families peace, happiness and joyful learning on ${occasion.title}.`,
    tamilGreeting: `இனிய ${occasion.title} நல்வாழ்த்துகள்! அனைவரின் வாழ்விலும் மகிழ்ச்சியும் நலமும் பெருகட்டும்.`,
    eventDate: `${year}-${occasion.monthDay}`, eventTime: "", location: "Nethaji Vidhyalayam Family",
    hashtags: `#${occasion.id.replace(/-/g, "")} ${DEFAULT_CELEBRATION_HASHTAGS}`,
    aiPrompt: `Respectful traditional Tamil festival artwork for ${occasion.title}, brass lamps, flowers and warm festive colours; no text, logos or school branding.`,
  };
  return graphicOccasionDraft({ ...draftFromPreset("pongal", year), ...buildCelebrationCaptions(preset),
    presetId: preset.id, title: preset.title, subtitle: preset.subtitle, greeting: preset.tamilGreeting,
    eventDate: preset.eventDate, eventTime: "", location: preset.location, aiPrompt: preset.aiPrompt });
}

export function draftForFestivalYear(draft: CelebrationDraft, year: number): CelebrationDraft {
  const date = presetDateForYear(draft.presetId, year);
  if (!date) return draft;
  return { ...draft, eventDate: date,
    captionEn: draft.eventDate ? draft.captionEn.split(draft.eventDate).join(date) : draft.captionEn,
    captionTa: draft.eventDate ? draft.captionTa.split(draft.eventDate).join(date) : draft.captionTa,
  };
}

export function validateCelebrationDraft(draft: Pick<CelebrationDraft, "title" | "greeting">): string | null {
  if (!draft.title.trim()) return "Please enter a celebration title.";
  if (draft.title.trim().length > 100) return "Celebration title must be 100 characters or fewer.";
  if (!draft.greeting.trim()) return "Please enter a short greeting or message.";
  if (draft.greeting.trim().length > 400) return "Greeting message must be 400 characters or fewer.";
  return null;
}