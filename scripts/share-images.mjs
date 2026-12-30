// Makes public/og/{en,bs,tr}.jpg (a team photo behind the name), the picture shown with a shared link: node scripts/share-images.mjs
// Needs Chrome and `npm i --no-save puppeteer-core`. After a new picture raise SHARE_VERSION in src/lib/seo.ts.
import { readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const uri = async (file, type) => `data:${type};base64,${(await readFile(file)).toString("base64")}`;
const background = await uri("public/photos/trophy-lift.webp", "image/webp");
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
  .photo { position: absolute; inset: 0; background: url(${background}) 390px 35% / 1010px auto no-repeat }
  .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #00112e 34%, #00112eb3 48%, #00112e1a 66%, transparent), linear-gradient(0deg, #00112ecc, transparent 38%) }
  main { position: absolute; inset: 0 0 0 64px; display: flex; flex-direction: column; justify-content: center }
  img { width: 132px; height: 110px; object-fit: cover; margin-bottom: 12px }
  h1 { font-weight: 400; font-size: 124px; line-height: 1.06; text-transform: uppercase }
  h2 { font-weight: 400; font-size: 46px; line-height: 1.3; margin-top: 10px; color: #ffde59 }
  p { width: fit-content; margin-top: 16px; padding: 10px 18px; border-radius: 8px; background: #ffde59; color: #00112e; font: 700 30px/1.2 "Inter Tight" }
</style>
<div class="photo"></div><div class="shade"></div><main><img src="${logo}"><h1 lang="en">BT<br>Organization</h1><h2>${line}</h2><p>${date}</p></main>`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const shot = await sharp(await page.screenshot()).resize(1200, 630).toBuffer();
  await sharp(shot).jpeg({ quality: 86, mozjpeg: true }).toFile(`public/og/${lang}.jpg`);
  await sharp(shot).webp({ quality: 84 }).toFile(`public/og/${lang}.webp`);
  await page.close();
}
await browser.close();
