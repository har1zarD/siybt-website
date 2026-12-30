import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { POSTS } from "../src/content/blog";
import { TOURNAMENT_ALBUMS } from "../src/lib/albums";
import { TEAMS } from "../src/lib/tournament/schedule";
import { PAGE_CARDS } from "../src/og/copy";

test("every page, post and album has its own share picture", () => {
  const plates = [
    ...Object.keys(PAGE_CARDS).map((route) => route.slice(1)),
    ...POSTS.map(({ id }) => `post-${id}`),
    ...TOURNAMENT_ALBUMS.map(({ slug }) => `album-${slug}`),
    "arena", "game", "game-girls",
  ];
  assert.deepEqual(plates.filter((name) => !existsSync(`src/og/plates/${name}.jpg`)), []);
  assert.deepEqual(TEAMS.filter(({ club }) => !existsSync(`public${club.crest}`)), []);
});
