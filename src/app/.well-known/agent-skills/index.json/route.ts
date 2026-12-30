import { createHash } from "node:crypto";
import { reply } from "@/lib/agents/http";
import { SKILL, skillText } from "@/lib/agents/skill";
import { siteOrigin } from "@/lib/site-url";

export async function GET() {
  const text = skillText(await siteOrigin());
  return reply({
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: [{
      ...SKILL, type: "skill-md", url: `/.well-known/agent-skills/${SKILL.name}/SKILL.md`,
      digest: `sha256:${createHash("sha256").update(text).digest("hex")}`,
    }],
  });
}
