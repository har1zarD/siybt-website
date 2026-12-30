import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createServer } from "@/lib/agents/mcp";
import { siteOrigin } from "@/lib/site-url";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Mcp-Method, Mcp-Name",
};
const MAX_BYTES = 64 * 1024;

const error = (status: number, message: string, headers: HeadersInit = {}) =>
  Response.json({ jsonrpc: "2.0", id: null, error: { code: -32000, message } }, { status, headers: { ...CORS, ...headers } });

export async function POST(request: Request) {
  const body = await request.text();
  if (body.length > MAX_BYTES) return error(413, "Request too large");
  const server = createServer(await siteOrigin());
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  const response = await transport.handleRequest(new Request(request.url, { method: "POST", headers: request.headers, body }));
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(CORS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, headers });
}

// No sessions, so there is no stream to open and nothing to close.
export const GET = () => error(405, "Use POST", { Allow: "POST, OPTIONS" });
export const DELETE = GET;
export const OPTIONS = () => new Response(null, { status: 204, headers: CORS });
