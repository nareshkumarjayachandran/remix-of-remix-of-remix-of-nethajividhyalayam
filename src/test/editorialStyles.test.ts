import { describe, it, expect } from "vitest";
import { EDITORIAL_STYLES, resolveEditorialStyle, editorialPhotoPrompt, editorialGreeting } from "@/lib/editorialStyles";
import { parseEditorialTitle } from "@/lib/bannerTitle";
describe("Reference-inspired editorial structures", () => {
  it("provides separate structures for all seven new reference themes", () => {
    for (const id of ["chess", "family", "admissions", "values", "welcome", "achievement"]) expect(resolveEditorialStyle(id).id).toBe(id);
    expect(new Set(EDITORIAL_STYLES.map(s => s.id)).size).toBe(10);
  });
  it("falls back to the existing midnight structure", () => expect(resolveEditorialStyle("unknown").id).toBe("spotlight"));
  it("keeps reference branding and unsupported school claims out of every generated prompt", () => {
    for (const style of EDITORIAL_STYLES) {
      const prompt = editorialPhotoPrompt(style.id);
      expect(prompt).toContain(style.photo);
      expect(prompt).toContain("without lettering, school emblems, contact details");
      expect(prompt).not.toMatch(/Medavakkam|2016@gmail|\.com|CBSE|25 Years|No Donation/i);
    }
  });
  it("cleans decorative greeting separators without changing the words", () => {
    expect(editorialGreeting("—— HAPPY ——")).toBe("HAPPY");
    expect(editorialGreeting("Let their dreams grow")).toBe("Let their dreams grow");
    expect(parseEditorialTitle("Happy Father's Day")).toEqual({prefix:"HAPPY",hero:"FATHER'S",suffix:"DAY"});
  });
});
