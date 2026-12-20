import { occasionsForDate, annualOccasionsForYear, festivalDateForYear } from "../../supabase/functions/_shared/dailyOccasions";

export const calendarMonths = [
  { month: "June", tamilMonth: "வைகாசி / ஆனி", events: [
    { date: "1", title: "School Reopens" }, { date: "5", title: "Orientation Day" },
    { date: "21", title: "International Yoga Day" },
  ]},
  { month: "July", tamilMonth: "ஆனி / ஆடி", events: [
    { date: "15", title: "Kamaraj Birth Anniversary (காமராஜர் பிறந்த நாள்)" },
    { date: "4", title: "Science Week Begins" }, { date: "15", title: "Parent-Teacher Meet" },
    { date: "23", title: "Bal Gangadhar Tilak Birth Anniversary" },
    { date: "28", title: "Talent Show" },
  ]},
  { month: "August", tamilMonth: "ஆடி / ஆவணி", events: [
    { date: "15", title: "Independence Day (சுதந்திர தினம்)" },
    { date: "20", title: "Inter-house Quiz" }, { date: "26", title: "Sports Week Begins" },
  ]},
  { month: "September", tamilMonth: "ஆவணி / புரட்டாசி", events: [
    { date: "5", title: "Teachers' Day (Dr. Radhakrishnan Birthday)" },
    { date: "5", title: "V.O.C. Birth Anniversary (வ.உ.சி. பிறந்த நாள்)" },
    { date: "11", title: "Bharathiar Memorial Day (பாரதியார் நினைவு நாள்)" },
    { date: "15", title: "Half-Yearly Exams Begin" },
    { date: "17", title: "Periyar Birth Anniversary (பெரியார் பிறந்த நாள்)" },
    { date: "28", title: "Results Day" },
  ]},
  { month: "October", tamilMonth: "புரட்டாசி / ஐப்பசி", events: [
    { date: "2", title: "Gandhi Jayanti (காந்தி ஜெயந்தி)" },
    { date: "10-18", title: "Dussehra / Diwali Holidays" },
    { date: "15", title: "APJ Abdul Kalam Birth Anniversary" },
    { date: "25", title: "School Resumes" },
    { date: "31", title: "Sardar Patel Birth Anniversary (ஒற்றுமை நாள்)" },
  ]},
  { month: "November", tamilMonth: "ஐப்பசி / கார்த்திகை", events: [
    { date: "5", title: "Virendranath Chattopadhyay Birth Anniversary" },
    { date: "11", title: "Maulana Azad Birth Anniversary (Education Day)" },
    { date: "14", title: "Children's Day (Nehru Jayanti)" },
    { date: "19", title: "Rani Lakshmibai Birth Anniversary" },
    { date: "18", title: "V.O.C. Memorial Day (வ.உ.சி. நினைவு நாள்)" },
    { date: "20", title: "Annual Day Rehearsals" },
  ]},
  { month: "December", tamilMonth: "கார்த்திகை / மார்கழி", events: [
    { date: "1", title: "Annual Day" },
    { date: "6", title: "Dr. B.R. Ambedkar Memorial Day (அம்பேத்கர் நினைவு நாள்)" },
    { date: "10", title: "Rajaji Birth Anniversary (ராஜாஜி பிறந்த நாள்)" },
    { date: "11", title: "Subramania Bharati Birth Anniversary" },
    { date: "15", title: "Campus Christmas Gathering (Pre-Break)" },
    { date: "22-31", title: "Winter Holidays" },
    { date: "24", title: "Periyar Memorial Day (பெரியார் நினைவு நாள்)" },
  ]},
  { month: "January", tamilMonth: "மார்கழி / தை", events: [
    { date: "2", title: "School Reopens" },
    { date: "12", title: "Swami Vivekananda Birthday (Youth Day)" },
    { date: "14", title: "Pongal Celebrations" },
    { date: "23", title: "Netaji Subhas Chandra Bose Birthday" },
    { date: "26", title: "Republic Day & Sports Day (குடியரசு தினம்)" },
    { date: "30", title: "Mahatma Gandhi Memorial Day (சகித தினம்)" },
  ]},
  { month: "February", tamilMonth: "தை / மாசி", events: [
    { date: "1", title: "Science Exhibition" },
    { date: "14", title: "Valentine's Week Activities" },
    { date: "20", title: "Pre-Board Exams" },
    { date: "28", title: "Rajendra Prasad Memorial Day" },
  ]},
  { month: "March", tamilMonth: "மாசி / பங்குனி", events: [
    { date: "1-15", title: "Annual Exams" },
    { date: "8", title: "International Women's Day" },
    { date: "20", title: "Results Day" },
    { date: "23", title: "Bhagat Singh, Rajguru & Sukhdev Martyrs' Day (தியாகிகள் தினம்)" },
    { date: "25", title: "Farewell Day" },
  ]},
  { month: "April", tamilMonth: "பங்குனி / சித்திரை", events: [
    { date: "1", title: "Summer Holidays Begin" },
    { date: "14", title: "Tamil New Year (புத்தாண்டு) & Dr. Ambedkar Birthday" },
  ]},
  { month: "May", tamilMonth: "சித்திரை / வைகாசி", events: [
    { date: "1", title: "May Day" },
    { date: "5", title: "Karl Marx Birthday" },
    { date: "7", title: "Rabindranath Tagore Birthday" },
    { date: "15", title: "Summer Camp (Optional)" },
    { date: "22", title: "Raja Ram Mohan Roy Birth Anniversary" },
    { date: "31", title: "Summer Holidays End" },
  ]},
];

