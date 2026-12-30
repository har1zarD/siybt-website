// Makes public/og/{en,bs,tr}.jpg (the name and the date on the left, a real team on the right), the picture shown with a shared link: node scripts/share-images.mjs
// Needs Chrome and `npm i --no-save puppeteer-core`. After a new picture raise SHARE_VERSION in src/lib/seo.ts.
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const uri = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const photo = await uri("public/photos/trophy-lift.webp", "image/webp");
const logo = await uri("public/brand/bt-organization.png", "image/png");
const TEXT = {
  en: ["January 2027", "Youth basketball tournament, Sarajevo"],
  bs: ["Januar 2027.", "Omladinski košarkaški turnir, Sarajevo"],
  tr: ["Ocak 2027", "Altyapı basketbol turnuvası, Saraybosna"],
};
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
for (const [lang, [month, line]] of Object.entries(TEXT)) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html lang="${lang}"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter+Tight:wght@600&display=block">
<style>
  * { margin: 0; box-sizing: border-box }
  body { width: 1200px; height: 630px; overflow: hidden; background: #004aad; color: #fff; font-family: "Anton" }
  .photo { position: absolute; inset: 0 0 0 640px; background: url(${photo}) 50% 0 / cover }
  main { position: absolute; inset: 44px auto 40px 48px; display: flex; flex-direction: column; justify-content: space-between }
  .name { display: flex; align-items: center; gap: 16px; margin-left: -2px }
  img { width: 112px; height: 93px; object-fit: cover }
  h1 { font-weight: 400; font-size: 68px; line-height: 1.2; white-space: nowrap }
  .days { margin-left: -6px; color: #ffde59; font-size: 236px; line-height: 1.02; letter-spacing: -0.01em }
  .month { font-size: 78px; line-height: 1.15; text-transform: uppercase; white-space: nowrap }
  p { margin-top: 14px; font: 600 29px/1.3 "Inter Tight"; white-space: nowrap }
</style>
<div class="photo"></div><main><div class="name"><img src="${logo}"><h1>BT ORGANIZATION</h1></div><div><div class="days">21–24</div><div class="month">${month}</div><p>${line}</p></div></main>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const shot = await sharp(await page.screenshot()).resize(1200, 630).toBuffer();
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/og/${lang}.jpg`);
  await sharp(shot).webp({ quality: 84 }).toFile(`public/og/${lang}.webp`);
  await page.close();
}
await browser.close();
