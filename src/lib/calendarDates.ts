import { occasionsForDate, annualOccasionsForYear, festivalDateForYear } from "../../supabase/functions/_shared/dailyOccasions";
import { festivalDayAtChennaiSunrise } from "./panchangam";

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
const TAMIL_EXTRA_NAMES: Record<string, string> = {
  "arudra-darshan": "திருவாதிரை / ஆருத்ரா தரிசனம்", "thai-amavasai": "தை அமாவாசை",
  "masi-magam": "மாசி மகம்", "karadaiyan-nombu": "காரடையான் நோன்பு",
  "vaikasi-visakam": "வைகாசி விசாகம்", "aadi-perukku": "ஆடிப்பெருக்கு",
  "aadi-amavasai": "ஆடி அமாவாசை", "andal-jayanthi": "ஆண்டாள் ஜெயந்தி / ஆடிப்பூரம்",
  "varalakshmi-vratam": "வரலட்சுமி விரதம்", "vaikuntha-ekadashi": "வைகுண்ட ஏகாதசி",
};
// Reviewed civil-year overrides. An empty list is deliberate: a Margazhi festival
// can occur zero or twice in a Gregorian year. Never copy last year's MM-DD.
const TAMIL_YEAR_ADDITIONS: Record<number, readonly (readonly [string, string, string])[]> = { 2026: [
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
  ["12-24", "arudra-darshan", "திருவாதிரை / ஆருத்ரா தரிசனம்"],
], 2027: [
  ["02-06", "thai-amavasai", "தை அமாவாசை"],
  ["02-21", "masi-magam", "மாசி மகம்"],
  ["03-15", "karadaiyan-nombu", "காரடையான் நோன்பு"],
  ["05-20", "vaikasi-visakam", "வைகாசி விசாகம்"],
  ["08-02", "aadi-amavasai", "ஆடி அமாவாசை"],
  ["08-03", "aadi-perukku", "ஆடிப்பெருக்கு"],
  ["08-05", "andal-jayanthi", "ஆண்டாள் ஜெயந்தி / ஆடிப்பூரம்"],
  ["08-13", "varalakshmi-vratam", "வரலட்சுமி விரதம்"],
], 2028: [
  ["01-08", "vaikuntha-ekadashi", "வைகுண்ட ஏகாதசி"],
  ["12-27", "vaikuntha-ekadashi", "வைகுண்ட ஏகாதசி"],
  ["01-11", "arudra-darshan", "திருவாதிரை / ஆருத்ரா தரிசனம்"],
  ["01-26", "thai-amavasai", "தை அமாவாசை"],
  ["03-10", "masi-magam", "மாசி மகம்"],
  ["03-14", "karadaiyan-nombu", "காரடையான் நோன்பு"],
  ["06-05", "vaikasi-visakam", "வைகாசி விசாகம்"],
  ["07-21", "aadi-amavasai", "ஆடி அமாவாசை"],
  ["07-25", "andal-jayanthi", "ஆண்டாள் ஜெயந்தி / ஆடிப்பூரம்"],
  ["08-02", "aadi-perukku", "ஆடிப்பெருக்கு"],
  ["08-04", "varalakshmi-vratam", "வரலட்சுமி விரதம்"],
] };

function tamilFestivalSource(year: number, id: string, monthDay: string) {
  if (year === 2026 && id === "arudra-darshan" && monthDay === "12-24") return "https://navapanchangam.com/answers/festival-calendar";
  if (year === 2027 && id === "masi-magam") return "https://kalyanayogam.com/festival/masi-magam-2027";
  if (year === 2027) return "https://www.drikpanchang.com/tamil/tamil-calendar.html?year=2027&geoname-id=1264527";
  if (year === 2028 && id === "vaikuntha-ekadashi") return monthDay === "01-08"
    ? "https://www.opensanatan.com/panchang/chennai/2028-01-08"
    : "https://www.drikpanchang.com/festivals/month/festivals-december.html?year=2028";
  if (year === 2028 && id === "andal-jayanthi") return "https://panjangam.com/festivals/aadi-pooram/2028/";
  if (year === 2028 && (id === "aadi-perukku" || id === "varalakshmi-vratam")) return "https://www.drikpanchang.com/festivals/month/festivals-august.html?year=2028";
  if (year === 2028 && id === "karadaiyan-nombu") return "https://www.prokerala.com/when-is/karadaiyan-nombu.html";
  if (year === 2028) return "https://kalyanayogam.com/festivals/2028";
  return `https://www.drikpanchang.com/tamil/tamil-calendar.html?year=${year}&geoname-id=1264527`;
}

type TamilExtra = { id: string; monthDay: string; title: string; category: "lunar";
  description: string; source: string; dateStatus: "verified" | "computed" };
