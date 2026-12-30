import { reply } from "@/lib/agents/http";
import { skillText } from "@/lib/agents/skill";
import { siteOrigin } from "@/lib/site-url";

export const GET = async () => reply(skillText(await siteOrigin()), "text/markdown; charset=utf-8");
