import { GuidanceButton } from "@/components/ui/guidance-button";
import DuotoneIcon from "@/components/common/DuotoneIcon";
import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Star, Calendar, Clock, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { calculateDatePanchangam, getChennaiDateParts } from "@/lib/panchangam";
import { calendarMonths, calendarMonthNames, calendarDetails, dateKey, validCalendarDate, monthOccasions, tamilPanchangamOccasions, tamilMonthOccasions } from "@/lib/calendarDates";
import { getAcademicYearFull, getAcademicYearStartYear } from "@/lib/schoolDates";


const leaderAnniversaries = [
  { date: "Jan 12", name: "சுவாமி விவேகானந்தர் (Swami Vivekananda)", type: "பிறந்த நாள்", description: "National Youth Day — Spiritual leader & philosopher" },
  { date: "Jan 23", name: "நேதாஜி சுபாஷ் சந்திர போஸ் (Netaji Subhas Chandra Bose)", type: "பிறந்த நாள்", description: "Parakram Diwas — INA founder & freedom fighter" },
  { date: "Jan 26", name: "குடியரசு தினம் (Republic Day)", type: "தேசிய நாள்", description: "Constitution of India came into effect" },
  { date: "Jan 30", name: "மகாத்மா காந்தி (Mahatma Gandhi)", type: "நினைவு நாள்", description: "Martyrs' Day — Father of the Nation" },
  { date: "Jul 15", name: "காமராஜர் (Kamaraj)", type: "பிறந்த நாள்", description: "King maker of Indian politics — TN's beloved leader" },
  { date: "Mar 23", name: "பகத் சிங், ராஜ்குரு, சுக்தேவ் (Bhagat Singh, Rajguru, Sukhdev)", type: "தியாகிகள் தினம்", description: "Martyrs' Day — Young revolutionaries" },
  { date: "Apr 14", name: "டாக்டர் அம்பேத்கர் (Dr. B.R. Ambedkar)", type: "பிறந்த நாள்", description: "Architect of Indian Constitution" },
  { date: "May 7", name: "ரவீந்திரநாத் தாகூர் (Rabindranath Tagore)", type: "பிறந்த நாள்", description: "Nobel Laureate — National anthem composer" },
  { date: "Sep 5", name: "வ.உ.சிதம்பரனார் (V.O. Chidambaranar)", type: "பிறந்த நாள்", description: "Kappalottiya Tamilan — Maritime freedom fighter" },
  { date: "Jul 23", name: "பால கங்காதர திலகர் (Bal Gangadhar Tilak)", type: "பிறந்த நாள்", description: "'Swaraj is my birthright' — Freedom movement leader" },
  { date: "Aug 15", name: "சுதந்திர தினம் (Independence Day)", type: "தேசிய நாள்", description: "India's Independence from British rule" },
  { date: "Sep 5", name: "டாக்டர் ராதாகிருஷ்ணன் (Dr. S. Radhakrishnan)", type: "பிறந்த நாள்", description: "Teachers' Day — Philosopher & 2nd President" },
  { date: "Dec 11", name: "பாரதியார் (Mahakavi Bharathiar)", type: "பிறந்த நாள்", description: "Tamil poet, freedom fighter & social reformer" },
  { date: "Sep 17", name: "பெரியார் (Periyar E.V. Ramasamy)", type: "பிறந்த நாள்", description: "Father of Dravidian movement — Social reformer" },
  { date: "Oct 2", name: "மகாத்மா காந்தி (Mahatma Gandhi)", type: "பிறந்த நாள்", description: "Gandhi Jayanti — Father of the Nation" },
  { date: "Oct 15", name: "அப்துல் கலாம் (APJ Abdul Kalam)", type: "பிறந்த நாள்", description: "Missile Man of India — 11th President" },
  { date: "Oct 31", name: "சர்தார் படேல் (Sardar Vallabhbhai Patel)", type: "பிறந்த நாள்", description: "Rashtriya Ekta Diwas — Iron Man of India" },
  { date: "Nov 11", name: "மௌலானா அபுல் கலாம் ஆசாத் (Maulana Abul Kalam Azad)", type: "பிறந்த நாள்", description: "National Education Day — First Education Minister" },
  { date: "Nov 14", name: "ஜவஹர்லால் நேரு (Jawaharlal Nehru)", type: "பிறந்த நாள்", description: "Children's Day — First Prime Minister" },
  { date: "Nov 19", name: "ராணி லட்சுமிபாய் (Rani Lakshmibai)", type: "பிறந்த நாள்", description: "Jhansi ki Rani — Warrior queen of 1857 revolt" },
  { date: "Dec 6", name: "டாக்டர் அம்பேத்கர் (Dr. B.R. Ambedkar)", type: "நினைவு நாள்", description: "Mahaparinirvan Divas" },
  { date: "Dec 24", name: "பெரியார் (Periyar E.V. Ramasamy)", type: "நினைவு நாள்", description: "Social justice pioneer — Self-respect movement" },
];

