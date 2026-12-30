import { reply } from "@/lib/agents/http";
import { CATEGORIES, CONTACT, COURTS } from "@/lib/facts";
import { siteOrigin } from "@/lib/site-url";

const text = (name: string, description: string, more: object = {}, required = false) =>
  ({ name, in: "query", required, description, schema: { type: "string", ...more } });
const list = (properties: Record<string, unknown>) => ({ type: "array", items: { type: "object", properties } });
const string = { type: "string" };
const integer = { type: "integer" };

const operation = (operationId: string, summary: string, properties: Record<string, unknown>, parameters: object[] = []) => ({
  get: {
    operationId, summary, parameters,
    responses: { 200: { description: "OK", content: { "application/json": { schema: { type: "object", properties } } } } },
  },
});

export async function GET() {
  const origin = await siteOrigin();
  return reply({
    openapi: "3.1.0",
    info: {
      title: `${CONTACT.organization} tournament API`, version: "1.0.0",
      description: "Public read-only data of the youth basketball tournament in Sarajevo. No key is needed. Times are local to Sarajevo; `start` is UTC.",
      contact: { name: CONTACT.organization, email: CONTACT.email, url: origin },
    },
    servers: [{ url: `${origin}/api/v1` }],
    security: [],
    paths: {
      "/tournament": operation("getTournament", "Dates, size, categories and contact", {
        name: string, organiser: string, startDate: { type: "string", format: "date" }, endDate: { type: "string", format: "date" },
        teams: integer, clubs: integer, games: integer, categories: list({ code: string, name: string, birthYear: integer }),
      }),
      "/games": operation("listGames", "Games with times, courts and scores", {
        count: integer,
        games: list({
          id: integer, date: string, time: string, start: { type: "string", format: "date-time" }, court: string, category: string, stage: string,
          home: string, away: string, status: { type: "string", enum: ["scheduled", "live", "final"] },
          score: { type: ["array", "null"], items: integer }, streamed: { type: "boolean" }, url: string,
        }),
      }, [
        text("club", "Part of a club name, with or without accents"),
        text("category", "Category code", { enum: CATEGORIES.map(({ code }) => code) }),
        text("day", "thu, fri, sat, sun or a date such as 2027-01-23"),
        text("court", `Part of a court name: ${COURTS.join(", ")}`),
      ]),
      "/clubs": operation("listClubs", "Clubs with their teams", {
        count: integer, clubs: list({ name: string, country: { type: ["string", "null"] }, teams: list({ category: string, group: string, url: string }) }),
      }, [text("q", "Part of a club or country name")]),
      "/venues": operation("listVenues", "Halls with addresses and coordinates", {
        venues: list({ name: string, address: string, courts: { type: "array", items: string }, latitude: { type: "number" }, longitude: { type: "number" } }),
      }),
      "/search": operation("searchSite", "Search all pages and guides", { results: list({ title: string, description: string, url: string }) }, [text("q", "Words to look for", {}, true)]),
      "/health": operation("getHealth", "Status of the API", { status: string }),
    },
  }, "application/vnd.oai.openapi+json");
}
