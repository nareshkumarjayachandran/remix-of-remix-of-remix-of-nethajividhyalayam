import { describe, expect, it } from "vitest";
import { getPageSeo } from "@/lib/pageSeo";
import posts from "@/data/blogPosts.json";

describe("school page identity", () => {
  it("keeps the chosen Hostinger school domain for the homepage", () => {
    expect(getPageSeo("/").canonical).toBe("https://nethajividhyalayam.org/");
  });
  it("identifies leaf pages themselves rather than the homepage", () => {
    for (const path of ["/admissions", "/events", "/academics/curriculum", "/kindle-reader", "/animated-presentation"]) {
      expect(getPageSeo(path).canonical).toBe(`https://nethajividhyalayam.org${path}`);
    }
  });
  it("identifies each published blog at its own URL", () => {
    for (const post of posts) {
      expect(getPageSeo(`/blog/${post.slug}`).canonical).toBe(`https://nethajividhyalayam.org/blog/${post.slug}`);
    }
  });
  it("normalizes a trailing slash without moving a leaf to the homepage", () => {
    expect(getPageSeo("/contact/").canonical).toBe("https://nethajividhyalayam.org/contact");
  });
});