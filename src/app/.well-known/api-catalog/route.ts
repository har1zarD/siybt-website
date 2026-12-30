import { reply } from "@/lib/agents/http";
import { siteOrigin } from "@/lib/site-url";

/** RFC 9727 */
export async function GET() {
  const origin = await siteOrigin();
  return reply({
    linkset: [{
      anchor: `${origin}/api/v1/`,
      "service-desc": [{ href: `${origin}/openapi.json`, type: "application/vnd.oai.openapi+json" }],
      "service-doc": [{ href: `${origin}/llms.txt`, type: "text/plain" }],
      status: [{ href: `${origin}/api/v1/health`, type: "application/json" }],
    }],
  }, 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"');
}
