// Makes public/og/{en,bs,tr}.jpg (the name and the date on the left, a real team on the right), the picture shown with a shared link: node scripts/share-images.mjs
// Needs Chrome and `npm i --no-save puppeteer-core`. After a new picture raise SHARE_VERSION in src/lib/seo.ts.
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const uri = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
// The team of public/photos/trophy-lift.jpg without its background, and an empty arena made with Codex.
const team = await uri("scripts/share-team.webp", "image/webp");
const arena = await uri("scripts/share-arena.webp", "image/webp");
const logo = await uri("public/brand/bt-organization.png", "image/png");
const TEXT = {
  en: ["21–24 January 2027", "Youth basketball tournaments", "Sarajevo"],
  bs: ["21–24. januar 2027.", "Omladinski košarkaški turniri", "Sarajevo"],
  tr: ["21–24 Ocak 2027", "Altyapı basketbol turnuvaları", "Saraybosna"],
};
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
for (const [lang, [date, line, city]] of Object.entries(TEXT)) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@700&display=block">
<style>
  * { margin: 0; box-sizing: border-box }
  body { width: 1200px; height: 630px; overflow: hidden; background: url(${arena}) 50% 78% / 1200px auto #00112e; color: #fff; font-family: "Anton" }
  .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #001638b3, #00163866 45%, transparent 62%) }
  .team { max-width: none; position: absolute; left: 596px; top: 82px; width: 676px }
  main { position: absolute; inset: 0 auto 0 48px; display: flex; flex-direction: column; justify-content: center }
  .name { display: flex; align-items: center; gap: 16px }
  .name img { width: 124px; height: 104px; object-fit: cover }
  h1 { font-weight: 400; font-size: 68px; line-height: 1.2; white-space: nowrap }
  h2 { width: fit-content; margin-top: 30px; padding: 5px 22px 9px; border-radius: 6px; background: #ffde59; color: #001638; font-weight: 400; font-size: 60px; line-height: 1.25; white-space: nowrap }
  p { margin-top: 26px; font: 700 34px/1.32 "Inter Tight"; white-space: nowrap }
</style>
<div class="shade"></div><img class="team" src="${team}"><main><div class="name"><img src="${logo}"><h1>BT ORGANIZATION</h1></div><h2>${date}</h2><p>${line}<br>${city}</p></main>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const shot = await sharp(await page.screenshot()).resize(1200, 630).toBuffer();
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/og/${lang}.jpg`);
  await sharp(shot).webp({ quality: 84 }).toFile(`public/og/${lang}.webp`);
  await page.close();
}
await browser.close();
