import { NodeHtmlMarkdown } from "node-html-markdown";
import { parse } from "node-html-parser";
import { MARKDOWN_PATH, SEARCH_DOCS, SEARCH_HELP, searchEndpoint } from "@/lib/agents/http";
import { siteOrigin } from "@/lib/site-url";

const NOISE = "script, style, svg, button, video, noscript, template, img, [aria-hidden=true], [role=timer]";
const converter = new NodeHtmlMarkdown();

/** The page a visitor would see, as Markdown. src/proxy.ts sends requests with `Accept: text/markdown` and addresses ending in .md here. */
export async function GET(request: Request) {
  const path = request.headers.get(MARKDOWN_PATH) ?? "";
  if (!/^\/(?!\/|\\|api\/|admin)/.test(path)) return new Response("Not found", { status: 404 });
  const origin = await siteOrigin();
  // Always this server itself, never an address from the request.
  const page = await fetch(`http://127.0.0.1:${process.env.PORT ?? 3000}${path}`, { headers: { Accept: "text/html" }, redirect: "manual" });
  const location = page.headers.get("location");
  if (location) {
    const { pathname, search } = new URL(location, origin);
    return new Response(null, { status: page.status, headers: { Location: origin + pathname + search, Vary: "Accept" } });
  }

  const root = parse(await page.text());
  const main = root.querySelector("main");
  main?.querySelectorAll(NOISE).forEach((node) => node.remove());
  // Neighbouring elements are apart on screen; without a space their words would run together.
  const body = converter.translate((main?.innerHTML ?? "").replace(/<\/(span|p|b|strong|small|time|dt|dd|div|h[1-6])>/g, "$& "));
  const meta = (name: string) => JSON.stringify(root.querySelector(`meta[name="${name}"]`)?.getAttribute("content") ?? "");
  const text = `---
title: ${JSON.stringify(root.querySelector("title")?.text ?? "")}
description: ${meta("description")}
url: ${origin}${path.split("?")[0]}
agent:
  instructions: ${JSON.stringify(SEARCH_HELP)}
  endpoint: ${JSON.stringify(searchEndpoint(origin))}
  method: "GET"
  documentation: ${JSON.stringify(SEARCH_DOCS)}
---

${body.replaceAll("](/", `](${origin}/`).replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim()}
`;
  return new Response(text, {
    status: page.status,
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept", Link: `<${origin}${path.split("?")[0]}>; rel="canonical"`, "X-Markdown-Tokens": String(Math.ceil(text.length / 4)) },
  });
}
