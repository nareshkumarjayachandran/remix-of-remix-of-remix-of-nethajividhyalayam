// Festival dates are Chennai civil dates. Never extrapolate a lunar date to another year.
export const FESTIVAL_DEFINITIONS = [
  { id: 'pongal', title: 'Thai Pongal', calendar: 'Tamil solar', panchangam: 'Thai 1 • Makara Sankranti (Uttarayanam)' },
  { id: 'bhogi', title: 'Bhogi', calendar: 'Tamil solar', panchangam: 'Margazhi Last Day • Harvest Eve' },
  { id: 'mattu-pongal', title: 'Mattu Pongal / Thiruvalluvar Day', calendar: 'Tamil solar', panchangam: 'Thai 2 • Thiruvalluvar Day' },
  { id: 'kaanum-pongal', title: 'Kaanum Pongal', calendar: 'Tamil solar', panchangam: 'Thai 3 • Uzhavar Thirunal' },
  { id: 'tamil-new-year', title: 'Tamil New Year (Puthandu)', calendar: 'Tamil solar', panchangam: 'Chithirai 1 • Mesha Sankranti' },
  { id: 'vinayaka-chaturthi', title: 'Vinayaka Chaturthi', calendar: 'Panchangam lunar', panchangam: 'Shukla Paksha Chaturthi • Avani / Bhadrapada' },
  { id: 'maha-shivaratri', title: 'Maha Shivaratri', calendar: 'Panchangam lunar', panchangam: 'Krishna Paksha Chaturdashi • Maasi Month' },
  { id: 'krishna-jayanthi', title: 'Krishna Jayanthi', calendar: 'Panchangam lunar', panchangam: 'Krishna Paksha Ashtami • Rohini Nakshatra' },
  { id: 'navratri-start', title: 'Navratri Begins', calendar: 'Panchangam lunar', panchangam: 'Shukla Paksha Prathamai • Purattasi / Ashwin' },
  { id: 'saraswati-puja', title: 'Saraswati Puja / Ayudha Puja', calendar: 'Panchangam lunar', panchangam: 'Shukla Paksha Navami • Mahanavami' },
  { id: 'navratri', title: 'Vijayadashami / Vidyarambham', calendar: 'Panchangam lunar', panchangam: 'Shukla Paksha Dasami • Vidyarambham' },
  { id: 'deepavali', title: 'Deepavali (Tamil Nadu)', calendar: 'Panchangam lunar', panchangam: 'Krishna Paksha Chaturdashi • Aippasi Month' },
  { id: 'guru-purnima', title: 'Guru Purnima', calendar: 'Panchangam lunar', panchangam: 'Ashadha Shukla Purnima • Vyasa Purnima' },
  { id: 'eid-ul-fitr', title: 'Eid-ul-Fitr (Ramzan)', calendar: 'Islamic lunar • moon sighting', panchangam: 'Shawwal 1 • Islamic Lunar Calendar' },
  { id: 'eid-ul-adha', title: 'Eid-ul-Adha (Bakrid)', calendar: 'Islamic lunar • moon sighting', panchangam: 'Dhul Hijjah 10 • Islamic Lunar Calendar' },
  { id: 'thaipusam', title: 'Thaipusam', calendar: 'Panchangam lunar', panchangam: 'Thai Month • Pushya (Poosam) Nakshatra & Pournami' },
  { id: 'panguni-uthiram', title: 'Panguni Uthiram', calendar: 'Panchangam lunar', panchangam: 'Panguni Month • Uthiram Nakshatra & Pournami' },
  { id: 'chithra-pournami', title: 'Chithra Pournami', calendar: 'Panchangam lunar', panchangam: 'Chithirai Month • Chithirai Nakshatra & Pournami' },
  { id: 'avani-avittam', title: 'Avani Avittam / Raksha Bandhan', calendar: 'Panchangam lunar', panchangam: 'Shravana Purnima • Avani Full Moon' },
  { id: 'karthigai-deepam', title: 'Karthigai Deepam', calendar: 'Panchangam lunar', panchangam: 'Karthigai Month • Krittikai Nakshatra & Pournami' },
  { id: 'hanuman-jayanti', title: 'Hanuman Jayanti', calendar: 'Panchangam lunar', panchangam: 'Chaitra Shukla Purnima • Full Moon' },
] as const;
export const FESTIVAL_YEAR_RANGE = { start: 2026, end: 2075 } as const;
export interface FestivalDate { date: string; source: string; status: 'verified' | 'computed' | 'tentative' }
const FESTIVAL_INDEX: Record<string, number> = Object.fromEntries(FESTIVAL_DEFINITIONS.map((f, i) => [f.id, i]));
// 50-year Chennai Panchangam astronomical schedule (2026–2075), matching FESTIVAL_DEFINITIONS order.
const COMPUTED_FESTIVAL_DATES_50Y: Record<number, readonly string[]> = {
  2026: ["01-14","01-13","01-15","01-16","04-14","09-14","02-15","09-04","10-11","10-19","10-20","11-08","07-29","03-21","05-28","02-01","04-01","05-01","08-28","11-24","04-02"],
  2027: ["01-15","01-14","01-16","01-17","04-14","09-04","03-06","08-24","09-30","10-08","10-09","10-28","07-18","03-10","05-17","01-22","03-22","04-20","08-17","12-11","03-22"],
  2028: ["01-15","01-14","01-16","01-17","04-14","08-23","02-23","08-13","09-19","09-26","09-27","10-17","07-06","02-27","05-06","02-09","04-08","05-08","08-05","12-01","04-09"],
  2029: ["01-14","01-13","01-15","01-16","04-14","09-11","02-11","08-31","10-08","10-15","10-16","11-05","07-25","02-15","04-25","01-30","03-29","04-28","08-24","11-20","03-30"],
  2030: ["01-14","01-13","01-15","01-16","04-14","09-01","03-02","08-20","09-28","10-05","10-06","10-25","07-15","02-05","04-14","01-20","03-20","04-17","08-13","12-08","04-18"],
  2031: ["01-15","01-14","01-16","01-17","04-14","09-20","02-20","08-09","10-17","10-24","10-25","11-13","07-04","01-25","04-03","02-06","04-06","05-06","08-03","11-28","04-07"],
  2032: ["01-15","01-14","01-16","01-17","04-14","09-08","03-10","08-27","10-05","10-13","10-14","11-02","07-22","01-15","03-23","01-27","03-26","04-25","08-21","11-17","03-26"],
  2033: ["01-14","01-13","01-15","01-16","04-14","08-28","02-27","08-17","09-24","10-02","10-03","10-22","07-12","01-04","03-13","01-16","03-16","04-14","08-10","12-05","03-16"],
  2034: ["01-14","01-13","01-15","01-16","04-14","09-16","02-17","09-05","10-13","10-21","10-22","11-09","07-31","12-13","03-02","02-02","04-02","05-02","08-29","11-25","04-03"],
  2035: ["01-15","01-14","01-16","01-17","04-14","09-05","03-08","08-26","10-02","10-10","10-11","10-30","07-20","12-02","02-20","01-24","03-23","04-21","08-18","12-13","03-23"],
  2036: ["01-15","01-14","01-16","01-17","04-14","08-24","02-25","08-14","09-20","09-28","09-29","10-18","07-08","11-20","02-09","02-10","04-09","05-09","08-06","12-02","04-10"],
  2037: ["01-14","01-13","01-15","01-16","04-14","09-12","02-13","09-02","10-09","10-17","10-18","11-06","07-27","11-10","01-28","01-31","03-30","04-29","08-25","11-22","03-31"],
  2038: ["01-14","01-13","01-15","01-16","04-14","09-02","03-04","08-22","09-29","10-06","10-07","10-27","07-16","10-30","01-17","01-21","03-21","04-19","08-14","12-09","03-21"],
  2039: ["01-15","01-14","01-16","01-17","04-14","08-23","02-21","08-11","10-18","10-25","10-26","11-15","07-06","10-20","01-06","02-08","04-08","05-08","08-04","11-29","04-09"],
  2040: ["01-15","01-14","01-16","01-17","04-14","09-10","03-11","08-29","10-07","10-14","10-15","11-03","07-24","10-08","12-16","01-29","03-28","04-26","08-22","11-18","03-28"],
  2041: ["01-14","01-13","01-15","01-16","04-14","08-30","03-01","08-18","09-26","10-04","10-05","10-23","07-13","09-28","12-05","01-18","03-18","04-15","08-12","12-06","04-16"],
  2042: ["01-14","01-13","01-15","01-16","04-14","09-18","02-18","09-06","10-15","10-23","10-24","11-11","07-03","09-17","11-24","02-04","04-04","05-04","08-01","11-26","04-05"],
  2043: ["01-15","01-14","01-16","01-17","04-14","09-07","03-09","08-27","10-04","10-12","10-13","10-31","07-22","09-06","11-13","01-25","03-25","04-23","08-20","11-17","03-25"],
  2044: ["01-15","01-14","01-16","01-17","04-14","08-26","02-27","08-16","09-22","09-30","10-01","10-20","07-10","08-25","11-02","01-15","04-10","05-11","08-08","12-03","04-12"],
  2045: ["01-14","01-13","01-15","01-16","04-14","09-14","02-15","09-04","10-11","10-19","10-20","11-08","07-28","08-15","10-22","02-01","04-01","04-30","08-27","11-24","04-01"],
  2046: ["01-15","01-14","01-16","01-17","04-14","09-03","03-05","08-24","09-30","10-08","10-09","10-28","07-18","08-05","10-12","01-22","03-22","04-20","08-16","12-11","03-22"],
  2047: ["01-15","01-14","01-16","01-17","04-15","08-24","02-22","08-13","09-20","09-27","09-28","10-18","07-07","07-25","10-01","02-09","04-09","05-09","08-05","12-01","04-10"],
  2048: ["01-15","01-14","01-16","01-17","04-14","09-11","02-12","08-31","10-08","10-15","10-16","11-05","07-25","07-14","09-20","01-30","03-29","04-28","08-23","11-20","03-30"],
  2049: ["01-14","01-13","01-15","01-16","04-14","09-01","03-02","08-20","09-28","10-05","10-06","10-25","07-15","07-03","09-09","01-19","03-19","04-17","08-13","12-07","03-19"],
  2050: ["01-15","01-14","01-16","01-17","04-14","09-20","02-20","08-09","10-16","10-24","10-25","11-13","07-04","06-22","08-29","02-05","04-06","05-06","08-03","11-28","04-07"],
  2051: ["01-15","01-14","01-16","01-17","04-15","09-09","03-11","08-28","10-05","10-14","10-15","11-02","07-23","06-11","08-18","01-26","03-27","04-25","08-22","11-18","03-27"],
  2052: ["01-15","01-14","01-16","01-17","04-14","08-28","02-28","08-17","09-23","10-02","10-03","10-21","07-11","05-31","08-07","01-17","03-16","05-13","08-10","12-05","04-13"],
  2053: ["01-14","01-13","01-15","01-16","04-14","09-15","02-16","09-05","10-12","10-20","10-21","11-09","07-30","05-20","07-27","02-02","04-02","05-02","08-29","11-25","04-03"],
  2054: ["01-15","01-14","01-16","01-17","04-14","09-05","03-07","08-26","10-02","10-09","10-10","10-29","07-19","05-10","07-17","01-24","03-23","04-21","08-18","12-13","03-23"],
  2055: ["01-15","01-14","01-16","01-17","04-15","08-25","02-24","08-15","09-21","09-28","09-29","10-19","07-08","04-29","07-06","02-10","04-10","05-10","08-07","12-03","04-11"],
  2056: ["01-15","01-14","01-16","01-17","04-14","09-12","02-13","09-01","10-09","10-16","10-17","11-06","07-26","04-17","06-25","02-01","03-30","04-29","08-25","11-21","03-31"],
  2057: ["01-14","01-13","01-15","01-16","04-14","09-02","03-03","08-21","09-29","10-06","10-07","10-27","07-16","04-06","06-14","01-21","03-21","04-19","08-14","12-09","04-19"],
  2058: ["01-15","01-14","01-16","01-17","04-14","08-23","02-21","08-10","10-18","10-25","10-26","11-15","07-06","03-27","06-03","02-07","04-07","05-07","08-04","11-29","04-08"],
  2059: ["01-15","01-14","01-16","01-17","04-15","09-10","03-12","08-29","10-07","10-15","10-16","11-04","07-25","03-16","05-23","01-28","03-28","04-27","08-23","11-19","03-29"],
  2060: ["01-15","01-14","01-16","01-17","04-14","08-29","03-01","08-18","09-25","10-04","10-05","10-23","07-13","03-05","05-12","01-18","03-17","04-15","08-11","12-06","03-17"],
  2061: ["01-14","01-13","01-15","01-16","04-14","09-17","02-18","09-06","10-14","10-22","10-23","11-11","07-02","02-23","05-01","02-04","04-03","05-03","08-01","11-26","04-04"],
  2062: ["01-15","01-14","01-16","01-17","04-14","09-06","03-09","08-27","10-03","10-11","10-12","10-31","07-21","02-12","04-21","01-25","03-25","04-23","08-20","11-17","03-25"],
  2063: ["01-15","01-14","01-16","01-17","04-15","08-27","02-26","08-17","09-23","09-30","10-01","10-20","07-10","02-01","04-10","01-15","04-11","05-12","08-09","12-04","04-13"],
  2064: ["01-15","01-14","01-16","01-17","04-14","09-14","02-15","09-03","10-11","10-18","10-19","11-07","07-28","01-21","03-29","02-02","04-01","04-30","08-26","11-23","04-01"],
  2065: ["01-14","01-13","01-15","01-16","04-14","09-04","03-05","08-23","09-30","10-07","10-08","10-28","07-17","01-09","03-18","01-22","03-22","04-20","08-16","12-10","03-22"],
  2066: ["01-15","01-14","01-16","01-17","04-14","08-24","02-22","08-12","09-20","09-27","09-28","10-18","07-07","12-19","03-08","02-09","04-09","05-09","08-05","11-30","04-10"],
  2067: ["01-15","01-14","01-16","01-17","04-15","09-12","02-12","08-31","10-09","10-16","10-17","11-06","07-26","12-09","02-25","01-30","03-30","04-28","08-24","11-20","03-30"],
  2068: ["01-15","01-14","01-16","01-17","04-14","08-31","03-02","08-19","09-27","10-05","10-06","10-25","07-15","11-27","02-15","01-20","03-19","04-17","08-13","12-07","04-17"],
  2069: ["01-14","01-13","01-15","01-16","04-14","09-19","02-20","09-07","10-16","10-24","10-25","11-12","07-04","11-16","02-03","02-05","04-05","05-05","08-02","11-28","04-06"],
  2070: ["01-15","01-14","01-16","01-17","04-14","09-08","03-11","08-28","10-05","10-13","10-14","11-01","07-23","11-05","01-24","01-26","03-26","04-24","08-21","11-18","03-26"],
  2071: ["01-15","01-14","01-16","01-17","04-15","08-28","02-28","08-18","09-24","10-02","10-03","10-22","07-12","10-25","01-13","01-16","03-16","05-13","08-10","12-06","03-16"],
  2072: ["01-15","01-14","01-16","01-17","04-14","09-15","02-17","09-05","10-12","10-20","10-21","11-09","07-29","10-14","01-02","02-03","04-02","05-02","08-28","11-25","04-03"],
  2073: ["01-14","01-13","01-15","01-16","04-14","09-05","03-06","08-25","10-02","10-09","10-10","10-29","07-19","10-04","12-10","01-24","03-23","04-21","08-17","12-12","03-23"],
  2074: ["01-15","01-14","01-16","01-17","04-14","08-26","02-24","08-14","09-21","09-28","09-29","10-19","07-08","09-23","11-30","02-10","04-10","05-10","08-07","12-02","04-11"],
  2075: ["01-15","01-14","01-16","01-17","04-15","09-14","02-13","09-02","10-10","10-17","10-18","11-07","07-27","09-13","11-20","01-31","03-31","04-30","08-25","11-22","04-01"],
};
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
    },
    "thaipusam": {
      "date": "2026-02-01",
      "source": "https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf",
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
  const verified = VERIFIED_FESTIVAL_DATES[year]?.[id];
  if (verified) return verified;
  const idx = FESTIVAL_INDEX[id];
  const mmdd = idx !== undefined ? COMPUTED_FESTIVAL_DATES_50Y[year]?.[idx] : undefined;
  if (!mmdd) return undefined;
  return { date: `${year}-${mmdd}`, source: '', status: 'computed' };
}
export function festivalDefinitionById(id: string) {
  return FESTIVAL_DEFINITIONS.find(f => f.id === id);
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
    if (!entry || entry.status === 'tentative') return [];
    return [{ id: f.id, monthDay: entry.date.slice(5), title: f.title, category: 'festivals' as const,
      description: `Celebrating ${f.title} with joy, kindness and respect at Nethaji Vidhyalayam.`, source: entry.source }];
  });
}
