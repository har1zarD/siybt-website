// Makes src/og/plates/*.jpg, the pictures behind the text of src/og/card.tsx: node scripts/share-plates.mjs [name ...]
// Needs Chrome and `npm i --no-save puppeteer-core`. After a new picture raise SHARE_VERSION in src/lib/seo.ts.
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

// Photo, its width in px (the visible part is 798 x 630) and how far it moves left and up (less than 0: it starts further right).
const PLATES = {
  tournament: ["photos/winter26-layup.jpg", 945, 0],
  teams: ["photos/flags-hills.jpg", 945, 0],
  schedule: ["photos/tipoff-hills.jpg", 1060, 190, 0],
  live: ["photos/player-scoreboard-back.jpg", 945, -40],
  results: ["photos/celebration-red.jpg", 945, -40],
  venues: ["venues/hills1-a.jpg", 1420, 311, 0],
  stay: ["hotels/hollywood-exterior.png", 1260, 200, 0],
  family: ["photos/stands-hills.jpg", 945, 0],
  sponsors: ["photos/ceremony-ksc.jpg", 945, 73],
  gallery: ["photos/preseason25-drive.jpg", 945, 10],
  blog: ["photos/coach-back.jpg", 945, 0],
  register: ["photos/huddle-white.jpg", 945, -10],
  contact: ["highlights/vijecnica-snow.jpg", 1480, 610, 50],
  qr: ["photos/layup-red.jpg", 945, 147],
  "post-tournaments": ["photos/winter25-medals.jpg", 945, -110],
  "post-choose": ["photos/opening-hills.jpg", 945, 70],
  "post-checklist": ["photos/winter26-timeout.jpg", 945, -30],
  "post-categories": ["photos/spring25-girls.jpg", 945, -20],
  "post-format": ["photos/winter26-referee.jpg", 945, 40],
  "post-courts": ["venues/hills1-b.jpg", 860, 30, 10],
  "post-travel": ["hotels/hills-exterior.jpg", 1120, 230],
  "post-parents": ["family-arena.jpg", 945, 100],
  "album-january-2026": ["gallery/january-2026/awards-09.webp", 945, 60],
  "album-pre-season-2025": ["gallery/pre-season-2025/awards-14.webp", 945, 60],
  "album-spring-2025": ["gallery/spring-2025/awards-06.webp", 945, 40],
  "album-january-2025": ["gallery/january-2025/awards-12.webp", 945, 70],
  // Placement games before both teams are known.
  game: ["photos/winter26-dunk.jpg", 945, 100],
  "game-girls": ["photos/huddle-girls-red.jpg", 1250, 90, 130],
  // Teams and games with known teams: the empty arena, club crests go on top.
  arena: null,
};
const only = process.argv.slice(2);
const uri = async (file) => `data:image/jpeg;base64,${(await sharp(await readFile(file)).jpeg({ quality: 94 }).toBuffer()).toString("base64")}`;
const arena = await uri("scripts/share-arena.webp");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
await Promise.all(Object.entries(PLATES).filter(([name]) => !only.length || only.includes(name)).map(async ([name, plate]) => {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630 });
  const photo = plate && await uri(`public/${plate[0]}`);
  const [, width, x = 0, y = 0] = plate ?? [];
  await page.setContent(`<!doctype html><style>
  * { margin: 0 }
  body { width: 1200px; height: 630px; overflow: hidden; background: url(${arena}) 50% ${plate ? 78 : 60}% / 1200px auto #00112e }
  .shade { position: absolute; inset: 0; background: ${plate ? "linear-gradient(90deg, #001638b3, #001638a6 34%, #001638 52%)" : "#00163866"} }
  .photo { position: absolute; inset: 0 0 0 ${402 - Math.min(x, 0)}px; isolation: isolate; background: url(${photo}) ${-Math.max(x, 0)}px ${-y}px / ${width}px auto no-repeat; mask-image: linear-gradient(90deg, transparent, #0003 70px, #000 210px) }
  .photo::after { content: ""; position: absolute; inset: 0; background: #001638; mix-blend-mode: lighten }
</style><div class="shade"></div>${plate ? '<div class="photo"></div>' : ""}`, { waitUntil: "load" });
  await sharp(await page.screenshot()).jpeg({ quality: 90, mozjpeg: true }).toFile(`src/og/plates/${name}.jpg`);
  await page.close();
}));
await browser.close();
