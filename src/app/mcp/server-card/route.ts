import { reply } from "@/lib/agents/http";
import { MCP_INFO } from "@/lib/agents/mcp";
import { siteOrigin } from "@/lib/site-url";

export async function GET() {
  const origin = await siteOrigin();
  return reply({
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    ...MCP_INFO,
    description: "Schedule, clubs, results and courts of the youth basketball tournament in Sarajevo.",
    websiteUrl: origin,
    remotes: [{ type: "streamable-http", url: `${origin}/mcp` }],
  }, "application/mcp-server-card+json");
}
