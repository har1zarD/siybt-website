import { siteOrigin } from "@/lib/site-url";

// Named so that the policy is explicit: everyone may read and quote the public pages.
const AI_BOTS = [
  "OAI-SearchBot", "ChatGPT-User", "GPTBot", "Claude-SearchBot", "Claude-User", "ClaudeBot", "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot", "Applebot-Extended", "Amzn-SearchBot", "Amazonbot", "DuckAssistBot", "Meta-WebIndexer", "Meta-ExternalAgent", "Meta-ExternalFetcher", "MistralAI-User", "YouBot", "cohere-ai", "CCBot",
];
const RULES = `Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Allow: /api/v1/
Disallow: /api/
Disallow: /admin/`;

export async function GET() {
  const origin = await siteOrigin();
  const text = `User-agent: *
${RULES}

${AI_BOTS.map((bot) => `User-agent: ${bot}`).join("\n")}
${RULES}

Sitemap: ${origin}/sitemap.xml
Agentmap: ${origin}/.well-known/ai-catalog.json
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
