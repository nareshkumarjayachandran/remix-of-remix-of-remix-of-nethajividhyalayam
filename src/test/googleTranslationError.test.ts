import { describe, expect, it } from "vitest";
import { googleTranslationError } from "../../supabase/functions/live-translate/googleError";

describe("safe Google translation diagnostics", () => {
  it.each([
    ["API_KEY_INVALID", "invalid"],
    ["SERVICE_DISABLED", "disabled"],
    ["BILLING_DISABLED", "billing"],
    ["API_KEY_HTTP_REFERRER_BLOCKED", "restrictions"],
    ["API_KEY_IP_ADDRESS_BLOCKED", "restrictions"],
    ["API_KEY_SERVICE_BLOCKED", "restrictions"],
  ])("explains %s without leaking provider metadata", (reason, advice) => {
    const result = googleTranslationError(403, { error: { message: "private-key project-123 https://private.example", details: [{ reason, metadata: { key: "private-key" } }] } });
    expect(result.reason).toBe(reason);
    expect(result.error).toContain(advice);
    expect(JSON.stringify(result)).not.toMatch(/private-key|project-123|private\.example/);
  });
  it("recognizes older message-only API errors without returning their text", () => {
    const result = googleTranslationError(400, { error: { message: "API key not valid: secret-value" } });
    expect(result.reason).toBe("API_KEY_INVALID");
    expect(result.error).not.toContain("secret-value");
  });
  it.each([[429, "QUOTA_EXCEEDED"], [400, "INVALID_ARGUMENT"], [403, "PERMISSION_DENIED"], [503, "GOOGLE_UNAVAILABLE"], [200, "UNKNOWN"]])("handles HTTP %s safely", (status, reason) => {
    expect(googleTranslationError(status as number, null).reason).toBe(reason);
  });
});