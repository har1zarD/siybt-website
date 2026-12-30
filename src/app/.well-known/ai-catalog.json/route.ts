import { reply } from "@/lib/agents/http";
import { CONTACT } from "@/lib/facts";
import { siteOrigin } from "@/lib/site-url";

export async function GET() {
  const origin = await siteOrigin();
  const { hostname } = new URL(origin);
  return reply({
    specVersion: "0.9",
    host: { displayName: CONTACT.organization, identifier: `did:web:${hostname}` },
    entries: [
      {
        identifier: `urn:air:${hostname}:tournament:mcp`,
        displayName: "BT Organization tournament server",
        description: "Schedule, clubs, results and courts of the youth basketball tournament in Sarajevo.",
        type: "application/mcp-server-card+json",
        url: `${origin}/mcp/server-card`,
        representativeQueries: [
          "When does KK Bosna play at the youth tournament in Sarajevo?",
          "Which U14 games are played on Saturday 23 January 2027?",
          "Where is the Goran Čengić hall in Sarajevo?",
        ],
      },
      {
        identifier: `urn:air:${hostname}:tournament:api`,
        displayName: "BT Organization tournament API",
        description: "Read-only JSON API with games, clubs, courts and tournament facts.",
        type: "application/vnd.oai.openapi+json",
        url: `${origin}/openapi.json`,
        representativeQueries: ["youth basketball tournament Sarajevo schedule API", "list of clubs at the Sarajevo youth basketball tournament"],
      },
      {
        identifier: `urn:air:${hostname}:youth-basketball-sarajevo:skill`,
        displayName: "Youth basketball in Sarajevo",
        description: "How to answer questions about BT Organization tournaments with live data.",
        type: "text/markdown",
        url: `${origin}/.well-known/agent-skills/youth-basketball-sarajevo/SKILL.md`,
        representativeQueries: ["youth basketball tournament in Sarajevo January 2027", "omladinski košarkaški turnir Sarajevo raspored"],
      },
    ],
  }, "application/ai-catalog+json");
}