const tamilYearCache = new Map<number, TamilExtra[]>();
export function tamilAdditionalFestivalsForYear(year: number): TamilExtra[] {
  if (!Number.isInteger(year) || year < 1900 || year > 2200) return [];
  const cached = tamilYearCache.get(year);
  if (cached) return cached;
  const reviewed = TAMIL_YEAR_ADDITIONS[year];
  const entries: TamilExtra[] = (reviewed ?? []).map(([monthDay, id, title]) => ({
    id, monthDay, title, category: "lunar", description: "", source: tamilFestivalSource(year, id, monthDay), dateStatus: "verified",
  }));
  // Every other year is calculated independently using Chennai sunrise and Tamil
  // solar months. These are candidates, NOT temple or government verification.
  const previous = new Set<string>();
  const end = Date.UTC(year + 1, 0, 1);
  for (let time = Date.UTC(year, 0, 1); time < end; time += 86400000) {
    const date = new Date(time).toISOString().slice(0, 10);
    const p = festivalDayAtChennaiSunrise(date);
    const ids = [
      p.month === 8 && p.nakshatra === 5 && "arudra-darshan",
      p.month === 9 && p.tithi === 29 && "thai-amavasai",
      p.month === 10 && p.nakshatra === 9 && "masi-magam",
      p.month === 11 && p.day === 1 && "karadaiyan-nombu",
      p.month === 1 && p.nakshatra === 15 && "vaikasi-visakam",
      p.month === 3 && p.day === 18 && "aadi-perukku",
      p.month === 3 && p.tithi === 29 && "aadi-amavasai",
      p.month === 3 && p.nakshatra === 10 && "andal-jayanthi",
      p.month === 8 && p.tithi === 10 && "vaikuntha-ekadashi",
    ].filter(Boolean) as string[];
    for (const id of ids) {
      // Nakshatra/tithi may span two sunrises. Show one candidate per occurrence.
      if (previous.has(id) || (reviewed && (reviewed.some(e => e[1] === id && e[0].slice(0, 2) === date.slice(5, 7)) || id === "vaikuntha-ekadashi" || (year === 2027 && id === "arudra-darshan")))) continue;
      entries.push({ id, monthDay: date.slice(5), title: TAMIL_EXTRA_NAMES[id], category: "lunar", description: "", source: "", dateStatus: "computed" });
    }
    previous.clear();
    ids.forEach(id => previous.add(id));
  }
  // Varalakshmi uses the Friday on/before Shravana Purnima, not a fixed date.
  if (!reviewed?.some(e => e[1] === "varalakshmi-vratam")) {
    const fullMoon = festivalDateForYear("avani-avittam", year);
    if (fullMoon) {
      const friday = new Date(`${fullMoon.date}T00:00:00Z`);
      friday.setUTCDate(friday.getUTCDate() - (friday.getUTCDay() - 5 + 7) % 7);
      entries.push({ id: "varalakshmi-vratam", monthDay: friday.toISOString().slice(5, 10), title: TAMIL_EXTRA_NAMES["varalakshmi-vratam"], category: "lunar", description: "", source: "", dateStatus: "computed" });
    }
  }
  entries.sort((a, b) => a.monthDay.localeCompare(b.monthDay));
  if (tamilYearCache.size >= 8) tamilYearCache.delete(tamilYearCache.keys().next().value!);
  tamilYearCache.set(year, entries);
  return entries;
}

export function tamilPanchangamOccasions(date: string) {
  if (!validCalendarDate(date)) return [];
  const listed = calendarDetails(date).occasions
    .filter(o => Boolean(TAMIL_FESTIVAL_NAMES[o.id]))
    .map(o => ({ ...o, title: TAMIL_FESTIVAL_NAMES[o.id] }));
  const extras = tamilAdditionalFestivalsForYear(Number(date.slice(0, 4)))
    .filter(o => date.slice(5) === o.monthDay);
  return [...listed, ...extras];
}

/** Tamil-only month list, preserving independent year dates and verification labels. */
export function tamilMonthOccasions(year: number, month: number) {
  const prefix = `${String(month).padStart(2, "0")}-`;
  const listed = monthOccasions(year, month)
    .filter(o => Boolean(TAMIL_FESTIVAL_NAMES[o.id]))
    .map(o => ({ ...o, title: TAMIL_FESTIVAL_NAMES[o.id],
      dateStatus: o.category === "lunar" ? festivalDateForYear(o.id, year)?.status : undefined }));
  const extras = tamilAdditionalFestivalsForYear(year).filter(o => o.monthDay.startsWith(prefix));
  return [...listed, ...extras].sort((a, b) => a.monthDay.localeCompare(b.monthDay));
}

/** The same dated Tamil entries for Studio, including multiple occurrences per year. */
export function tamilYearOccasions(year: number) {
  if (!Number.isInteger(year) || year < 1900 || year > 2200) return [];
  return Array.from({ length: 12 }, (_, i) => tamilMonthOccasions(year, i + 1)).flat();
}
