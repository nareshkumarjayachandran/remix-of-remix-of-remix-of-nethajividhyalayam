# Studio festival dates

The dropdown under **1. Choose an Occasion or Celebration Preset → Festivals & Campus** includes Vinayaka Chaturthi, Maha Shivaratri, both Eid festivals, Tamil New Year, Bhogi/Pongal/Mattu/Kaanum Pongal, Krishna Jayanthi, Navratri start, Saraswati/Ayudha Puja, Vijayadashami, Deepavali and Guru Purnima, alongside campus presets and fixed Gregorian days.

The India-year selector defaults to the current India year when Studio opens and keeps the daily occasion browser's year aligned. Selecting a preset fills the corresponding Gregorian date and English/Tamil captions. Changing year preserves edited artwork and title and replaces the previous date in captions. Fixed Republic Day, Independence Day and Christmas dates repeat with the chosen year.

## Sources and corrections

2026 and 2027 Tamil Nadu festival/holiday dates take precedence over generic India calendars:
- [2026 Tamil Nadu Gazette, G.O.708](https://www.stationeryprinting.tn.gov.in/extraordinary/2025/721_Ex_II_1_2025.pdf)
- [2027 Tamil Nadu Gazette, G.O.613](https://www.stationeryprinting.tn.gov.in/extraordinary/2026/437_Ex_II_1_2026.pdf)

In particular, Pongal is **15 January 2026**, Ramzan **21 March 2026**, and Bakrid **28 May 2026**; earlier chat examples of January 14 / March 20 / May 27 were not the regional official dates. Bhogi is the preceding day; Mattu Pongal and Kaanum Pongal align with the following Thiruvalluvar/Uzhavar days.

Other festival dates are sourced individually from regional Panchangam calendars. Every record in `_shared/festivalDates.ts` retains its reference URL; Studio displays the selected reference. 2028 dates are regional calendar dates, not a future government holiday notification. Tamil Deepavali follows the Tamil Nadu date rather than automatically copying North Indian Diwali.

## Coverage and limits

- Hindu/Tamil festival date coverage: 2026–2028.
- Eid date coverage: the published Tamil Nadu 2026 and 2027 holiday lists, with a visible moon-sighting caveat.
- **2028 Eid and years beyond 2028 are not guessed.** Manual presets remain selectable but say “Date awaiting confirmation for YEAR”; the shared annual registry excludes festivals without a verified date.
- There is no perpetual external calendar API/annual import job. New year-specific source records must be verified and added before those years can fill automatically. Existing signed-in “Add Festival or Campus Date” remains available for exact-date automation entries; that saved staff workflow is separate from the public static preset registry.
- The daily automation job uses the same year registry and existing saved categories. An exact-date staff entry for the same identity/title replaces its matching built-in festival instead of duplicating it.
- No automation On/Off or destination settings were changed and no AI artwork or social posts were created during these checks.

## Checks

315 tests passed across festival dates, daily celebrations and presets. Desktop (1280px) and mobile (390px) browser checks covered selection, changing year, daily calendar picks, pending-year handling and Eid caveats without horizontal overflow. Signed-in deployed read-only previews checked Pongal 2026, Vinayaka Chaturthi / Maha Shivaratri / Eid-ul-Fitr 2027 and Deepavali 2028. The daily function was deployed successfully.
