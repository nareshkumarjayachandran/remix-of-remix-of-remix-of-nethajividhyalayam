import { getPageSeo } from "./pageSeo";

const escapeAttribute = (value: string) => value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Preserve the app shell and assets while giving non-JavaScript crawlers each page's identity. */
export function renderStaticPageHead(html: string, pathname: string) {
  const seo = getPageSeo(pathname);
  let output = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttribute(seo.title)}</title>`);
  const values: Record<string, string> = {
    description: seo.description,
    "og:title": seo.title,
    "og:description": seo.description,
    "og:url": seo.canonical,
    "twitter:title": seo.title,
    "twitter:description": seo.description,
  };
  output = output.replace(/<meta\b[^>]*>/gi, (tag) => {
    const key = tag.match(/(?:name|property)="([^"]+)"/i)?.[1];
    const value = key ? values[key] : undefined;
    return value === undefined ? tag : tag.replace(/content="[^"]*"/i, `content="${escapeAttribute(value)}"`);
  });
  return output.replace(/<\/head>/i, `<link data-rh="true" rel="canonical" href="${escapeAttribute(seo.canonical)}" />\n</head>`);
}