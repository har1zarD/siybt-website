import type { NextRequest } from "next/server";
import { search } from "@/lib/agents/data";
import { reply } from "@/lib/agents/http";
import { siteOrigin } from "@/lib/site-url";

export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 200).replace(/\s+/g, " ").trim();
  const hits = search(await siteOrigin(), query);
  const list = hits.map(({ title, description, url }, i) => `## ${i + 1}. [${title}](${url})\n\n${description}`).join("\n\n");
  const shown = query.replace(/[\\`*_[\]<>#]/g, "");
  const body = query
    ? `# Search results\n\nQuery: ${shown}\n\n${list || "Nothing found. Try a club name, a category such as U14, or a word like schedule, hotel or court."}\n`
    : "# Search results\n\nAdd a query: `/.well-known/search?q=u14 schedule`\n";
  return reply(body, "text/markdown; charset=utf-8", { "Accept-Query": "text/markdown", "X-Robots-Tag": "noindex" });
}
