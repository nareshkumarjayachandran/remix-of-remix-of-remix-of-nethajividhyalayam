import { CAPTION_HASHTAG_BUNDLES, SCHOOL_BRAND, mergeHashtags, appendHashtagsToCaption } from "@/lib/celebrationPresets";

export type VideoCaptionStyle = "full" | "activity" | "reel";
export type VideoCaptionLanguage = "en" | "ta" | "bilingual";

export const VIDEO_CAPTION_STYLES: ReadonlyArray<{ id: VideoCaptionStyle; label: string }> = [
  { id: "full", label: "Full Social Caption" },
  { id: "activity", label: "Classroom / Student Activity" },
  { id: "reel", label: "Quick Reel / YouTube Shorts" },
];

export const VIDEO_HASHTAG_BUNDLES: ReadonlyArray<{ id: string; label: string; tags: string }> = [
  ...CAPTION_HASHTAG_BUNDLES,
  { id: "activity", label: "+ Activity & Hands-on", tags: "#HandsOnLearning #ExperientialLearning #ScienceInAction #YoungInnovators #ActiveChildActiveBharat #CuriosityAndCreativity #StudentConfidence" },
  { id: "foundation", label: "+ Foundational Learning", tags: "#FoundationalLearning #NurseryAndPrimarySchool #PrimaryEducation #EarlyChildhoodEducation #PlayBasedLearning" },
  { id: "reels", label: "+ Reels & Shorts", tags: "#SchoolReel #KidsInAction #Reels #Shorts #YouTubeShorts #InstaReels #SchoolMoments" },
];

const BASE_TAGS = "#NethajiVidhyalayam #Kovilambakkam #SKolathur #ChennaiSchools #SouthChennaiSchools #SchoolLife";
const STYLE_TAGS: Record<VideoCaptionStyle, string> = {
  full: "#EducationWithValues #HolisticEducation #LearningForLife",
  activity: "#HandsOnLearning #ExperientialLearning #StudentConfidence",
  reel: "#SchoolReel #Reels #Shorts",
};

export function buildVideoCaption(input: { title: string; description?: string; date?: string; style: VideoCaptionStyle; language: VideoCaptionLanguage }) {
  const title = input.title.trim() || "School Event Highlights";
  const about = input.description?.trim();
  const tags = mergeHashtags(BASE_TAGS, STYLE_TAGS[input.style]);
  const contacts = [`📍 ${SCHOOL_BRAND.address}`, `📞 ${SCHOOL_BRAND.phones}`, `🌐 https://${SCHOOL_BRAND.website}`];
  const dateLine = input.date?.trim() ? `📅 ${input.date.trim()}` : "";
  const en = input.style === "reel"
    ? [`🎬 ${title}! Watch the moment at ${SCHOOL_BRAND.name}.`, about ?? "", "Curiosity • Exploration • Confidence ✨"]
    : input.style === "activity"
      ? [`🌟 ${title} — Learning in Action`, about ? `Watch our young learners: ${about}` : "Watch our young learners explore, demonstrate and explain with their own hands.", "Hands-on learning builds curiosity, confidence and a lifelong love for discovery."]
      : [`✨ ${title} — ${SCHOOL_BRAND.name}`, about ?? `Highlights from ${title} at our school, celebrated together with students, teachers and families.`, "At Nethaji Vidhyalayam, every moment is a chance to learn, share and grow."];
  const ta = [`✨ ${title} — நேதாஜி வித்யாலயம்`, about ?? "", "செயல்முறைக் கல்வி, ஆர்வம், தன்னம்பிக்கை — எங்கள் மாணவர்களின் சிறப்பு தருணங்கள்!"];
  const join = (lines: string[]) => [...lines.filter(Boolean), dateLine, "", ...contacts, "", tags].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
  const captionEn = input.language === "ta" ? "" : join(en);
  const captionTa = input.language === "en" ? "" : join(ta);
  return { captionEn, captionTa };
}

export function addVideoHashtags(caption: string, tags: string) {
  return caption.trim() ? appendHashtagsToCaption(caption, tags) : { caption, addedCount: 0 };
}
