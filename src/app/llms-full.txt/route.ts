import { POSTS } from "@/content/blog";
import { routing } from "@/i18n/routing";
import { FAQ_ROUTES, faqsFor } from "@/content/faq";
import { CONTACT } from "@/lib/facts";
import { languageUrls, pageCopy, pathFor, postUrls } from "@/lib/seo";
import { siteOrigin } from "@/lib/site-url";

const NAMES = { en: "English", bs: "Bosanski", tr: "Türkçe" } as const;

/** All guides and answers in one file. */
export async function GET() {
  const origin = await siteOrigin();
  const parts = routing.locales.map((lang) => `# ${NAMES[lang]}

${POSTS.map((post) => `## ${post[lang].title}

Source: ${postUrls(post, origin)[lang]}

${post[lang].body.trim().replace(/^## /gm, "### ").replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${origin}${pathFor(path, lang)})`)}`).join("\n\n")}

## FAQ

${FAQ_ROUTES.map((route) => `### ${pageCopy(route, lang).title}

Source: ${languageUrls(route, origin)[lang]}

${faqsFor(route, lang).map(({ q, a }) => `**${q}** ${a}`).join("\n\n")}`).join("\n\n")}`);
  const text = `# ${CONTACT.organization}: full text\n\nShort version with facts and links: ${origin}/llms.txt\n\n${parts.join("\n\n")}\n`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
