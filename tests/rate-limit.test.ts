import assert from "node:assert/strict";
import test, { afterEach, mock } from "node:test";
import { clientIp, rateLimit } from "../src/lib/rate-limit";

const from = (ip: string) => new Headers({ "x-real-ip": ip });
const rule = { name: "test", limit: 2, windowSec: 60 };
const realFetch = globalThis.fetch;

afterEach(() => {
  mock.timers.reset();
  globalThis.fetch = realFetch;
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
});

test("blocks over the limit, per visitor, until the window ends", async () => {
  mock.timers.enable({ apis: ["Date"], now: 1_000_000 });
  const a = from("1.1.1.1");
  assert.equal(await rateLimit(a, rule), 0);
  assert.equal(await rateLimit(a, rule), 0);
  assert.equal(await rateLimit(a, rule), 60);
  assert.equal(await rateLimit(from("2.2.2.2"), rule), 0);
  mock.timers.tick(60_000);
  assert.equal(await rateLimit(a, rule), 0);
});

test("cost 0 checks without counting", async () => {
  const a = from("3.3.3.3");
  for (let i = 0; i < 5; i++) assert.equal(await rateLimit(a, rule, 0), 0);
  for (let i = 0; i < 3; i++) await rateLimit(a, rule);
  assert.ok((await rateLimit(a, rule, 0)) > 0);
});

test("IPv6 addresses of one /64 network count as one visitor", () => {
  assert.equal(clientIp(from("2001:db8:0:1::5")), clientIp(from("2001:0db8:0000:0001:aaaa:bbbb:cccc:dddd")));
  assert.notEqual(clientIp(from("2001:db8:0:1::5")), clientIp(from("2001:db8:0:2::5")));
  assert.equal(clientIp(from("::ffff:1.2.3.4")), "::ffff:1.2.3.4");
});

test("uses Redis when configured and falls back to memory when it fails", async () => {
  process.env.KV_REST_API_URL = "https://redis.test";
  process.env.KV_REST_API_TOKEN = "t";
  const a = from("4.4.4.4");
  globalThis.fetch = async () => Response.json([{ result: 3 }, { result: 0 }, { result: 4200 }]);
  assert.equal(await rateLimit(a, rule), 5);
  const log = mock.method(console, "error", () => {});
  globalThis.fetch = async () => { throw new Error("down"); };
  assert.equal(await rateLimit(a, rule), 0);
  await rateLimit(a, rule);
  assert.ok((await rateLimit(a, rule)) > 0);
  log.mock.restore();
});
