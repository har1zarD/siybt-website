import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import test from "node:test";
import { POST } from "../src/app/api/register/route";
import { ANNOUNCED_CLUBS, findClubs } from "../src/lib/data";
import { GALLERY } from "../src/lib/gallery";
import { CLUBS_PLAYING } from "../src/lib/tournament/schedule";
import {
  CATEGORIES, CLUBS, COUNTRIES, COURTS, EVENT, HOTELS, LOGOS, PACKAGE, TOURNAMENT_START, VENUES,
} from "../src/lib/facts";

test("37 distinct announced clubs from 14 countries, each with its own crest", () => {
  const clubs = new Set(ANNOUNCED_CLUBS.map((club) => club.name));
  const countries = new Set(ANNOUNCED_CLUBS.flatMap((club) => club.country?.code ?? []));
  assert.equal(clubs.size, 37);
  assert.equal(ANNOUNCED_CLUBS.length, clubs.size);
  assert.equal(countries.size, 14);
  assert.equal(COUNTRIES.length, countries.size);
  assert.equal(EVENT.clubs, clubs.size);
  assert.equal(EVENT.countries, countries.size);
  assert.ok(CLUBS.BA.includes("KK Bosna BH Telecom"));
  assert.ok(CLUBS.BA.includes("KK Lokomotiva Mostar"));
  assert.ok(CLUBS.SK.includes("BK Pezinok"));
  assert.ok(CLUBS.LT.includes("VKM Basketball"));
  assert.ok(CLUBS.HR.includes("KK Vrijednosnice Osijek"));
  assert.ok(CLUBS.RS.includes("KK Budućnost Novi Sad"));
  assert.deepEqual(ANNOUNCED_CLUBS.map((club) => club.crest).sort(), CLUBS_PLAYING.map((club) => club.crest).sort());
  assert.equal(new Set(ANNOUNCED_CLUBS.map((club) => club.crest)).size, 37);
  assert.ok(ANNOUNCED_CLUBS.every((club) => existsSync(`public${club.crest}`)));
});

test("club filters work with both languages and keyboards without diacritics", () => {
  assert.equal(findClubs("goraZDe", "BA", "asc", "bs")[0].name, "KK Radnički Goražde");
  assert.equal(findClubs("goraZDe", "HR", "asc", "bs").length, 0);
  assert.equal(findClubs("turska", "all", "announced", "bs").length, 4);
  assert.equal(findClubs("karadağ", "all", "announced", "tr").length, 5);
  assert.equal(findClubs("turkiye", "all", "announced", "en").length, 4);
  const asc = findClubs("", "all", "asc", "en");
  const desc = findClubs("", "all", "desc", "en");
  assert.deepEqual(asc, desc.reverse());
});

test("the tournament starts at midnight in Sarajevo and lasts four days", () => {
  assert.equal(TOURNAMENT_START.toISOString(), "2027-01-20T23:00:00.000Z");
  assert.equal(Date.parse(EVENT.endExclusive) - TOURNAMENT_START.getTime(), 4 * 86_400_000);
  assert.equal(EVENT.registrationOpen, false);
});

test("closed registration rejects a request before parsing it", async () => {
  const request = new Request("https://example.test/api/register", { method: "POST", body: "{" });
  const response = await POST(request);
  assert.equal(response.status, 403);
  assert.equal(request.bodyUsed, false);
  assert.deepEqual(await response.json(), { ok: false, error: "closed" });
});

test("thirteen categories: boys U11 to U18, some in two draws, and girls U14 and U15", () => {
  assert.equal(CATEGORIES.length, 13);
  assert.equal(new Set(CATEGORIES.map((c) => c.code)).size, 13);
  const ages = (gender: string) => [...new Set(CATEGORIES.filter((c) => c.gender === gender).map((c) => c.age))];
  assert.deepEqual(ages("M"), [11, 12, 13, 14, 15, 16, 17, 18]);
  assert.deepEqual(ages("F"), [14, 15]);
  assert.ok(CATEGORIES.every((c) => c.year === 2027 - c.age));
});

test("eight courts at five locations, each with an address, a photo and a point in Sarajevo", () => {
  assert.equal(new Set(COURTS).size, 8);
  assert.equal(COURTS.length, EVENT.courts);
  assert.equal(VENUES.length, 5);
  assert.equal(VENUES.find((v) => v.primary)?.courts.length, 3);
  for (const { address, photos, lat, lng } of VENUES) {
    assert.ok(address && photos.length);
    assert.ok(lat > 43.8 && lat < 43.88 && lng > 18.28 && lng < 18.45);
  }
});

test("the package offers two hotels and all local hotel, hall and brand images exist", () => {
  assert.deepEqual(HOTELS.map((h) => [h.name, h.stars]), [["Hotel Hills", 5], ["Hotel Hollywood", 4]]);
  assert.deepEqual(PACKAGE.nights, [2, 3, 4]);
  const files = [...HOTELS.flatMap((h) => h.images.map((photo) => photo.src)), ...VENUES.flatMap((v) => v.photos ?? []), ...Object.values(LOGOS)];
  for (const path of files) assert.ok(existsSync(`public${path}`), path);
});

test("the gallery has every photo once", () => {
  const files = readdirSync("public/photos").filter((file) => file.endsWith(".webp")).map((file) => `/photos/${file}`);
  assert.deepEqual(GALLERY.map((shot) => shot.src).sort(), files.sort());
});
