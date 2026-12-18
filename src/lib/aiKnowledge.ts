import posts from "../data/blogPosts.json";
import { getPageSeo } from "./pageSeo";
import { websiteFeatures } from "../../supabase/functions/school-chat/websiteKnowledge";

type Post = { title: string; slug: string; excerpt: string; category: string; published_date: string; content: string };

const plain = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/** Builds the public knowledge file the Nethaji AI assistant reads after every publish. */
export function buildAiKnowledge(routes: string[]) {
  const pages = routes
    .filter((route) => !route.startsWith("/blog/"))
    .map((path) => {
      const seo = getPageSeo(path);
      return { path, title: seo.title.replace(/ \| Nethaji Vidhyalayam$/, ""), description: seo.description };
    });
  const blogs = (posts as Post[]).map((post) => ({
    path: `/blog/${post.slug}`,
    title: post.title,
    category: post.category,
    date: post.published_date,
    summary: post.excerpt,
    content: plain(post.content ?? "").slice(0, 1800),
  }));
  return { generatedAt: new Date().toISOString(), pages, blogs, features: websiteFeatures };
}
