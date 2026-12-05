// Festival dates are Chennai civil dates. Never extrapolate a lunar date to another year.
export const FESTIVAL_DEFINITIONS = [
  { id: 'pongal', title: 'Thai Pongal', calendar: 'Tamil solar' },
  { id: 'bhogi', title: 'Bhogi', calendar: 'Tamil solar' },
  { id: 'mattu-pongal', title: 'Mattu Pongal / Thiruvalluvar Day', calendar: 'Tamil solar' },
  { id: 'kaanum-pongal', title: 'Kaanum Pongal', calendar: 'Tamil solar' },
  { id: 'tamil-new-year', title: 'Tamil New Year (Puthandu)', calendar: 'Tamil solar' },
  { id: 'vinayaka-chaturthi', title: 'Vinayaka Chaturthi', calendar: 'Panchangam lunar' },
  { id: 'maha-shivaratri', title: 'Maha Shivaratri', calendar: 'Panchangam lunar' },
  { id: 'krishna-jayanthi', title: 'Krishna Jayanthi', calendar: 'Panchangam lunar' },
  { id: 'navratri-start', title: 'Navratri Begins', calendar: 'Panchangam lunar' },
  { id: 'saraswati-puja', title: 'Saraswati Puja / Ayudha Puja', calendar: 'Panchangam lunar' },
  { id: 'navratri', title: 'Vijayadashami / Vidyarambham', calendar: 'Panchangam lunar' },
  { id: 'deepavali', title: 'Deepavali (Tamil Nadu)', calendar: 'Panchangam lunar' },
  { id: 'guru-purnima', title: 'Guru Purnima', calendar: 'Panchangam lunar' },
  { id: 'eid-ul-fitr', title: 'Eid-ul-Fitr (Ramzan)', calendar: 'Islamic lunar • moon sighting' },
  { id: 'eid-ul-adha', title: 'Eid-ul-Adha (Bakrid)', calendar: 'Islamic lunar • moon sighting' },
] as const;
export interface FestivalDate { date: string; source: string; status: 'verified' | 'tentative' }
export const VERIFIED_FESTIVAL_DATES: Record<number, Record<string, FestivalDate>> = {
  "2026": {
    "vinayaka-chaturthi": {
      "date": "2026-09-14",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "maha-shivaratri": {
      "date": "2026-02-15",
      "source": "https://www.drikpanchang.com/tamil/tamil-calendar.html?geoname-id=1264527",
      "status": "verified"
    },
    "krishna-jayanthi": {
      "date": "2026-09-04",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "navratri-start": {
      "date": "2026-10-11",
      "source": "https://www.tamilcalendar.app/tamil-festivals/2026/navaratri",
      "status": "verified"
    },
    "saraswati-puja": {
      "date": "2026-10-19",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "navratri": {
      "date": "2026-10-20",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "deepavali": {
      "date": "2026-11-08",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "pongal": {
      "date": "2026-01-15",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "tamil-new-year": {
      "date": "2026-04-14",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "bhogi": {
      "date": "2026-01-14",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "mattu-pongal": {
      "date": "2026-01-16",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "kaanum-pongal": {
      "date": "2026-01-17",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "eid-ul-fitr": {
      "date": "2026-03-21",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "eid-ul-adha": {
      "date": "2026-05-28",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
      "status": "verified"
    },
    "guru-purnima": {
      "date": "2026-07-29",
      "source": "https://panchangam.chennaicentral.com/festivals/chennai/",
      "status": "verified"
    }
  },
  "2027": {
    "vinayaka-chaturthi": {
      "date": "2027-09-04",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "maha-shivaratri": {
      "date": "2027-03-06",
      "source": "https://www.drikpanchang.com/hindu-festivals/maha-shivaratri/maha-shivaratri.html?time-format=12hour",
      "status": "verified"
    },
    "krishna-jayanthi": {
      "date": "2027-08-25",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "navratri-start": {
      "date": "2027-09-30",
      "source": "https://www.tamilcalendar.app/tamil-festivals/2027/navaratri",
      "status": "verified"
    },
    "saraswati-puja": {
      "date": "2027-10-08",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "navratri": {
      "date": "2027-10-09",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "deepavali": {
      "date": "2027-10-28",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "pongal": {
      "date": "2027-01-15",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "tamil-new-year": {
      "date": "2027-04-14",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "bhogi": {
      "date": "2027-01-14",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "mattu-pongal": {
      "date": "2027-01-16",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "kaanum-pongal": {
      "date": "2027-01-17",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "eid-ul-fitr": {
      "date": "2027-03-10",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "eid-ul-adha": {
      "date": "2027-05-17",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf",
      "status": "verified"
    },
    "guru-purnima": {
      "date": "2027-07-18",
      "source": "https://astratva.com/festivals/guru-purnima",
      "status": "verified"
    }
  },
  "2028": {
    "vinayaka-chaturthi": {
      "date": "2028-08-23",
      "source": "https://www.kalyanaveedu.in/en/festivals/vinayagar-chaturthi",
      "status": "verified"
    },
    "maha-shivaratri": {
      "date": "2028-02-23",
      "source": "https://www.drikpanchang.com/hindu-festivals/maha-shivaratri/maha-shivaratri.html?time-format=12hour",
      "status": "verified"
    },
    "krishna-jayanthi": {
      "date": "2028-08-13",
      "source": "https://www.drikpanchang.com/dashavatara/lord-krishna/krishna-janmashtami-date-time.html?geoname-id=1264527&year=2026",
      "status": "verified"
    },
    "navratri-start": {
      "date": "2028-09-19",
      "source": "https://tamilcalendar.click/en/festival/navaratri/2028",
      "status": "verified"
    },
    "saraswati-puja": {
      "date": "2028-09-26",
      "source": "https://panjangam.com/festivals/ayudha-pooja/2028/",
      "status": "verified"
    },
    "navratri": {
      "date": "2028-09-27",
      "source": "https://tamilcalendar.click/en/festival/vijayadasami/2028",
      "status": "verified"
    },
    "deepavali": {
      "date": "2028-10-17",
      "source": "https://panjangam.com/festivals/deepavali/2028/",
      "status": "verified"
    },
    "pongal": {
      "date": "2028-01-15",
      "source": "https://kalyanayogam.com/festivals/2028",
      "status": "verified"
    },
    "tamil-new-year": {
      "date": "2028-04-14",
      "source": "https://kalyanayogam.com/festivals/2028",
      "status": "verified"
    },
    "bhogi": {
      "date": "2028-01-14",
      "source": "https://panjangam.com/festivals/2028/",
      "status": "verified"
    },
    "mattu-pongal": {
      "date": "2028-01-16",
      "source": "https://panjangam.com/festivals/2028/",
      "status": "verified"
    },
    "kaanum-pongal": {
      "date": "2028-01-17",
      "source": "https://panjangam.com/festivals/2028/",
      "status": "verified"
    },
    "guru-purnima": {
      "date": "2028-07-06",
      "source": "https://astratva.com/festivals/guru-purnima",
      "status": "verified"
    }
  }
};
export function festivalDateForYear(id: string, year: number): FestivalDate | undefined {
  if (!Number.isInteger(year) || year < 1900 || year > 2200) return undefined;
  return VERIFIED_FESTIVAL_DATES[year]?.[id];
}
export function festivalDateLabel(id: string, year: number): string | undefined {
  if (!FESTIVAL_DEFINITIONS.some(f => f.id === id)) return undefined;
  const entry = festivalDateForYear(id, year);
  if (!entry) return `Date awaiting confirmation for ${year}`;
  const text = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${entry.date}T00:00:00Z`));
  return id.startsWith('eid-') ? `${text} • Tamil Nadu holiday; subject to moon sighting` : text;
}
export function festivalsForYear(year: number) {
  return FESTIVAL_DEFINITIONS.flatMap(f => {
    const entry = festivalDateForYear(f.id, year);
    if (!entry || entry.status !== 'verified') return [];
    return [{ id: f.id, monthDay: entry.date.slice(5), title: f.title, category: 'festivals' as const,
      description: `Celebrating ${f.title} with joy, kindness and respect at Nethaji Vidhyalayam.`, source: entry.source }];
  });
}
