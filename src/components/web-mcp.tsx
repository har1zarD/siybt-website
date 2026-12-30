"use client";

import { useEffect } from "react";

type Schema = { type: "object"; properties?: Record<string, object>; required?: string[] };
type Tool = { name: string; title: string; description: string; inputSchema: Schema; execute: (input: Record<string, string>) => Promise<unknown> };
type Options = { signal: AbortSignal };
type AgentWindow = Window & { toolManager?: { registerTool(tool: object, options: Options): unknown } };
type Context = { registerTool?(tool: object, options: Options): unknown };

const text = (description: string) => ({ type: "string", description });

async function read(resource: string, input: Record<string, string>) {
  const response = await fetch(`/api/v1/${resource}?${new URLSearchParams(input)}`);
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

const TOOLS: Tool[] = [
  {
    name: "search_site", title: "Search the website", description: "Search pages, guides and teams of BT Organization youth basketball tournaments in Sarajevo.",
    inputSchema: { type: "object", properties: { q: text("Words to look for") }, required: ["q"] },
    execute: ({ q }) => read("search", { q }),
  },
  {
    name: "find_games", title: "Find games", description: "Find tournament games with time, court, teams and score. Combine filters to narrow the list.",
    inputSchema: {
      type: "object",
      properties: {
        club: text("Part of a club name"), category: text("Category such as U14, U15-A or U14F for girls"),
        day: text("thu, fri, sat or sun"), court: text("Part of a court name such as Hills 3"),
      },
    },
    execute: (input) => read("games", Object.fromEntries(Object.entries(input).filter(([, value]) => value))),
  },
  {
    name: "get_tournament", title: "Tournament facts", description: "Dates, place, age categories, rules and contact of the organiser.",
    inputSchema: { type: "object", properties: {} },
    execute: () => read("tournament", {}),
  },
];

/** Offers the site's main actions to AI agents in the browser (WebMCP), where the browser supports it. */
export function WebMcp() {
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const annotations = { readOnlyHint: true };
    const manager = (window as AgentWindow).toolManager;
    const context = (document as Document & { modelContext?: Context }).modelContext ?? (navigator as Navigator & { modelContext?: Context }).modelContext;
    for (const { name, title, description, inputSchema, execute } of TOOLS) {
      const registered = manager
        ? manager.registerTool({ name, naturalLanguageProperties: { title, description, inputSchema, outputSchema: { type: "object" }, annotations }, execute }, options)
        : context?.registerTool?.({
          name, title, description, inputSchema, annotations,
          execute: async (input: Record<string, string>) => ({ content: [{ type: "text", text: JSON.stringify(await execute(input)) }] }),
        }, options);
      Promise.resolve(registered).catch(() => {});
    }
    return () => controller.abort();
  }, []);
  return null;
}
