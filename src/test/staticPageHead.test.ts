import { describe, expect, it } from "vitest";
import { renderStaticPageHead } from "@/lib/staticPageHead";

describe("Hostinger page identity without JavaScript", () => {
  it("gives a leaf page its own canonical and social URL in served HTML", () => {
    const shell = '<html><head><title>School</title><meta property="og:url" content="https://nethajividhyalayam.org/" /></head><body><div id="root"></div></body></html>';
    const html = renderStaticPageHead(shell, "/admissions");
    expect(html).toContain('rel="canonical" href="https://nethajividhyalayam.org/admissions"');
    expect(html).toContain('property="og:url" content="https://nethajividhyalayam.org/admissions"');
  });
});