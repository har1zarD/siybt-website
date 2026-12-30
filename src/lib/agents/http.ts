const PUBLIC = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" };

export const reply = (body: unknown, type = "application/json", headers: HeadersInit = {}) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body, null, 2), {
    headers: { "Content-Type": type, ...PUBLIC, ...headers },
  });

export const SEARCH_HELP = "Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.";
export const SEARCH_DOCS = "https://developers.cloudflare.com/ai-search/how-to/search-for-agents/";
export const searchEndpoint = (origin: string) => `${origin}/.well-known/search?q={query}`;

/** Sent with every page so that programs find the machine-readable side of the site. */
export const DISCOVERY_LINKS = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  '</openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
  '</llms.txt>; rel="describedby"; type="text/plain"',
].join(", ");

/** Request header in which src/proxy.ts passes the address of the page to turn into Markdown. */
export const MARKDOWN_PATH = "x-markdown-path";