const panchangamData = {
  tamilMonths: [
    { name: "சித்திரை (Chithirai)", english: "Apr – May", deity: "அக்னி", rashi: "மேஷம்" },
    { name: "வைகாசி (Vaikasi)", english: "May – Jun", deity: "இந்திரன்", rashi: "ரிஷபம்" },
    { name: "ஆனி (Aani)", english: "Jun – Jul", deity: "சூரியன்", rashi: "மிதுனம்" },
    { name: "ஆடி (Aadi)", english: "Jul – Aug", deity: "சந்திரன்", rashi: "கடகம்" },
    { name: "ஆவணி (Aavani)", english: "Aug – Sep", deity: "பிரம்மா", rashi: "சிம்மம்" },
    { name: "புரட்டாசி (Purattasi)", english: "Sep – Oct", deity: "விஷ்ணு", rashi: "கன்னி" },
    { name: "ஐப்பசி (Aippasi)", english: "Oct – Nov", deity: "சிவன்", rashi: "துலாம்" },
    { name: "கார்த்திகை (Karthigai)", english: "Nov – Dec", deity: "முருகன்", rashi: "விருச்சிகம்" },
    { name: "மார்கழி (Margazhi)", english: "Dec – Jan", deity: "லக்ஷ்மி", rashi: "தனுசு" },
    { name: "தை (Thai)", english: "Jan – Feb", deity: "பிரஜாபதி", rashi: "மகரம்" },
    { name: "மாசி (Maasi)", english: "Feb – Mar", deity: "துர்க்கை", rashi: "கும்பம்" },
    { name: "பங்குனி (Panguni)", english: "Mar – Apr", deity: "ஹனுமான்", rashi: "மீனம்" },
  ],
  vaaram: [
    { day: "ஞாயிறு (Sunday)", deity: "சூரியன்", color: "சிவப்பு (Red)" },
    { day: "திங்கள் (Monday)", deity: "சந்திரன்", color: "வெள்ளை (White)" },
    { day: "செவ்வாய் (Tuesday)", deity: "செவ்வாய்", color: "சிவப்பு (Red)" },
    { day: "புதன் (Wednesday)", deity: "புதன்", color: "பச்சை (Green)" },
    { day: "வியாழன் (Thursday)", deity: "குரு", color: "மஞ்சள் (Yellow)" },
    { day: "வெள்ளி (Friday)", deity: "சுக்கிரன்", color: "வெள்ளை (White)" },
    { day: "சனி (Saturday)", deity: "சனி", color: "கருப்பு (Black)" },
  ],
  tithis: [
    "பிரதமை", "த்விதீயை", "திருதீயை", "சதுர்த்தி", "பஞ்சமி",
    "ஷஷ்டி", "சப்தமி", "அஷ்டமி", "நவமி", "தசமி",
    "ஏகாதசி", "த்வாதசி", "திரயோதசி", "சதுர்தசி", "பூர்ணிமை / அமாவாசை"
  ],
  nakshatras: [
    "அஸ்வினி", "பரணி", "கிருத்திகை", "ரோகிணி", "மிருகசீரிடம்",
    "திருவாதிரை", "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்",
    "பூரம்", "உத்திரம்", "ஹஸ்தம்", "சித்திரை", "சுவாதி",
    "விசாகம்", "அனுஷம்", "கேட்டை", "மூலம்", "பூராடம்",
    "உத்திராடம்", "திருவோணம்", "அவிட்டம்", "சதயம்", "பூரட்டாதி",
    "உத்திரட்டாதி", "ரேவதி"
  ],
  yogams: [
    "விஷ்கம்பம்", "பிரீதி", "ஆயுஷ்மான்", "சௌபாக்யம்", "சோபனம்",
    "அதிகண்டம்", "சுகர்மா", "திருதி", "சூலம்", "கண்டம்",
    "விருத்தி", "துருவம்", "வியாகாதம்", "ஹர்ஷணம்", "வஜ்ரம்",
    "சித்தி", "வியதீபாதம்", "வரியான்", "பரிகம்", "சிவம்",
    "சித்தம்", "சாத்தியம்", "சுபம்", "சுக்லம்", "பிரம்மம்",
    "ஐந்திரம்", "வைத்ருதி"
  ],
  karanams: [
    "பவம்", "பாலவம்", "கௌலவம்", "தைதுலம்", "கரம்",
    "வணிஜம்", "விஷ்டி", "சகுனி", "சதுஷ்பாதம்", "நாகம்", "கிம்ஸ்துக்னம்"
  ],
  rahuKalam: [
    { day: "ஞாயிறு", time: "4:30 PM – 6:00 PM" },
    { day: "திங்கள்", time: "7:30 AM – 9:00 AM" },
    { day: "செவ்வாய்", time: "3:00 PM – 4:30 PM" },
    { day: "புதன்", time: "12:00 PM – 1:30 PM" },
    { day: "வியாழன்", time: "1:30 PM – 3:00 PM" },
    { day: "வெள்ளி", time: "10:30 AM – 12:00 PM" },
    { day: "சனி", time: "9:00 AM – 10:30 AM" },
  ],
  importantFestivals: [
    { date: "Jan 14", name: "பொங்கல் (Pongal)", description: "Tamil Harvest Festival — 4-day celebration" },
    { date: "Apr 14", name: "தமிழ் புத்தாண்டு (Tamil New Year)", description: "Tamil New Year — Chithirai 1" },
    { date: "Jan 26", name: "குடியரசு தினம் (Republic Day)", description: "National celebration" },
    { date: "Aug 15", name: "சுதந்திர தினம் (Independence Day)", description: "National celebration" },
    { date: "Sep 5", name: "ஆசிரியர் தினம் (Teachers' Day)", description: "Honoring teachers" },
    { date: "Oct/Nov", name: "தீபாவளி (Deepavali)", description: "Festival of Lights" },
    { date: "Oct", name: "நவராத்திரி (Navaratri)", description: "9 nights of worship" },
    { date: "Nov", name: "கார்த்திகை தீபம் (Karthigai Deepam)", description: "Festival of Lamps" },
    { date: "Dec/Jan", name: "மார்கழி மாதம் (Margazhi)", description: "Month of devotion & music" },
    { date: "Mar", name: "பங்குனி உத்திரம் (Panguni Uthiram)", description: "Auspicious wedding festival" },
  ],
  ruthus: [
    { name: "சித்திரை–வைகாசி", ruthu: "வசந்த ருது (Spring)", english: "Apr–Jun" },
    { name: "ஆனி–ஆடி", ruthu: "கிரீஷ்ம ருது (Summer)", english: "Jun–Aug" },
    { name: "ஆவணி–புரட்டாசி", ruthu: "வர்ஷ ருது (Monsoon)", english: "Aug–Oct" },
    { name: "ஐப்பசி–கார்த்திகை", ruthu: "சரத் ருது (Autumn)", english: "Oct–Dec" },
    { name: "மார்கழி–தை", ruthu: "ஹேமந்த ருது (Pre-Winter)", english: "Dec–Feb" },
    { name: "மாசி–பங்குனி", ruthu: "சிசிர ருது (Winter)", english: "Feb–Apr" },
  ]
};

