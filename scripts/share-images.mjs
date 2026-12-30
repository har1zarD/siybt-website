// Makes public/og/{en,bs,tr}.jpg (the name and the date on the left, a real team on the right), the picture shown with a shared link: node scripts/share-images.mjs
// Needs Chrome and `npm i --no-save puppeteer-core`. After a new picture raise SHARE_VERSION in src/lib/seo.ts.
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const uri = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const PHOTO = { file: "trophy-lift", left: 512, top: 88, width: 814 };
const background = await uri(`public/photos/${PHOTO.file}.webp`, "image/webp");
// An empty arena in the colours of the logo, made with Codex. It has no people in it.
const arena = await uri("scripts/share-arena.webp", "image/webp");
const logo = await uri("public/brand/bt-organization.png", "image/png");
const TEXT = {
  en: ["Youth basketball tournaments", "21–24 January 2027", "Sarajevo"],
  bs: ["Omladinski košarkaški turniri", "21–24. januar 2027.", "Sarajevo"],
  tr: ["Altyapı basketbol turnuvaları", "21–24 Ocak 2027", "Saraybosna"],
};
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
for (const [lang, [line, date, city]] of Object.entries(TEXT)) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@700&display=block">
<style>
  * { margin: 0; box-sizing: border-box }
  body { width: 1200px; height: 630px; overflow: hidden; background: linear-gradient(90deg, #00112e66, #00112e33 38%, #070b14 57%), url(${arena}) 0 60% / 1200px auto #00112e; color: #fff; font-family: "Anton" }
  .photo { position: absolute; inset: ${PHOTO.top}px 0 0 ${PHOTO.left}px; background: url(${background}) 0 0 / ${PHOTO.width}px auto no-repeat; mask-image: linear-gradient(90deg, transparent 70px, #000 150px), linear-gradient(transparent, #0006 45px, #000 110px); mask-composite: intersect }
  main { position: absolute; inset: 0 auto 0 48px; display: flex; flex-direction: column; justify-content: center }
  .name { display: flex; align-items: center; gap: 16px }
  img { width: 120px; height: 100px; object-fit: cover }
  h1 { font-weight: 400; font-size: 70px; line-height: 1.15; text-transform: uppercase; white-space: nowrap }
  h2 { width: fit-content; margin-top: 34px; padding: 6px 24px 10px; border-radius: 10px; background: #ffde59; color: #00112e; font-weight: 400; font-size: 62px; line-height: 1.25; white-space: nowrap }
  p { margin-top: 24px; font: 700 33px/1.3 "Inter Tight"; white-space: nowrap }
</style>
<div class="photo"></div><main><div class="name"><img src="${logo}"><h1 lang="en">BT Organization</h1></div><h2>${date}</h2><p>${line}<br>${city}</p></main>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const shot = await sharp(await page.screenshot()).resize(1200, 630).toBuffer();
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/og/${lang}.jpg`);
  await sharp(shot).webp({ quality: 84 }).toFile(`public/og/${lang}.webp`);
  await page.close();
}
await browser.close();
