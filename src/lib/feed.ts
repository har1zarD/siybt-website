import { POSTS } from "@/content/blog";
import type { Lang } from "@/i18n/lang";
import { CONTACT } from "@/lib/facts";
import { feedUrl, languageUrls, pageCopy, postUrls } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";

const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** RSS of the guides in one language. */
export async function feed(lang: Lang) {
  const origin = await siteOrigin();
  const { title, description } = pageCopy("/blog", lang);
  const dated = POSTS.map((post) => ({ post, date: new Date(post.updated ?? post.published) })).sort((a, b) => b.date.getTime() - a.date.getTime());
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${xml(`${CONTACT.organization}: ${title}`)}</title>
<link>${languageUrls("/blog", origin)[lang]}</link>
<description>${xml(description)}</description>
<language>${lang}</language>
<lastBuildDate>${dated[0].date.toUTCString()}</lastBuildDate>
<atom:link href="${feedUrl(lang, origin)}" rel="self" type="application/rss+xml"/>
${dated.map(({ post, date }) => `<item>
<title>${xml(post[lang].title)}</title>
<link>${postUrls(post, origin)[lang]}</link>
<guid>${postUrls(post, origin)[lang]}</guid>
<pubDate>${date.toUTCString()}</pubDate>
<description>${xml(post[lang].description)}</description>
</item>`).join("\n")}
</channel>
</rss>
`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
