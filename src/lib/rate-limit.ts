export type Rule = { name: string; limit: number; windowSec: number };

export const RULES = {
  /** Contact and registration submissions, counted together. */
  forms: { name: "forms", limit: 5, windowSec: 10 * 60 },
  /** Wrong admin passwords. */
  login: { name: "login", limit: 10, windowSec: 15 * 60 },
} satisfies Record<string, Rule>;

const MAX_KEYS = 10_000;
const memory = new Map<string, { count: number; resetAt: number }>();

function countInMemory(key: string, windowSec: number, cost: number) {
  const now = Date.now();
  let entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowSec * 1000 };
    if (cost > 0) {
      if (memory.size >= MAX_KEYS) {
        for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
        // Still full of live entries: drop the oldest so memory stays bounded.
        if (memory.size >= MAX_KEYS) memory.delete(memory.keys().next().value!);
      }
      memory.set(key, entry);
    }
  }
  entry.count += cost;
  return { count: entry.count, ttlMs: entry.resetAt - now };
}

/** Shared across all server instances. Returns null when Redis is not configured or not reachable. */
async function countInRedis(key: string, windowSec: number, cost: number) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url}/multi-exec`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([
        ["INCRBY", key, cost],
        ["EXPIRE", key, windowSec, "NX"],
        ["PTTL", key],
      ]),
      signal: AbortSignal.timeout(1000),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const [count, , ttl] = (await res.json()) as { result: number }[];
    if (typeof count?.result !== "number" || typeof ttl?.result !== "number") throw new Error("bad reply");
    return { count: count.result, ttlMs: ttl.result };
  } catch (e) {
    console.error("rate-limit: redis failed, using memory", e);
    return null;
  }
}

/** Vercel sets x-real-ip itself, so a visitor cannot fake it. One IPv6 user owns a whole /64. */
export function clientIp(headers: Headers) {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array(Math.max(0, 8 - left.length - right.length)).fill("0");
  return [...left, ...zeros, ...right].slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

/**
 * Adds `cost` to the visitor's counter (0 only checks it).
 * Returns the seconds left to wait when over the limit, otherwise 0.
 */
export async function rateLimit(headers: Headers, rule: Rule, cost: 0 | 1 = 1) {
  const key = `rl:${rule.name}:${clientIp(headers)}`;
  const { count, ttlMs } =
    (await countInRedis(key, rule.windowSec, cost)) ?? countInMemory(key, rule.windowSec, cost);
  return count > rule.limit ? Math.max(1, Math.ceil(ttlMs / 1000)) : 0;
}
