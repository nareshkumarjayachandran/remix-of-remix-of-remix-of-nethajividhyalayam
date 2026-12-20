import { describe, expect, it } from "vitest";
import { calendarDetails, matchesDayRange, monthOccasions, validCalendarDate, tamilPanchangamOccasions, tamilAdditionalFestivalsForYear, tamilMonthOccasions, tamilYearOccasions, dateKey } from "./calendarDates";
import { tamilFestivalDraft } from "./celebrationPresets";
import { calculateDatePanchangam } from "./panchangam";

describe("selected-date school calendar", () => {
  it("shares every Tamil calendar entry with Studio without losing repeated occurrences", () => {
    for (const year of [2026, 2027, 2028, 2029]) {
      expect(tamilYearOccasions(year)).toEqual(Array.from({length: 12}, (_, i) => tamilMonthOccasions(year, i + 1)).flat());
    }
    expect(tamilYearOccasions(2027).filter(o => o.id === "vaikuntha-ekadashi")).toHaveLength(0);
    expect(tamilYearOccasions(2028).filter(o => o.id === "vaikuntha-ekadashi").map(o => o.monthDay)).toEqual(["01-08", "12-27"]);
  });
  it("creates a graphic Tamil festival banner with the exact selected occurrence and captions", () => {
    const occasion = tamilYearOccasions(2028).find(o => o.id === "vaikuntha-ekadashi" && o.monthDay === "12-27")!;
    const draft = tamilFestivalDraft(2028, occasion);
    expect(draft.title).toBe("வைகுண்ட ஏகாதசி");
    expect(draft.eventDate).toBe("2028-12-27");
    expect(draft.captionEn).toContain("2028-12-27");
    expect(draft.captionTa).toContain("2028-12-27");
    expect(draft.greeting).not.toBe("");
    expect(draft.artworkMode).toBe("graphic");
    expect(draft.backgroundImageUrl).toBeUndefined();
  });
  it("keeps Tamil monthly lists aligned with each selected day's festivals", () => {
    const monthly = tamilMonthOccasions(2026, 12);
    for (let day = 1; day <= 31; day++) {
      expect(monthly.filter(o => Number(o.monthDay.slice(3)) === day).map(o => o.title).sort())
        .toEqual(tamilPanchangamOccasions(dateKey(2026, 12, day)).map(o => o.title).sort());
    }
    expect(monthly).toContainEqual(expect.objectContaining({ title: "வைகுண்ட ஏகாதசி", monthDay: "12-20", dateStatus: "verified" }));
    expect(monthly.some(o => /Christmas|Solidarity|Human/.test(o.title))).toBe(false);
    expect(monthOccasions(2026, 12).length).toBeGreaterThan(monthly.length);
  });
  it("keeps year-specific festivals in the correct monthly and academic-year lists", () => {
    expect(tamilMonthOccasions(2027, 12).some(o => o.id === "vaikuntha-ekadashi")).toBe(false);
    expect(tamilMonthOccasions(2028, 1)).toContainEqual(expect.objectContaining({ id: "vaikuntha-ekadashi", monthDay: "01-08" }));
    expect(tamilMonthOccasions(2028, 12)).toContainEqual(expect.objectContaining({ id: "vaikuntha-ekadashi", monthDay: "12-27" }));
    expect(tamilMonthOccasions(2029, 1).filter(o => o.source === "").every(o => o.dateStatus === "computed")).toBe(true);
  });
  it("shows only Tamil festivals in Panchangam without filtering the school calendar", () => {
    expect(tamilPanchangamOccasions("2026-12-24").map(o => o.id)).not.toContain("human-solidarity");
    expect(tamilPanchangamOccasions("2026-12-24").map(o => o.title)).toContain("திருவாதிரை / ஆருத்ரா தரிசனம்");
    expect(calendarDetails("2026-12-24").occasions.length).toBeGreaterThan(0);
    expect(tamilPanchangamOccasions("2026-01-15").map(o => o.title)).toContain("தைப் பொங்கல்");
    expect(tamilPanchangamOccasions("2026-12-25")).toEqual([]);
  });
  it("includes source-backed Vaikuntha Ekadashi only in its confirmed year", () => {
    expect(tamilPanchangamOccasions("2026-12-20")).toEqual([expect.objectContaining({ title: "வைகுண்ட ஏகாதசி", dateStatus: "verified" })]);
    expect(tamilPanchangamOccasions("2027-12-20").some(o => o.id === "vaikuntha-ekadashi")).toBe(false);
    expect(tamilPanchangamOccasions("2026-08-03").map(o => o.title)).toContain("ஆடிப்பெருக்கு");
  });
  it("handles zero and two Vaikuntha Ekadashis in a Gregorian year", () => {
    expect(tamilAdditionalFestivalsForYear(2027).filter(o => o.id === "vaikuntha-ekadashi")).toEqual([]);
    expect(tamilAdditionalFestivalsForYear(2028).filter(o => o.id === "vaikuntha-ekadashi").map(o => o.monthDay)).toEqual(["01-08", "12-27"]);
  });
  it("uses separately reviewed Chennai dates instead of repeating last year's dates", () => {
    for (const [date, id] of [
      ["2027-02-06", "thai-amavasai"], ["2027-02-21", "masi-magam"],
      ["2027-03-15", "karadaiyan-nombu"], ["2027-05-20", "vaikasi-visakam"],
      ["2027-08-02", "aadi-amavasai"], ["2027-08-05", "andal-jayanthi"],
      ["2027-08-13", "varalakshmi-vratam"], ["2028-01-26", "thai-amavasai"],
      ["2028-03-10", "masi-magam"], ["2028-06-05", "vaikasi-visakam"],
      ["2028-07-25", "andal-jayanthi"], ["2028-08-02", "aadi-perukku"],
      ["2028-08-04", "varalakshmi-vratam"],
    ]) expect(tamilPanchangamOccasions(date)).toContainEqual(expect.objectContaining({ id, dateStatus: "verified" }));
    expect(tamilPanchangamOccasions("2027-01-18").some(o => o.id === "thai-amavasai")).toBe(false);
  });
  it("calculates unreviewed years independently and never labels calculations verified", () => {
    for (const year of [2029, 2030, 2075]) {
      const entries = tamilAdditionalFestivalsForYear(year);
      expect(entries.length).toBeGreaterThan(5);
      expect(entries.every(o => o.dateStatus === "computed" && o.source === "")).toBe(true);
      expect(new Set(entries.map(o => `${o.id}:${o.monthDay}`)).size).toBe(entries.length);
      for (const entry of entries) expect(validCalendarDate(`${year}-${entry.monthDay}`)).toBe(true);
      const ekadashi = entries.find(o => o.id === "vaikuntha-ekadashi");
      if (ekadashi) {
        const p = calculateDatePanchangam(`${year}-${ekadashi.monthDay}`);
        expect(p.tamilMonth).toContain("Margazhi");
        expect(p.tithi).toContain("Ekadashi");
        expect(p.paksham).toContain("Shukla");
      }
    }
    expect(tamilAdditionalFestivalsForYear(1899)).toEqual([]);
  });
  it("accepts leap dates only in actual leap years and rejects invalid civil dates", () => {
    expect(validCalendarDate("2028-02-29")).toBe(true);
    for (const value of ["2029-02-29", "2029-12-32", "2029-13-01", "1899-12-31", "2201-01-01", "not-a-date"]) {
      expect(validCalendarDate(value)).toBe(false);
    }
    expect(monthOccasions(2029, 2).some(o => o.monthDay === "02-29")).toBe(false);
  });
  it("includes each day of school holiday and exam ranges without leaking to adjacent dates", () => {
    expect(calendarDetails("2029-12-22").schoolEvents.map(e => e.title)).toContain("Winter Holidays");
    expect(calendarDetails("2029-12-31").schoolEvents.map(e => e.title)).toContain("Winter Holidays");
    expect(calendarDetails("2029-12-21").schoolEvents.map(e => e.title)).not.toContain("Winter Holidays");
    expect(matchesDayRange("1-15", 15)).toBe(true);
    expect(matchesDayRange("1-15", 16)).toBe(false);
  });
  it("shows actual observances separately from provisional school Christmas activities", () => {
    expect(calendarDetails("2029-12-25").occasions.map(o => o.title)).toContain("Christmas");
    expect(calendarDetails("2029-12-15").schoolEvents.map(e => e.title)).toContain("Campus Christmas Gathering (Pre-Break)");
    expect(calendarDetails("2029-12-15").occasions.map(o => o.title)).not.toContain("Christmas");
    expect(calendarDetails("2029-12-07").occasions.map(o => o.title)).toContain("International Civil Aviation Day");
  });
  it("keeps computed festivals distinguishable from source-backed dates", () => {
    const festival = monthOccasions(2029, 10).find(o => o.category === "lunar");
    expect(festival).toBeDefined();
    expect(calendarDetails(`2029-${festival!.monthDay}`).occasions.find(o => o.id === festival!.id)?.dateStatus).toBe("computed");
  });
  it("calculates the chosen Chennai civil date at sunrise, with deterministic timings", () => {
    const future = calculateDatePanchangam("2029-12-25");
    expect(future.date).toBe("Tuesday, 25 December 2029");
    expect(future.day).toBe("Tuesday");
    expect(future.sunrise).toMatch(/^\d{2}:\d{2} AM$/);
    expect(future.sunset).toMatch(/^\d{2}:\d{2} PM$/);
    expect(future).toEqual(calculateDatePanchangam("2029-12-25"));
    expect(future.rahuKalam).not.toBe(calculateDatePanchangam("2029-12-24").rahuKalam);
    expect(calculateDatePanchangam("2028-02-29").date).toContain("29 February 2028");
    expect(() => calculateDatePanchangam("2029-02-29")).toThrow();
  });
});