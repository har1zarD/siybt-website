import { reply } from "@/lib/agents/http";
import { CONTACT } from "@/lib/facts";
import { siteOrigin } from "@/lib/site-url";

export async function GET() {
  const origin = await siteOrigin();
  return reply(`# ${CONTACT.organization} auth.md

For AI agents and other programs that read ${origin}.

## No registration

All data for programs is public and read only. There are no accounts, API keys, tokens or OAuth servers, so there is nothing to register and no registration endpoint. Send requests without an \`Authorization\` header.

- API: ${origin}/api/v1/ (described in ${origin}/openapi.json)
- MCP server: ${origin}/mcp (streamable HTTP)
- Search: ${origin}/.well-known/search?q={query}

## Not for agents

\`/admin\` is for the organiser's staff only. Access is not given to agents.

Questions: ${CONTACT.email}
`, "text/markdown; charset=utf-8");
}
