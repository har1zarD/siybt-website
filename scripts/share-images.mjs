// Makes public/og/{en,bs,tr}.jpg (a real team above the name), the picture shown with a shared link: node scripts/share-images.mjs
// Needs Chrome and `npm i --no-save puppeteer-core`. After a new picture raise SHARE_VERSION in src/lib/seo.ts.
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const uri = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const PHOTO = { file: "trophy-lift", position: "50% 17%", width: 1200 };
const background = await uri(`public/photos/${PHOTO.file}.webp`, "image/webp");
// An empty arena in the colours of the logo, made with Codex. It has no people in it.
const arena = await uri("scripts/share-arena.webp", "image/webp");
const logo = await uri("public/brand/bt-organization.png", "image/png");
const TEXT = {
  en: ["Youth basketball tournaments", "21–24 January 2027 · Sarajevo"],
  bs: ["Omladinski košarkaški turniri", "21–24. januar 2027. · Sarajevo"],
  tr: ["Altyapı basketbol turnuvaları", "21–24 Ocak 2027 · Saraybosna"],
};
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
for (const [lang, [line, date]] of Object.entries(TEXT)) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@700&display=block">
<style>
  * { margin: 0; box-sizing: border-box }
  body { width: 1200px; height: 630px; overflow: hidden; background: #00112e; color: #fff; font-family: "Anton" }
  .photo { position: absolute; inset: 0 0 226px; background: url(${background}) ${PHOTO.position} / ${PHOTO.width}px auto no-repeat }
  main { position: absolute; inset: auto 0 0; height: 236px; border-top: 10px solid #ffde59; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
    background: linear-gradient(#004aad99, #004aad66), url(${arena}) 50% 34% / 1300px auto #004aad }
  .name { display: flex; align-items: center; gap: 26px }
  img { width: 150px; height: 125px; object-fit: cover }
  h1 { font-weight: 400; font-size: 122px; line-height: 1.12; text-transform: uppercase; white-space: nowrap }
  p { color: #ffde59; font: 700 32px/1.25 "Inter Tight"; white-space: nowrap }
</style>
<div class="photo"></div><main><div class="name"><img src="${logo}"><h1 lang="en">BT Organization</h1></div><p>${line} · ${date}</p></main>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const shot = await sharp(await page.screenshot()).resize(1200, 630).toBuffer();
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/og/${lang}.jpg`);
  await sharp(shot).webp({ quality: 84 }).toFile(`public/og/${lang}.webp`);
  await page.close();
}
await browser.close();
