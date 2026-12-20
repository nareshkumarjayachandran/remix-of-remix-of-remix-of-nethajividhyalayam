import posts from "../data/blogPosts.json";

export const SCHOOL_SITE_URL = "https://nethajividhyalayam.org";
export const HOME_TITLE = "Nethaji Vidhyalayam | Best School in Kovilambakkam, Chennai";
export const HOME_DESCRIPTION = "Nethaji Vidhyalayam is an English medium nursery and primary school in Kovilambakkam, Chennai, serving with values and academic excellence since 2002.";

const pages: Record<string, [string, string]> = {
  "/about": ["About Our School", "Discover the history, values and people of Nethaji Vidhyalayam Nursery and Primary School in Kovilambakkam, Chennai."],
  "/animated-presentation": ["Animated School Introduction for Parents", "Explore Nethaji Vidhyalayam through an animated introduction to our story, nursery and primary learning, school life, values and Kovilambakkam campus."],
  "/about/history": ["School History & Mission", "Explore the history and mission of Nethaji Vidhyalayam Nursery and Primary School, serving children since 2002."],
  "/about/story": ["Our School Story", "Read the story of Nethaji Vidhyalayam and its commitment to education and character development in Kovilambakkam."],
  "/about/leadership": ["School Leadership", "Meet the leadership of Nethaji Vidhyalayam Nursery and Primary School in Kovilambakkam, Chennai."],
  "/about/principal": ["Principal's Message", "Read the principal's message to families at Nethaji Vidhyalayam Nursery and Primary School."],
  "/about/chairman": ["Chairman's Message", "Read the chairman's message and educational vision for Nethaji Vidhyalayam Nursery and Primary School."],
  "/admissions": ["Admissions", "Explore admission information and apply to Nethaji Vidhyalayam Nursery and Primary School in Kovilambakkam, Chennai."],
  "/academics": ["Academics", "Explore nursery and primary education, learning activities and curriculum at Nethaji Vidhyalayam."],
  "/academics/nursery": ["Nursery Education & Shishuvatika", "Discover nursery learning and Shishuvatika activities for young children at Nethaji Vidhyalayam."],
  "/academics/primary": ["Primary Education", "Explore primary school learning and academic development at Nethaji Vidhyalayam in Kovilambakkam."],
  "/academics/curriculum": ["School Curriculum", "View the nursery and primary curriculum, subjects and term learning at Nethaji Vidhyalayam."],
  "/facilities": ["School Facilities", "Explore the campus and learning facilities at Nethaji Vidhyalayam Nursery and Primary School."],
  "/events": ["School Events", "Browse school celebrations, exhibitions, sports and community events at Nethaji Vidhyalayam."],
  "/calendar": ["School Calendar", "View the school calendar and Chennai Tamil panchangam at Nethaji Vidhyalayam."],
  "/gallery": ["School Photo Gallery", "Browse photographs of learning, celebrations and school life at Nethaji Vidhyalayam."],
  "/parents-gallery": ["Parents Photo Gallery", "Access school event albums with your event passcode, view photographs and download originals from Nethaji Vidhyalayam."],
  "/video-gallery": ["School Video Gallery", "Watch school videos, activities and celebrations from Nethaji Vidhyalayam."],
  "/blog": ["School Blog & News", "Read school news, parenting articles and stories about children's learning and well-being from Nethaji Vidhyalayam."],
  "/contact": ["Contact Our School", "Find the address, phone numbers and contact details for Nethaji Vidhyalayam in Kovilambakkam, Chennai."],
  "/career": ["Careers at Our School", "Explore career opportunities and contact Nethaji Vidhyalayam about joining the school team."],
  "/spoken-english": ["Spoken English & Phonics", "Explore spoken English, phonics and consonant blend learning at Nethaji Vidhyalayam."],
  "/live-translator": ["Multilingual Voice, Photo & Video Translator", "Translate live conversations, voice notes, photo text and video speech with compact international and Indian language choices on phone and PC."],
  "/worksheet-maker": ["Worksheet Maker", "Create, edit and print classroom worksheets with Nethaji Vidhyalayam's Worksheet Maker."],
  "/question-paper": ["Question Paper Maker", "Prepare classroom question papers and answer keys with Nethaji Vidhyalayam's Question Paper Maker."],
  "/kindle-reader": ["Kindle Reader & School Library", "Open books and worksheets from the school library and read or listen with Nethaji Vidhyalayam's Kindle Reader."],
  "/kindle-admin": ["School Library Administration", "Staff administration for the Nethaji Vidhyalayam school library."],
  "/celebration-studio": ["Celebration & Banner Studio", "Design branded school festival banners, bilingual captions, and website announcements at Nethaji Vidhyalayam."],
  "/feedesk": ["School Fee Desk", "Access the school fee desk at Nethaji Vidhyalayam."],
};

export function getPageSeo(pathname: string) {
  const path = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const post = path.startsWith("/blog/") ? posts.find((item) => path === `/blog/${item.slug}`) : undefined;
  const page = pages[path];
  return {
    title: path === "/" ? HOME_TITLE : `${post?.title ?? page?.[0] ?? "Page Not Found"} | Nethaji Vidhyalayam`,
    description: path === "/" ? HOME_DESCRIPTION : post?.excerpt ?? page?.[1] ?? "The requested school page could not be found.",
    canonical: `${SCHOOL_SITE_URL}${path}`,
  };
}