export const calendarMonthNames = Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat("en-IN", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2000, i, 1))));
export function validCalendarDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  const year = Number(value.slice(0, 4));
  return year >= 1900 && year <= 2200 && !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export function matchesDayRange(range: string, day: number) {
  const [start, end = start] = range.split("-").map(Number);
  return day >= start && day <= end;
}
export function calendarDetails(date: string) {
  if (!validCalendarDate(date)) return { occasions: [], schoolEvents: [] };
  const year = Number(date.slice(0, 4)), month = Number(date.slice(5, 7)), day = Number(date.slice(8));
  return {
    occasions: occasionsForDate(date, ["global", "leaders", "festivals", "lunar"]).map(o => ({ ...o,
      dateStatus: o.category === "lunar" ? festivalDateForYear(o.id, year)?.status : undefined,
    })),
    schoolEvents: (calendarMonths.find(m => m.month === calendarMonthNames[month - 1])?.events ?? [])
      .filter(e => matchesDayRange(e.date, day) && !/Anniversary|Birthday|Memorial|Jayanti|Martyrs|Women's Day|Yoga Day|May Day|Teachers' Day|Children's Day|New Year/.test(e.title)),
  };
}
export function monthOccasions(year: number, month: number) {
  const prefix = String(month).padStart(2, "0");
  return annualOccasionsForYear(year).filter(o => o.monthDay.startsWith(`${prefix}-`) && validCalendarDate(`${year}-${o.monthDay}`));
}

// Presentation filter only: the complete school/Studio/broadcast calendar is unchanged.
const TAMIL_FESTIVAL_NAMES: Record<string, string> = {
  pongal: "தைப் பொங்கல்", bhogi: "போகி", "mattu-pongal": "மாட்டுப் பொங்கல் / திருவள்ளுவர் தினம்",
  "kaanum-pongal": "காணும் பொங்கல்", "tamil-new-year": "தமிழ்ப் புத்தாண்டு",
  "vinayaka-chaturthi": "விநாயகர் சதுர்த்தி", "maha-shivaratri": "மகா சிவராத்திரி",
  "krishna-jayanthi": "கிருஷ்ண ஜெயந்தி", "navratri-start": "நவராத்திரி தொடக்கம்",
  "saraswati-puja": "சரஸ்வதி பூஜை / ஆயுத பூஜை", navratri: "விஜயதசமி",
  deepavali: "தீபாவளி", thaipusam: "தைப்பூசம்", "panguni-uthiram": "பங்குனி உத்திரம்",
  "chithra-pournami": "சித்திரா பௌர்ணமி", "karthigai-deepam": "கார்த்திகை தீபம்",
};
const TAMIL_2026_SOURCE = "https://www.drikpanchang.com/tamil/tamil-calendar.html?geoname-id=1264527";
// Exact-year additions, never repeated as fixed Gregorian dates in later years.
const TAMIL_2026_ADDITIONS = [
  ["01-03", "arudra-darshan", "திருவாதிரை / ஆருத்ரா தரிசனம்"],
  ["01-18", "thai-amavasai", "தை அமாவாசை"],
  ["03-03", "masi-magam", "மாசி மகம்"],
  ["03-14", "karadaiyan-nombu", "காரடையான் நோன்பு"],
  ["05-30", "vaikasi-visakam", "வைகாசி விசாகம்"],
  ["08-03", "aadi-perukku", "ஆடிப்பெருக்கு"],
  ["08-12", "aadi-amavasai", "ஆடி அமாவாசை"],
  ["08-14", "andal-jayanthi", "ஆண்டாள் ஜெயந்தி / ஆடிப்பூரம்"],
  ["08-28", "varalakshmi-vratam", "வரலட்சுமி விரதம்"],
  ["12-20", "vaikuntha-ekadashi", "வைகுண்ட ஏகாதசி"],
] as const;

export function tamilPanchangamOccasions(date: string) {
  if (!validCalendarDate(date)) return [];
  const listed = calendarDetails(date).occasions
    .filter(o => Boolean(TAMIL_FESTIVAL_NAMES[o.id]))
    .map(o => ({ ...o, title: TAMIL_FESTIVAL_NAMES[o.id] }));
  const extras = date.startsWith("2026-") ? TAMIL_2026_ADDITIONS
    .filter(([monthDay]) => date.slice(5) === monthDay)
    .map(([monthDay, id, title]) => ({ id, monthDay, title, category: "lunar" as const,
      description: "", source: id === "vaikuntha-ekadashi"
        ? "https://www.drikpanchang.com/ekadashis/vaikuntha/vaikuntha-ekadashi-date-time.html"
        : TAMIL_2026_SOURCE, dateStatus: "verified" as const })) : [];
  return [...listed, ...extras];
}
