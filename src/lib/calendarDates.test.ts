import { describe, expect, it } from "vitest";
import { calendarDetails, matchesDayRange, monthOccasions, validCalendarDate, tamilPanchangamOccasions } from "./calendarDates";
import { calculateDatePanchangam } from "./panchangam";

describe("selected-date school calendar", () => {
  it("shows only Tamil festivals in Panchangam without filtering the school calendar", () => {
    expect(tamilPanchangamOccasions("2026-12-24")).toEqual([]);
    expect(calendarDetails("2026-12-24").occasions.length).toBeGreaterThan(0);
    expect(tamilPanchangamOccasions("2026-01-15").map(o => o.title)).toContain("தைப் பொங்கல்");
    expect(tamilPanchangamOccasions("2026-12-25")).toEqual([]);
  });
  it("includes source-backed Vaikuntha Ekadashi only in its confirmed year", () => {
    expect(tamilPanchangamOccasions("2026-12-20")).toEqual([expect.objectContaining({ title: "வைகுண்ட ஏகாதசி", dateStatus: "verified" })]);
    expect(tamilPanchangamOccasions("2027-12-20").some(o => o.id === "vaikuntha-ekadashi")).toBe(false);
    expect(tamilPanchangamOccasions("2026-08-03").map(o => o.title)).toContain("ஆடிப்பெருக்கு");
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