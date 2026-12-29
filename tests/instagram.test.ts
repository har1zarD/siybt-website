import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { FIRST_POST, KINDS, SITE_PHOTOS, emptyData, fileName, gallery, problemWith, restyle } from "../src/lib/instagram";

test("the gallery has one post of every kind and is repeatable", () => {
  for (let seed = 0; seed < 30; seed++) {
    const posts = gallery(seed, FIRST_POST, SITE_PHOTOS);
    assert.deepEqual(posts, gallery(seed, FIRST_POST, SITE_PHOTOS));
    assert.deepEqual(posts.map((post) => post.kind), Object.keys(KINDS));
    for (const post of posts) {
      assert.ok(post.look < KINDS[post.kind].looks.length);
      assert.equal(new Set(post.shots.map((shot) => shot.url)).size, post.shots.length);
      assert.equal(problemWith(post), "");
    }
  }
});

test("a new look keeps the content", () => {
  const next = restyle(FIRST_POST, 7, SITE_PHOTOS);
  assert.deepEqual([next.rows, next.players, next.table], [FIRST_POST.rows, FIRST_POST.players, FIRST_POST.table]);
});

test("made-up results are marked and an empty form cannot be saved", () => {
  assert.match(fileName(FIRST_POST), /-example\.png$/);
  const empty = { ...FIRST_POST, ...emptyData() };
  assert.doesNotMatch(fileName(empty), /example/);
  for (const [kind, { data }] of Object.entries(KINDS)) {
    assert.equal(problemWith({ ...empty, kind: kind as keyof typeof KINDS }) !== "", data, kind);
  }
});

test("site photos exist and file names are plain letters", () => {
  for (const { url } of SITE_PHOTOS) assert.ok(existsSync(`public${url}`), url);
  assert.equal(fileName({ ...FIRST_POST, kind: "club", club: "ŽKK Bar Basket" }), "sarajevo-winter-club-zkk-bar-basket-en-post.png");
});
