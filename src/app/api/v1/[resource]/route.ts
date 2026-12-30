import type { NextRequest } from "next/server";
import { clubs, games, search, tournament, venues } from "@/lib/agents/data";
import { reply } from "@/lib/agents/http";
import { siteOrigin } from "@/lib/site-url";

/** Public read-only data. Described in src/app/openapi.json/route.ts. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const origin = await siteOrigin();
  const query = (name: string) => request.nextUrl.searchParams.get(name)?.slice(0, 200) || undefined;
  const live = { "Cache-Control": "public, max-age=30" };
  switch (resource) {
    case "health": return reply({ status: "ok" }, undefined, { "Cache-Control": "no-store" });
    case "tournament": return reply(tournament(origin));
    case "games": {
      const list = games(origin, { club: query("club"), category: query("category"), day: query("day"), court: query("court") });
      return reply({ count: list.length, games: list }, undefined, live);
    }
    case "clubs": {
      const list = clubs(origin, query("q"));
      return reply({ count: list.length, clubs: list });
    }
    case "venues": return reply({ venues: venues() });
    case "search": return reply({ results: search(origin, query("q") ?? "") });
  }
  return Response.json({ error: "not_found", documentation: `${origin}/openapi.json` }, { status: 404, headers: { "Access-Control-Allow-Origin": "*" } });
}
