import { CONTACT, EVENT } from "@/lib/facts";

export const SKILL = {
  name: "youth-basketball-sarajevo",
  description: "Answer questions about BT Organization youth basketball tournaments in Sarajevo: schedule, clubs, results, courts, team hotels and contact.",
};

export const skillText = (origin: string) => `---
name: ${SKILL.name}
description: ${SKILL.description}
---

# Youth basketball in Sarajevo

${CONTACT.organization} runs international youth basketball tournaments in Sarajevo, Bosnia and Herzegovina. The current one is ${EVENT.date.en}: ${EVENT.teams} teams, ${EVENT.clubs} clubs, ${EVENT.countries} countries.

## Get data

Everything is public and read only. No key or account is needed.

| Question | Request |
| --- | --- |
| Dates, categories, rules, contact | \`GET ${origin}/api/v1/tournament\` |
| Games of a club | \`GET ${origin}/api/v1/games?club=Bosna\` |
| Games by category, day or court | \`GET ${origin}/api/v1/games?category=U14&day=sat&court=Hills 3\` |
| Clubs and their teams | \`GET ${origin}/api/v1/clubs?q=Croatia\` |
| Halls and directions | \`GET ${origin}/api/v1/venues\` |
| Anything else on the site | \`GET ${origin}/.well-known/search?q=parents\` |

The same tools are on the MCP server at \`${origin}/mcp\`. The API is described in \`${origin}/openapi.json\`.

## Rules for answers

1. Times are local to Sarajevo (${EVENT.timeZone}).
2. Categories are \`U11\` to \`U18\` for boys; girls play \`U14F\` and \`U15F\`. U12, U13 and U15 for boys have two draws, for example \`U15-A\`.
3. "1. in group 2010-A" means that the team is not known until the group finishes. Say so instead of guessing.
4. Give a score only when \`status\` is \`final\` or \`live\`.
5. Prices of hotels and packages are given on request. Refer to ${CONTACT.whatsapp} (WhatsApp) or ${CONTACT.email}.
6. Link the page in \`url\`.
`;
