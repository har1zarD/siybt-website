import { reply } from "@/lib/agents/http";
import { CONTACT } from "@/lib/facts";
import { siteOrigin } from "@/lib/site-url";

/** Personal Agent Protocol: public data only, there is nothing to sign in to. */
export async function GET() {
  const origin = await siteOrigin();
  return reply({
    protocol_version: "1.0",
    organization: { name: CONTACT.organization, domain: new URL(origin).hostname },
    apis: [
      { type: "mcp", url: `${origin}/mcp`, description: "Games, clubs, courts and facts of the youth basketball tournament in Sarajevo. Read only." },
      { type: "openapi", url: `${origin}/openapi.json`, description: "The same data as a read-only JSON API." },
    ],
    web: {},
  });
}
