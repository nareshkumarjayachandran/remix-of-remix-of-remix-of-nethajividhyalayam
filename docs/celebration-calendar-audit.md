# Celebration calendar audit — 5 December 2026

## Coverage

- Audited every row of the [United Nations List of International Days and Weeks](https://www.un.org/en/observances/list-days-weeks), including five entries without linked titles. Their references link directly to the UN/UNESCO resolutions.
- Covers 247 distinct UN/agency calendar occurrences, after removing the repeated October World Migratory Bird Day row and excluding the sample Vesak date.
- Preserves the existing school calendar's national days, leaders, fixed festivals, category controls and Daily School Life fallback. Added 11 government-confirmed Indian observances: Army Day, Parakram Diwas, National Tourism Day, Coast Guard Raising Day, National Maritime Day, Civil Services Day, Statistics Day, National Space Day, National Milk Day, National Consumer Day and Good Governance Day.
- Every matching occasion is retained, including International Volunteer Day (IVD) and World Soil Day on December 5. Individual selection remains separate from the combined “Use Today’s Picks” draft.
- The reference-date fixture checks all 234 linked fixed-date UN entries independently of the calendar data. Separate tests cover unlinked resolutions, Indian additions, date ranges and changing weekdays.

## Dates that must not be frozen

The published UN list contains sample dates from several years; these are not necessarily the dates in the selected year. Both Studio browsing and automation use the same annual resolver:

| Observance | Annual rule |
| --- | --- |
| International Girls in ICT Day | Fourth Thursday in April |
| World Migratory Bird Day | Second Saturday in May and October |
| International Day of Cooperatives | First Saturday in July |
| World Maritime Day | Last Thursday in September |
| World Habitat Day | First Monday in October |
| Road Traffic Victims Remembrance Day | Third Sunday in November |
| World Philosophy Day | Third Thursday in November |

UN observance weeks appear on every date within their published range. The May 8–9 remembrance observance covers both dates.

Vesak and other lunar festivals still require a staff-confirmed, year-specific date; no Gregorian sample date is repeated automatically. Such saved entries remain available through the signed-in automation workflow, not the fixed annual browser. This audit does not claim to include every unofficial awareness day or local campus event worldwide.

## Publishing safeguards unchanged

The 9 AM India-time schedule, saved category filters, On/Off setting, paused-AI safeguards, existing branding and one uniquely claimed run per date are unchanged. Verification uses preview only, without publishing artwork or sending social posts.