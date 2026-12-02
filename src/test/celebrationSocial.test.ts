import { describe, expect, it } from "vitest";
import { buildMetaErrorSummary, hasCelebrationStaffRole, isAllowedCelebrationWebhook, isValidMetaNumericId, resolveDirectMetaConfig, socialCaption, validateSocialSelection } from "../../supabase/functions/_shared/celebrationSocial";

describe("celebration social posting", () => {
  it("permits only protected staff/admin roles", () => {
    expect(hasCelebrationStaffRole(["staff"])).toBe(true);
    expect(hasCelebrationStaffRole(["admin", "user"])).toBe(true);
    expect(hasCelebrationStaffRole(["user"])).toBe(false);
    expect(hasCelebrationStaffRole([])).toBe(false);
  });
  it("accepts Make/Zapier HTTPS URLs but rejects arbitrary destinations", () => {
    expect(isAllowedCelebrationWebhook("https://hook.eu2.make.com/example")).toBe(true);
    expect(isAllowedCelebrationWebhook("https://hooks.zapier.com/hooks/catch/example")).toBe(true);
    for (const url of ["http://hook.eu2.make.com/test", "https://hook.eu2.make.com.attacker.com/test", "https://localhost/test", "https://user:pass@hook.eu2.make.com/test", "invalid"]) expect(isAllowedCelebrationWebhook(url)).toBe(false);
  });
  it("uses the selected English, Tamil, or bilingual caption", () => {
    expect(socialCaption("Welcome", "வணக்கம்", "en")).toBe("Welcome");
    expect(socialCaption("Welcome", "வணக்கம்", "ta")).toBe("வணக்கம்");
    expect(socialCaption("Welcome", "வணக்கம்", "bilingual")).toBe("Welcome\n\nவணக்கம்");
  });
  it("allows selective Facebook/Instagram posting, not empty or unknown platforms", () => {
    expect(validateSocialSelection(["facebook"], "Welcome")).toBeNull();
    expect(validateSocialSelection(["instagram"], "Welcome")).toBeNull();
    expect(validateSocialSelection(["facebook", "instagram"], "Welcome")).toBeNull();
    expect(validateSocialSelection([], "Welcome")).not.toBeNull();
    expect(validateSocialSelection(["youtube"], "Welcome")).not.toBeNull();
    expect(validateSocialSelection(["facebook", "facebook"], "Welcome")).not.toBeNull();
  });
  it("enforces the Instagram caption limit and rejects blank captions", () => {
    expect(validateSocialSelection(["instagram"], "A".repeat(2200))).toBeNull();
    expect(validateSocialSelection(["instagram"], "A".repeat(2201))).not.toBeNull();
    expect(validateSocialSelection(["facebook"], "A".repeat(2201))).toBeNull();
    expect(validateSocialSelection(["facebook"], " ")).not.toBeNull();
  });
  it("validates Meta numeric IDs and direct Meta configuration", () => {
    expect(isValidMetaNumericId("123456789012345")).toBe(true);
    expect(isValidMetaNumericId("123")).toBe(false);
    expect(isValidMetaNumericId("12345/photos")).toBe(false);
    const token = "EAABsbCS1iHgBA1234567890abcdef";
    expect(resolveDirectMetaConfig({ token, facebookPageId: "123456789012345", instagramAccountId: "" })).toMatchObject({
      facebookReady: true,
      instagramReady: false,
      anyReady: true,
    });
    expect(resolveDirectMetaConfig({ token: "short", facebookPageId: "123456789012345", instagramAccountId: "17841400000000000" }).anyReady).toBe(false);
  });
  it("extracts safe Meta API error summaries without leaking URLs", () => {
    const summary = buildMetaErrorSummary(400, JSON.stringify({ error: { message: "Invalid OAuth access token for https://secret.example/img.jpg", code: 190 } }));
    expect(summary).toContain("code 190");
    expect(summary).not.toContain("https://secret.example");
    expect(buildMetaErrorSummary(500, "not-json")).toBe("Meta API returned HTTP 500");
  });
});