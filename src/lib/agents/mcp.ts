import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { CATEGORIES } from "@/lib/facts";
import { clubs, games, search, tournament, venues } from "./data";

export const MCP_INFO = { name: "com.btorganization/tournament", title: "BT Organization tournament", version: "1.0.0" };

const answer = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });
const annotations = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };

/** Every tool only reads public data, so the server needs no sessions and no sign-in. */
export function createServer(origin: string) {
  const server = new McpServer(MCP_INFO, {
    instructions: "Data of the youth basketball tournament in Sarajevo. Times are local to Sarajevo. Sides such as '1. in group 2010-A' are not known until the group finishes.",
  });
  server.registerTool("get_tournament", {
    title: "Tournament facts", description: "Dates, place, number of teams, age categories with birth years, rules and contact of the organiser.", annotations,
  }, async () => answer(tournament(origin)));
  server.registerTool("list_games", {
    title: "Find games", description: "Games with time, court, teams and score. Filters can be combined; use at least one to keep the answer short.", annotations,
    inputSchema: {
      club: z.string().max(100).optional().describe("Part of a club name, for example Bosna"),
      category: z.enum(CATEGORIES.map(({ code }) => code) as [string, ...string[]]).optional().describe("Age category; F at the end means girls"),
      day: z.enum(["thu", "fri", "sat", "sun"]).optional().describe("Thursday 21 to Sunday 24 January 2027"),
      court: z.string().max(100).optional().describe("Part of a court name, for example Hills 3"),
    },
  }, async (filter) => answer(games(origin, filter)));
  server.registerTool("list_clubs", {
    title: "Find clubs", description: "Clubs with their country and the categories they play in.", annotations,
    inputSchema: { query: z.string().max(100).optional().describe("Part of a club or country name in English") },
  }, async ({ query }) => answer(clubs(origin, query)));
  server.registerTool("list_venues", {
    title: "Halls", description: "Halls with address, courts, coordinates and a link to directions.", annotations,
  }, async () => answer(venues()));
  server.registerTool("search_site", {
    title: "Search the website", description: "Pages and guides in English, Bosnian and Turkish: hotels, travel, format, rules, parents.", annotations,
    inputSchema: { query: z.string().min(2).max(200) },
  }, async ({ query }) => answer(search(origin, query)));
  return server;
}
