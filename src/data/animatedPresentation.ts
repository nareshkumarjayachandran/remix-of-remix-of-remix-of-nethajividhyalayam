export const ANIMATED_PRESENTATION_PATH = "/animated-presentation";

export type PresentationSlide = {
  id: string;
  layout: "welcome" | "story" | "programme" | "gallery" | "values" | "visit";
  theme: "navy" | "light" | "warm";
  eyebrow: string;
  title: string;
  highlight: string;
  summary: string;
  notes: string;
  image?: string;
  imageAlt?: string;
  facts?: { value: string; label: string }[];
  points?: { title: string; description: string }[];
  gallery?: { image: string; alt: string; label: string }[];
  links?: { label: string; path: string }[];
};

/** Replace this public copy and these local image paths to update the whole deck. */
export const presentationSlides: PresentationSlide[] = [
  {
    id: "welcome",
    layout: "welcome",
    theme: "navy",
    eyebrow: "Welcome to Nethaji Vidhyalayam",
    title: "Nurturing tomorrow’s",
    highlight: "leaders.",
    summary: "A joyful English-medium nursery and primary school in Kovilambakkam, Chennai — serving children and families since 2002.",
    notes: "Welcome parents and introduce Nethaji Vidhyalayam as a nursery and primary school where joyful learning, strong foundations and values belong together.",
    image: "/photos/annual-sports-day/sports-day.jpg",
    imageAlt: "Nethaji Vidhyalayam campus prepared for Sports Day",
    facts: [
      { value: "2002", label: "Established" },
      { value: "Pre-KG–Grade 5", label: "Learning journey" },
      { value: "Kovilambakkam", label: "Chennai" },
    ],
  },
  {
    id: "our-story",
    layout: "story",
    theme: "warm",
    eyebrow: "Our story",
    title: "A school built on dreams,",
    highlight: "values and smiles.",
    summary: "Born on 8 June 2002 with a simple dream: to give every child a joyful education filled with knowledge and values, rooted in Bharatiya culture and guided by modern learning.",
    notes: "Share the school’s founding story. Emphasise steady growth, a warm learning community and the partnership between modern education and Bharatiya values.",
    image: "/photos/about/our-story-campus.jpg",
    imageAlt: "A classroom at Nethaji Vidhyalayam",
    facts: [
      { value: "8 June 2002", label: "Our founding day" },
      { value: "English medium", label: "Value-rooted learning" },
    ],
  },
  {
    id: "early-years",
    layout: "programme",
    theme: "light",
    eyebrow: "Nursery · Pre-KG to UKG",
    title: "Little learners,",
    highlight: "joyful beginnings.",
    summary: "Our Shishuvatika approach creates a caring, stimulating children’s garden where young minds blossom through exploration, experience, creativity and self-learning.",
    notes: "Explain that early education is active and joyful. Children build readiness through play, stories, creative expression, language, numbers and everyday values.",
    image: "/photos/academics/nursery-classroom.jpg",
    imageAlt: "Young children learning together in the nursery classroom",
    points: [
      { title: "Play-based learning", description: "Purposeful play supports social, cognitive and emotional growth." },
      { title: "Creative expression", description: "Art, craft, music, dance and rhymes encourage imagination." },
      { title: "Language & numbers", description: "Phonics, stories and number readiness build strong foundations." },
      { title: "Values & good habits", description: "Daily routines nurture independence, kindness and confidence." },
    ],
  },
  {
    id: "primary-years",
    layout: "programme",
    theme: "navy",
    eyebrow: "Primary · Grade 1 to Grade 5",
    title: "Strong foundations.",
    highlight: "Confident learners.",
    summary: "Children strengthen reading, writing, mathematics and independent thinking through child-centred teaching, meaningful projects, teamwork and patient guidance.",
    notes: "Describe the move from learning to read towards reading to learn. Highlight curiosity, thoughtful questions, continuous feedback and character development alongside academics.",
    image: "/photos/academics/primary-classroom.jpg",
    imageAlt: "Primary pupils listening and participating in a classroom lesson",
    points: [
      { title: "Languages & mathematics", description: "Clear communication, comprehension and logical problem-solving." },
      { title: "Science & social studies", description: "Age-appropriate exploration of the world and responsible citizenship." },
      { title: "Experiential learning", description: "Hands-on activities, field trips, projects and technology integration." },
      { title: "Continuous assessment", description: "Regular feedback helps every learner progress with confidence." },
    ],
  },
  {
    id: "beyond-classroom",
    layout: "gallery",
    theme: "light",
    eyebrow: "Beyond the classroom",
    title: "Learning lives",
    highlight: "beyond the textbook.",
    summary: "Sports, yoga, art, music, dance, cultural celebrations and shared experiences help children grow in confidence, creativity and character.",
    notes: "Use the photographs to show the breadth of school life. These experiences give children opportunities to participate, collaborate, express themselves and celebrate together.",
    gallery: [
      { image: "/photos/annual-sports-day/sports-day.jpg", alt: "Pupils assembled on the school sports ground", label: "Sports & teamwork" },
      { image: "/photos/yoga-wellness/yoga-day.jpg", alt: "Pupils practising yoga together at school", label: "Yoga & wellbeing" },
      { image: "/photos/cultural-festival/cultural-event.jpg", alt: "Pupils performing a cultural dance on stage", label: "Arts & culture" },
      { image: "/photos/school-picnic/picnic.jpeg", alt: "Students and teachers together during a school picnic", label: "Shared experiences" },
    ],
  },
  {
    id: "family-partnership",
    layout: "values",
    theme: "warm",
    eyebrow: "Our values · Our partnership",
    title: "Growing together,",
    highlight: "with every family.",
    summary: "Our vision is to nurture wise, kind, disciplined and responsible citizens who think clearly, learn joyfully and work selflessly. Parents and teachers share that journey.",
    notes: "Reassure parents that character and academic growth are connected. Mention close teacher–parent partnership and the four values already shared on the school’s About page.",
    image: "/photos/parent-teacher/ptm.jpeg",
    imageAlt: "Parents and teachers gathered for a school meeting",
    points: [
      { title: "Integrity", description: "Truthful in thought, sincere in speech and principled in conduct." },
      { title: "Innovation", description: "Imaginative in ideas, adventurous in methods and curious in exploration." },
      { title: "Inclusivity", description: "Warm in welcome, respectful in difference and equal in opportunity." },
      { title: "Excellence", description: "Dedicated in effort, graceful in work and committed in pursuit." },
    ],
  },
  {
    id: "visit-us",
    layout: "visit",
    theme: "navy",
    eyebrow: "Admissions & campus visits",
    title: "Come and see where",
    highlight: "your child can flourish.",
    summary: "Visit our Kovilambakkam campus, meet our teachers and discover a joyful, value-rooted learning environment for your child.",
    notes: `Dear Parents, choosing the right school is one of the most important decisions you make for your child's future.

At Nethaji Vidhyalayam Nursery & Primary School, we believe every child deserves a happy childhood, a strong educational foundation and the confidence to achieve their dreams.

We warmly invite you to visit our campus, meet our teachers and experience our learning environment firsthand.
• 📍 Campus — Kovilambakkam, Chennai
• 🗓️ Office days — Monday to Saturday
• 🕘 Office hours — 8:50 AM to 3:30 PM
• 📞 Contact — +91 98415 94945

Click Explore Admissions to begin your child's admission enquiry or Plan Your Visit to connect with us.

We look forward to welcoming your family into the Nethaji Vidhyalayam family.

Together, let us nurture today's little learners into tomorrow's confident leaders.

Thank you for your time and trust.`,
    image: "/photos/events/Annual_Day_Celebration_2024.jpg",
    imageAlt: "Pupils performing on stage during a Nethaji Vidhyalayam celebration",
    facts: [
      { value: "Mon–Sat", label: "8:50 AM–3:30 PM" },
      { value: "+91 98415 94945", label: "Call the school" },
    ],
    links: [
      { label: "Explore admissions", path: "/admissions" },
      { label: "Plan your visit", path: "/contact" },
    ],
  },
  {
    id: "parent-qa",
    layout: "values",
    theme: "warm",
    eyebrow: "Parent Q&A",
    title: "What would you like",
    highlight: "to know?",
    summary: "Tell us a little about your child. Here are a few questions to get us started.",
    notes: "Invite parents to ask questions and share what matters most to their family. Offer a private follow-up with a teacher or the school office for individual concerns, so every parent feels heard and supported.",
    image: "/photos/parent-teacher/ptm.jpeg",
    imageAlt: "Parents and teachers gathered for a school meeting",
    points: [
      { title: "How will my child settle in during the first week?", description: "Tell us about your child’s routines, interests and worries so we can discuss a warm, reassuring start together." },
      { title: "How will teachers share my child’s progress?", description: "Ask about learning updates, classroom observations and opportunities to speak with your child’s teachers." },
      { title: "What should we bring for admission?", description: "Our office can explain the current document checklist and anything else your child needs for a smooth enrolment." },
    ],
  },
];

export function normalizeSlideIndex(value: string | null, total = presentationSlides.length): number {
  if (total <= 0) return 0;
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return 0;
  return Math.min(total - 1, Math.max(0, parsed - 1));
}

export function swipeSlideDelta(startX: number, startY: number, endX: number, endY: number): -1 | 0 | 1 {
  const x = endX - startX;
  const y = endY - startY;
  if (Math.abs(x) < 50 || Math.abs(x) <= Math.abs(y) * 1.25) return 0;
  return x < 0 ? 1 : -1;
}
