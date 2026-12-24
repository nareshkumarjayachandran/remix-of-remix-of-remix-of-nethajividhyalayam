/** Return only approved diagnostics, never Google's raw message, URLs or project metadata. */
export function googleTranslationError(httpStatus: number, data: unknown) {
  const error = (data as any)?.error;
  const reasons = [...(Array.isArray(error?.details) ? error.details : []), ...(Array.isArray(error?.errors) ? error.errors : [])]
    .map((item: any) => typeof item?.reason === "string" ? item.reason : "");
  // Older Google responses provide the cause only in their message. Inspect it but never return/log it.
  const message = typeof error?.message === "string" ? error.message.toLowerCase() : "";
  let reason = "UNKNOWN";
  let advice = "Google did not return a usable translation. Try again; if this continues, check Google Cloud Translation settings.";
  if (reasons.includes("API_KEY_INVALID") || /api key not valid|invalid api key/.test(message)) {
    reason = "API_KEY_INVALID"; advice = "The Google translation key is invalid. The school administrator needs to replace the saved key.";
  } else if (reasons.includes("SERVICE_DISABLED") || /has not been used|api.*disabled/.test(message)) {
    reason = "SERVICE_DISABLED"; advice = "Cloud Translation API is disabled or has not been enabled for this key's Google Cloud project. Ask the school administrator to enable it.";
  } else if (reasons.includes("BILLING_DISABLED") || /billing.*disabled|billing.*enabled|billing.*required/.test(message)) {
    reason = "BILLING_DISABLED"; advice = "Google requires active billing for this translation request. Ask the school administrator to check billing and costs before enabling anything.";
  } else if (reasons.some(r => ["API_KEY_HTTP_REFERRER_BLOCKED", "API_KEY_IP_ADDRESS_BLOCKED", "API_KEY_SERVICE_BLOCKED"].includes(r)) || /referer|referrer|ip address.*blocked|api.*blocked/.test(message)) {
    reason = reasons.find(r => ["API_KEY_HTTP_REFERRER_BLOCKED", "API_KEY_IP_ADDRESS_BLOCKED", "API_KEY_SERVICE_BLOCKED"].includes(r)) || "KEY_RESTRICTION";
    advice = "The Google key's restrictions block this server request. Ask the school administrator to review the key's allowed applications and Cloud Translation API access.";
  } else if (httpStatus === 429 || reasons.some(r => ["RATE_LIMIT_EXCEEDED", "QUOTA_EXCEEDED", "dailyLimitExceeded", "userRateLimitExceeded"].includes(r)) || /quota|rate limit|daily limit/.test(message)) {
    reason = "QUOTA_EXCEEDED"; advice = "Google's translation quota or rate limit has been reached. Try later or ask the school administrator to check usage limits without increasing paid usage.";
  } else if (httpStatus === 400) {
    reason = "INVALID_ARGUMENT"; advice = "Google rejected the text or selected language pair. Try another language pair or a shorter sentence.";
  } else if (httpStatus === 401 || httpStatus === 403) {
    reason = "PERMISSION_DENIED"; advice = "Google denied access to translation. Ask the school administrator to check the key, its restrictions and API permissions.";
  } else if (httpStatus >= 500) {
    reason = "GOOGLE_UNAVAILABLE"; advice = "Google translation is temporarily unavailable. Please try again later.";
  }
  return { error: `Google translation failed (HTTP ${httpStatus}, ${reason}). ${advice}`, googleStatus: httpStatus, reason };
}