type TabType = "school" | "panchangam";

const SchoolCalendar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTab: TabType = searchParams.get("view") === "panchangam" ? "panchangam" : "school";
  const [hoveredTab, setHoveredTab] = useState<TabType | null>(null);
  const [selectionLocked, setSelectionLocked] = useState(() => searchParams.has("view"));
  const activeTab = selectionLocked ? selectedTab : hoveredTab ?? selectedTab;
  const selectTab = (tab: TabType) => {
    setSelectionLocked(true);
    setHoveredTab(null);
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      next.set("view", tab);
      return next;
    }, { replace: true });
  };
  const [now, setNow] = useState(() => new Date());
  const current = getChennaiDateParts(now);
  const currentKey = dateKey(current.year, current.month, current.day);
  const requestedDate = searchParams.get("date");
  const selectedDate = validCalendarDate(requestedDate) ? requestedDate : currentKey;
  const today = useMemo(() => calculateDatePanchangam(selectedDate), [selectedDate]);
  const viewMonth = { year: Number(selectedDate.slice(0, 4)), month: Number(selectedDate.slice(5, 7)) };
  const selectedDay = Number(selectedDate.slice(8));
  const details = useMemo(() => calendarDetails(selectedDate), [selectedDate]);
  const tamilOnly = activeTab === "panchangam";
  const displayedOccasions = useMemo(() => tamilOnly ? tamilPanchangamOccasions(selectedDate) : details.occasions, [tamilOnly, selectedDate, details]);
  const monthEntries = useMemo(() => tamilOnly ? tamilMonthOccasions(viewMonth.year, viewMonth.month) : monthOccasions(viewMonth.year, viewMonth.month), [tamilOnly, viewMonth.year, viewMonth.month]);
  const monthPanchangam = useMemo(() => tamilOnly ? Array.from({ length: new Date(Date.UTC(viewMonth.year, viewMonth.month, 0)).getUTCDate() }, (_, i) => calculateDatePanchangam(dateKey(viewMonth.year, viewMonth.month, i + 1))) : [], [tamilOnly, viewMonth.year, viewMonth.month]);
  const selectDate = (value: string) => {
    if (!validCalendarDate(value)) return;
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      next.set("date", value);
      return next;
    }, { replace: true });
  };
  const resetToday = () => setSearchParams(previous => {
    const next = new URLSearchParams(previous);
    next.delete("date");
    return next;
  }, { replace: true });
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const schoolDate = new Date(viewMonth.year, viewMonth.month - 1, selectedDay);
  const academicYearStartYear = getAcademicYearStartYear(schoolDate);
  const academicTamilMonths = useMemo(() => tamilOnly ? Array.from({ length: 12 }, (_, i) => {
    const month = (i + 5) % 12 + 1;
    const year = academicYearStartYear + (month < 6 ? 1 : 0);
    return { month, year, entries: tamilMonthOccasions(year, month) };
  }) : [], [tamilOnly, academicYearStartYear]);
  const tamilText = (value: string) => value.split(" (")[0];
  const monthLabel = new Date(Date.UTC(viewMonth.year, viewMonth.month - 1, 1)).toLocaleDateString("en-IN", { timeZone: "UTC", month: "long", year: "numeric" });
  const firstWeekday = new Date(Date.UTC(viewMonth.year, viewMonth.month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(viewMonth.year, viewMonth.month, 0)).getUTCDate();
  const shiftMonth = (amount: number) => {
    const date = new Date(Date.UTC(viewMonth.year, viewMonth.month - 1 + amount, 1));
    selectDate(dateKey(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
  };

  return (
    <>
      <section className="bg-primary text-primary-foreground py-20">
        <div className="container-custom text-center">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold mb-4 [text-wrap:balance]">School Calendar & Tamil Panchangam</h1>
          <p className="text-base sm:text-lg text-primary-foreground/80 max-w-2xl mx-auto [text-wrap:balance]">Academic Year {getAcademicYearFull(schoolDate)} | கலியுகம் {today.kaliYear} {today.tamilYear.split(" (")[0]} ஆண்டு</p>
        </div>
      </section>

      <div className="bg-card border-b py-4">
        <div className="container-custom flex flex-wrap justify-center items-center gap-x-5 gap-y-2 text-center">
          <p className="font-semibold text-foreground">{today.date}</p>
          <p className="text-primary">{today.tamilMonth} {today.tamilDate} · {today.tamilYear}</p>
          <p className="font-semibold text-primary">கலியுகம் (Kaliyugam) {today.kaliYear}</p>
          <span className="text-xs text-muted-foreground">Chennai · IST</span>
        </div>
      </div>
      {/* Tab Switcher */}
      <div className="bg-background border-b">
        <div className="container-custom py-5">
          <div className="calendar-segment-bar" role="group" aria-label="Calendar views" onMouseLeave={() => setHoveredTab(null)}>
          <button type="button"
            aria-label="School Calendar"
            aria-pressed={activeTab === "school"}
            onMouseEnter={() => !selectionLocked && setHoveredTab("school")}
            onClick={() => selectTab("school")}
            className="calendar-segment calendar-segment-school"
          >
            <span className="calendar-segment-icon" aria-hidden="true">
              <Calendar className="h-6 w-6" strokeWidth={1.8} />
              <Clock className="calendar-segment-icon-detail" />
            </span>
            <span className="calendar-segment-copy">
              <span className="calendar-segment-title">School Calendar</span>
              <span className="calendar-segment-description">Academic dates & events</span>
            </span>
            <span className="calendar-segment-badge">{getAcademicYearFull(schoolDate)}</span>
          </button>
          <button type="button"
            aria-label="தமிழ் பஞ்சாங்கம் (Panchangam)"
            aria-pressed={activeTab === "panchangam"}
            onMouseEnter={() => !selectionLocked && setHoveredTab("panchangam")}
            onClick={() => selectTab("panchangam")}
            className="calendar-segment calendar-segment-panchangam"
          >
            <span className="calendar-segment-icon" aria-hidden="true">
              <Sun className="h-6 w-6" strokeWidth={1.8} />
              <Star className="calendar-segment-icon-detail" />
            </span>
            <span className="calendar-segment-copy">
              <span className="calendar-segment-title">தமிழ் பஞ்சாங்கம்</span>
              <span className="calendar-segment-description">{selectedDate === currentKey ? "இன்றைய பஞ்சாங்கம் — Today's Panchangam" : "தேர்ந்தெடுத்த நாள் — Selected-date Panchangam"}</span>
            </span>
            <span className="calendar-segment-badge"><span className="calendar-segment-dot" />{selectedDate === currentKey ? "Today" : `${selectedDay} ${calendarMonthNames[viewMonth.month - 1].slice(0, 3)}`}</span>
          </button>
          </div>
        </div>
      </div>

      <section className="container-custom py-6" aria-label="Selected date details">
        <div className="bg-card border rounded-2xl p-4 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-sm font-medium space-y-1">Month
              <select aria-label="Month" value={viewMonth.month} onChange={e => selectDate(dateKey(viewMonth.year, Number(e.target.value), 1))} className="block h-10 rounded-md border bg-background px-3">
                {calendarMonthNames.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium space-y-1">Year
              <select aria-label="Year" value={viewMonth.year} onChange={e => selectDate(dateKey(Number(e.target.value), viewMonth.month, 1))} className="block h-10 rounded-md border bg-background px-3">
                {Array.from({length: 301}, (_, i) => <option key={i} value={1900 + i}>{1900 + i}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium space-y-1">Choose date
              <input aria-label="Choose date" type="date" min="1900-01-01" max="2200-12-31" value={selectedDate} onChange={e => selectDate(e.target.value)} className="block h-10 max-w-full rounded-md border bg-background px-3" />
            </label>
            <Button variant="outline" onClick={resetToday}>Today</Button>
          </div>
          <h2 className="font-serif text-xl font-bold">Events & holidays — {today.date}</h2>
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <Collapsible key={activeTab} defaultOpen open={tamilOnly ? true : undefined} className="overflow-hidden rounded-xl border bg-muted/25">
                <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/60">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-primary">{tamilOnly ? "தமிழ் விழாக்கள் & முக்கிய திருநாட்கள்" : "Observances & festivals"}</span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{displayedOccasions.length}</span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-primary transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent className="calendar-observance-content px-4 pb-4">
                  {displayedOccasions.length === 0 && <p className="text-sm text-muted-foreground">{tamilOnly ? "இந்த நாளில் முக்கிய தமிழ் விழா எதுவும் பட்டியலிடப்படவில்லை." : "No listed observance for this date."}</p>}
                  <ul className="space-y-2">{displayedOccasions.map(o => <li key={o.id} className="text-sm border-l-2 border-primary pl-3">
                    <span className="font-medium">{o.title}</span>
                    {o.dateStatus && <span className="block text-xs text-muted-foreground">{tamilOnly ? (o.dateStatus === "verified" ? "ஆதாரத்துடன் உறுதிப்படுத்தப்பட்ட தேதி" : "கணிக்கப்பட்ட தேதி · அதிகாரப்பூர்வ உறுதிப்படுத்தல் நிலுவையில்") : (o.dateStatus === "verified" ? "Source-backed festival date" : "Calculated festival date · awaiting official confirmation")}{o.id.startsWith("eid-") ? " · subject to moon sighting" : ""}</span>}
                    {o.source && <a className="ml-2 text-xs underline text-primary" href={o.source} target="_blank" rel="noopener noreferrer">{tamilOnly ? `${o.title} — ஆதாரம்` : `Source for ${o.title}`}</a>}
                  </li>)}</ul>
                  <p className="text-xs text-muted-foreground mt-3">{tamilOnly ? "திருநாள் என்பதால் பள்ளிக்கு விடுமுறை என்று கருத வேண்டாம். பள்ளியின் அறிவிப்பை உறுதிப்படுத்தவும்." : "An observance or festival does not automatically mean the school is closed."}</p>
                  {tamilOnly && <p className="text-xs text-muted-foreground mt-2">{viewMonth.year} ஆண்டிற்கான தேதிகள் தனித்தனியாகத் தேர்ந்தெடுக்கப்படுகின்றன. ஆதாரம் இல்லாத தேதிகள் சென்னை பஞ்சாங்கக் கணிப்புகள் மட்டுமே; கோவில் மரபு மற்றும் பஞ்சாங்க முறையால் தேதி மாறலாம். எல்லா ஆண்டுகளும் அதிகாரப்பூர்வமாக உறுதிப்படுத்தப்பட்டவை அல்ல.</p>}
                </CollapsibleContent>
              </Collapsible>
            </div>
            <div>
              <h3 className="font-semibold mb-2">School schedule · provisional</h3>
              {details.schoolEvents.length === 0 && <p className="text-sm text-muted-foreground">No school event or holiday listed for this date.</p>}
              <ul className="space-y-2">{details.schoolEvents.map(e => <li key={`${e.date}-${e.title}`} className="text-sm">{e.title} <span className="text-xs text-muted-foreground">({e.date} {calendarMonthNames[viewMonth.month - 1]} · provisional)</span></li>)}</ul>
              <p className="text-xs text-muted-foreground mt-3">These are recurring planning dates, not a confirmed {viewMonth.year} school timetable. Confirm closures, exams and events with the school.</p>
            </div>
          </div>
        </div>
      </section>

        <section className="section-padding bg-background">
          <div className="container-custom">
            <div className={`mb-10 mx-auto ${tamilOnly ? "max-w-6xl" : "max-w-3xl"}`}>
              <div className="flex items-center justify-between gap-3 mb-5">
                <div><h2 className="font-serif text-2xl font-bold text-foreground">{monthLabel}</h2>{tamilOnly && <p className="text-sm text-primary mt-1">தமிழ் பஞ்சாங்க மாத நாட்காட்டி · சென்னை</p>}</div>
                <div className="flex items-center gap-2">
                  <GuidanceButton variant="outline" size="icon" aria-label="Previous month" blockedReason={viewMonth.year === 1900 && viewMonth.month === 1 ? "January 1900 is the earliest supported month." : null} onClick={() => shiftMonth(-1)}><ChevronLeft /></GuidanceButton>
                  <GuidanceButton variant="outline" size="icon" aria-label="Next month" blockedReason={viewMonth.year === 2200 && viewMonth.month === 12 ? "December 2200 is the latest supported month." : null} onClick={() => shiftMonth(1)}><ChevronRight /></GuidanceButton>
                </div>
              </div>
              <div className="grid grid-cols-7 border-t border-l border-border" role="grid" aria-label={monthLabel}>
                {(tamilOnly ? ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map(day => <div key={day} role="columnheader" className="text-center text-[9px] sm:text-sm font-semibold bg-muted text-muted-foreground py-3 border-r border-b border-border">{day}</div>)}
                {Array.from({ length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7 }, (_, i) => {
                  const day = i - firstWeekday + 1;
                  const valid = day >= 1 && day <= daysInMonth;
                  const isToday = valid && day === current.day && viewMonth.month === current.month && viewMonth.year === current.year;
                  const cellDetails = valid ? (tamilOnly ? { occasions: monthEntries.filter(o => Number(o.monthDay.slice(3)) === day), schoolEvents: [] } : calendarDetails(dateKey(viewMonth.year, viewMonth.month, day))) : null;
                  const p = valid ? monthPanchangam[day - 1] : null;
                  const hasEvents = cellDetails && (cellDetails.occasions.length > 0 || cellDetails.schoolEvents.length > 0);
                  return <div key={i} role="gridcell" aria-selected={valid && day === selectedDay} className="border-r border-b border-border">
                    {valid && <button type="button" aria-current={isToday ? "date" : undefined} aria-label={`${day} ${monthLabel}${isToday ? ", Today" : ""}`} aria-pressed={day === selectedDay} onClick={() => selectDate(dateKey(viewMonth.year, viewMonth.month, day))} title={[...(p ? [`${tamilText(p.tamilMonth)} ${p.tamilDate}`, tamilText(p.tithi), tamilText(p.nakshatra)] : []), ...(cellDetails?.occasions ?? []), ...(cellDetails?.schoolEvents ?? [])].map(e => typeof e === "string" ? e : e.title).join(" · ")} className={`w-full ${tamilOnly ? "min-h-28 sm:min-h-44 p-1 sm:p-2 justify-start" : "min-h-14 sm:min-h-20 justify-center"} flex flex-col items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${day === selectedDay ? "bg-primary text-primary-foreground font-bold" : "bg-card text-foreground hover:bg-accent"}`}>
                      <span className={tamilOnly ? "text-base sm:text-xl font-bold" : ""}>{day}</span>{isToday && <span className="text-[10px] sm:text-xs">{tamilOnly ? "இன்று" : "Today"}</span>}
                      {p && <><span className="text-[9px] sm:text-xs leading-relaxed break-words max-w-full">{tamilText(p.tamilMonth)} {p.tamilDate}</span><span className="hidden sm:block text-[10px] opacity-80">{p.paksham.startsWith("வளர்பிறை") ? "வளர்பிறை" : "தேய்பிறை"}</span><span className="hidden sm:block text-xs">{tamilText(p.tithi)}</span><span className="hidden lg:block text-[10px] opacity-80">{tamilText(p.nakshatra)}</span></>}
                      {tamilOnly && cellDetails?.occasions.map(o => <span key={o.id} className="hidden sm:block text-[10px] rounded bg-accent text-accent-foreground px-1 py-0.5 max-w-full break-words">{o.title}</span>)}
                      {hasEvents && <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />}
                    </button>}
                  </div>;
                })}
              </div>
              <p className="text-xs text-muted-foreground mt-3">{tamilOnly ? "ஒரு தேதியைத் தேர்ந்தெடுத்து முழுப் பஞ்சாங்க விவரங்களைக் கீழே காணலாம். புள்ளிகள் தமிழ் விழாக்களைக் குறிக்கின்றன. சிறிய திரைகளில் விரிவான திதி, நட்சத்திர விவரங்கள் தேர்ந்தெடுத்த நாள் அட்டையில் காணலாம்." : "Select a day for details. Dots mark listed observances or provisional school events."}</p>
              <Collapsible key={activeTab} open={tamilOnly ? true : undefined} className="mt-6 overflow-hidden rounded-xl border bg-muted/25">
                <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-accent/60">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold">{monthLabel} · {tamilOnly ? "தமிழ் விழாக்கள் & முக்கிய திருநாட்கள்" : "Observances & festivals"}</span>
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">{monthEntries.length}</span>
                  </span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-primary transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </CollapsibleTrigger>
                <CollapsibleContent className="calendar-observance-content px-4 pb-4">
                  {monthEntries.length === 0 && <p className="text-sm text-muted-foreground">{tamilOnly ? "இந்த மாதத்தில் முக்கிய தமிழ் விழா எதுவும் பட்டியலிடப்படவில்லை." : `No listed observance in ${monthLabel}.`}</p>}
                  <ul className="grid sm:grid-cols-2 gap-2">{monthEntries.map(o => <li key={`${o.id}-${o.monthDay}`}><button type="button" className="text-left text-sm rounded-lg border p-3 w-full hover:bg-accent" onClick={() => selectDate(`${viewMonth.year}-${o.monthDay}`)}>{Number(o.monthDay.slice(3))} {calendarMonthNames[viewMonth.month - 1]} · {o.title}{tamilOnly && "dateStatus" in o && o.dateStatus && <span className="block text-xs text-muted-foreground mt-1">{o.dateStatus === "verified" ? "ஆதாரத்துடன் உறுதிப்படுத்தப்பட்ட தேதி" : "கணிக்கப்பட்ட தேதி · அதிகாரப்பூர்வ உறுதிப்படுத்தல் நிலுவையில்"}</span>}</button></li>)}</ul>
                </CollapsibleContent>
              </Collapsible>
            </div>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-2">Academic Year {getAcademicYearFull(schoolDate)}</h2>
            <p className="text-sm text-muted-foreground mb-6">{tamilOnly ? "கல்வியாண்டின் தமிழ் விழாக்கள் · ஜூன் முதல் மே வரை. திருநாள் என்பது பள்ளி விடுமுறை அறிவிப்பு அல்ல. கணிக்கப்பட்ட தேதிகளுக்கு அதிகாரப்பூர்வ உறுதிப்படுத்தல் தேவை." : "School event and holiday dates are provisional; please confirm with the school."}</p>
            {tamilOnly ? <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{academicTamilMonths.map(({ month, year, entries }) => <div key={`${year}-${month}`} className="bg-card rounded-2xl shadow-lg overflow-hidden border">
              <div className="bg-accent text-accent-foreground px-6 py-4"><h3 className="font-serif text-xl font-bold">{calendarMonthNames[month - 1]} {year}</h3><p className="text-xs mt-1">தமிழ் விழாக்கள் & முக்கிய திருநாட்கள் · {entries.length}</p></div>
              <div className="p-5 space-y-3">{entries.length === 0 && <p className="text-sm text-muted-foreground">முக்கிய தமிழ் விழா எதுவும் பட்டியலிடப்படவில்லை.</p>}{entries.map(o => <button key={`${o.id}-${o.monthDay}`} type="button" className="flex gap-3 items-start w-full text-left rounded p-1 hover:bg-accent" onClick={() => selectDate(`${year}-${o.monthDay}`)}><span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded shrink-0">{Number(o.monthDay.slice(3))}</span><span className="text-sm">{o.title}{o.dateStatus && <span className="block text-xs text-muted-foreground">{o.dateStatus === "verified" ? "ஆதாரத்துடன் உறுதிப்படுத்தப்பட்ட தேதி" : "கணிக்கப்பட்ட தேதி · உறுதிப்படுத்தல் நிலுவையில்"}</span>}</span></button>)}</div>
            </div>)}</div> :
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {calendarMonths.map((monthData, idx) => (
                <div key={idx} className="bg-card rounded-2xl shadow-lg overflow-hidden card-hover animate-fade-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="bg-accent text-accent-foreground px-6 py-4">
                    <h3 className="font-serif text-xl font-bold">{monthData.month} {academicYearStartYear + (idx >= 7 ? 1 : 0)}</h3>
                    <p className="text-xs opacity-75 mt-1">{monthData.tamilMonth}</p>
                  </div>
                  <div className="p-6 space-y-3">
                    {monthData.events.map((event, i) => (
                      <div key={i} className="flex gap-3 items-start">
                        <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded min-w-[40px] text-center flex-shrink-0">
                          {event.date}
                        </span>
                        <p className="text-sm text-foreground font-medium">{event.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>}
          </div>
        </section>

      {activeTab === "panchangam" && (
        <section className="section-padding bg-background">
          <div className="container-custom space-y-10">

            {/* Today's Panchangam Card */}
            <div className="bg-card rounded-2xl shadow-lg border overflow-hidden">
              <div className="bg-primary text-primary-foreground px-6 py-4 flex items-center gap-3">
                <Sun className="w-6 h-6" />
                <div>
                  <h2 className="font-serif text-xl font-bold">{selectedDate === currentKey ? "இன்றைய பஞ்சாங்கம் — Today's Panchangam" : "தேர்ந்தெடுத்த நாளின் பஞ்சாங்கம் — Selected-date Panchangam"}</h2>
                  <p className="text-sm opacity-80">{today.date} · Chennai · IST</p>
                </div>
              </div>
              <div className="p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">வாரம் (Day)</p>
                  <p className="text-sm font-bold text-foreground">{today.tamilDay}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">தமிழ் மாதம்</p>
                  <p className="text-sm font-bold text-foreground">{today.tamilMonth} {today.tamilDate}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">பக்ஷம் (Paksham)</p>
                  <p className="text-sm font-bold text-foreground">{today.paksham}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">திதி (Tithi)</p>
                  <p className="text-sm font-bold text-primary">{today.tithi}</p>
                  <p className="text-xs text-muted-foreground">Until {today.tithiUntil}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">நட்சத்திரம் (Nakshatra)</p>
                  <p className="text-sm font-bold text-primary">{today.nakshatra}</p>
                  <p className="text-xs text-muted-foreground">Until {today.nakshatraUntil}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">யோகம் (Yogam)</p>
                  <p className="text-sm font-bold text-foreground">{today.yogam}</p>
                  <p className="text-xs text-muted-foreground">Until {today.yogamUntil}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">கரணம் (Karanam)</p>
                  <p className="text-sm font-bold text-foreground">{today.karanam}</p>
                  <p className="text-xs text-muted-foreground">Until {today.karanamUntil}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">ராகு காலம்</p>
                  <p className="text-sm font-bold text-destructive">{today.rahuKalam}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">சூரிய உதயம்</p>
                  <p className="text-sm font-bold text-foreground">{today.sunrise}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">சூரிய அஸ்தமனம்</p>
                  <p className="text-sm font-bold text-foreground">{today.sunset}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">நிறம் (Color)</p>
                  <p className="text-sm font-bold text-foreground">{today.tamilDayColor}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-semibold uppercase">தெய்வம் (Deity)</p>
                  <p className="text-sm font-bold text-foreground">{today.tamilDayDeity}</p>
                </div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">Chennai · All times in IST · Lunar details at sunrise on the selected date, with transition times. Thirukanitham / Lahiri astronomical calculation. Almanac conventions may differ slightly; calculated festival dates are not official school holiday notices.</p>

            {/* Kali Yugam & Year Info */}
            <div className="bg-gradient-to-br from-accent/30 to-primary/10 rounded-2xl p-8 text-center border">
              <DuotoneIcon icon={Sun} tone="teal" size="lg" className="mx-auto mb-4" />
              <h2 className="font-serif text-3xl font-bold text-foreground mb-2">கலியுகம் {today.kaliYear}</h2>
              <p className="text-lg text-foreground/80 mb-1">தமிழ் ஆண்டு: <strong>{today.tamilYear}</strong></p>
              <p className="text-sm text-muted-foreground">{today.ayanam}</p>
            </div>

            {/* Tamil Months */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <DuotoneIcon icon={Moon} tone="indigo" size="xs" /> தமிழ் மாதங்கள் (Tamil Months)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {panchangamData.tamilMonths.map((m, i) => (
                  <div key={i} className="bg-card rounded-xl p-5 shadow border hover:shadow-lg transition-shadow">
                    <h3 className="font-bold text-foreground text-lg">{m.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{m.english}</p>
                    <div className="flex justify-between mt-3 text-xs text-muted-foreground">
                      <span>தெய்வம்: {m.deity}</span>
                      <span>ராசி: {m.rashi}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ruthus */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <DuotoneIcon icon={Sun} tone="orange" size="xs" /> ருதுக்கள் (Seasons)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {panchangamData.ruthus.map((r, i) => (
                  <div key={i} className="bg-card rounded-xl p-5 shadow border">
                    <h3 className="font-bold text-foreground">{r.ruthu}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{r.name} | {r.english}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Vaaram */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <DuotoneIcon icon={Calendar} tone="rose" size="xs" /> வாரம் (Days of the Week)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border rounded-xl overflow-hidden">
                  <thead className="bg-accent text-accent-foreground">
                    <tr><th className="px-4 py-3 text-left">நாள்</th><th className="px-4 py-3 text-left">தெய்வம்</th><th className="px-4 py-3 text-left">நிறம்</th></tr>
                  </thead>
                  <tbody>
                    {panchangamData.vaaram.map((v, i) => (
                      <tr key={i} className="border-b last:border-0 bg-card">
                        <td className="px-4 py-3 font-medium text-foreground">{v.day}</td>
                        <td className="px-4 py-3 text-muted-foreground">{v.deity}</td>
                        <td className="px-4 py-3 text-muted-foreground">{v.color}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rahu Kalam */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <DuotoneIcon icon={Clock} tone="sky" size="xs" /> ராகு காலம் (Rahu Kalam — traditional 6 AM–6 PM reference)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {panchangamData.rahuKalam.map((r, i) => (
                  <div key={i} className="bg-card rounded-xl p-4 shadow border text-center">
                    <p className="font-bold text-foreground">{r.day}</p>
                    <p className="text-sm text-primary font-semibold mt-1">{r.time}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Tithis */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6">திதிகள் (Tithis — Lunar Days)</h2>
              <div className="flex flex-wrap gap-2">
                {panchangamData.tithis.map((t, i) => (
                  <span key={i} className="bg-accent text-accent-foreground px-3 py-2 rounded-full text-sm font-medium">{i + 1}. {t}</span>
                ))}
              </div>
            </div>

            {/* Nakshatras */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <DuotoneIcon icon={Star} tone="violet" size="xs" /> நட்சத்திரங்கள் (27 Nakshatras)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {panchangamData.nakshatras.map((n, i) => (
                  <div key={i} className="bg-card rounded-lg px-4 py-3 shadow border text-center">
                    <span className="text-xs text-primary font-bold">{i + 1}</span>
                    <p className="text-sm font-medium text-foreground">{n}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Yogams */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6">யோகங்கள் (27 Yogams)</h2>
              <div className="flex flex-wrap gap-2">
                {panchangamData.yogams.map((y, i) => (
                  <span key={i} className="bg-muted text-foreground px-3 py-2 rounded-full text-sm">{i + 1}. {y}</span>
                ))}
              </div>
            </div>

            {/* Karanams */}
            <div>
              <h2 className="font-serif text-2xl font-bold text-foreground mb-6">கரணங்கள் (Karanams)</h2>
              <div className="flex flex-wrap gap-2">
                {panchangamData.karanams.map((k, i) => (
                  <span key={i} className="bg-accent/50 text-foreground px-3 py-2 rounded-full text-sm">{i + 1}. {k}</span>
                ))}
              </div>
            </div>

          </div>
        </section>
      )}

    </>
  );
};

export default SchoolCalendar;
