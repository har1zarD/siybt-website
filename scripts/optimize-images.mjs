import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import sharp from "sharp";

const deviceSizes = [420, 640, 828, 1080, 1280, 1600, 2048];
const files = (await readdir("public", { recursive: true }))
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => !/^(responsive|gallery)\//.test(file) && /\.(jpe?g|png|webp)$/i.test(file))
  .sort();
const sources = new Map();
for (const file of files) {
  const name = file.slice(0, -extname(file).length) + ".webp";
  if (!sources.has(name) || name !== file) sources.set(name, file);
}

const variants = {};
const previews = {};
let originalBytes = 0;
let webpBytes = 0;
let additionalSizes = 0;

async function tournamentPhoto(image, downscaled) {
  if (downscaled) image.sharpen({ sigma: 0.65, m1: 0.3, m2: 0.6, x1: 3, y2: 6, y3: 6 });
  const { data, info } = await image.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // Scale RGB together, tapering to zero lift at both black and peak white.
  for (let i = 0; i < data.length; i += 3) {
    const peak = Math.max(data[i], data[i + 1], data[i + 2]) / 255;
    const gain = 1 + 0.24 * (1 - peak) ** 2;
    for (let j = i; j < i + 3; j++) data[j] = Math.round(data[j] * gain);
  }
  return sharp(data, { raw: info });
}

async function encode(name, file) {
  const data = await readFile(join("public", file));
  const input = sharp(data).rotate();
  const meta = await input.metadata();
  const club = name.startsWith("clubs/");
  const brand = name.startsWith("brand/");
  const poster = name.startsWith("hero-poster");
  const photo = /^(photos|venues|hotels|highlights)\//.test(name);
  const tournament = name.startsWith("photos/");
  const maxWidth = tournament ? meta.width : brand ? 1024 : photo ? 1600 : 1920;
  const full = club ? Math.max(meta.width, meta.height) : Math.min(meta.width, maxWidth);
  const steps = club ? [48, 96, 112, 128, 192, 224]
    : brand ? [48, 96, 128, 256, 512, 768]
    : poster ? deviceSizes
    : photo ? [320, ...deviceSizes] : [];
  const widths = [...steps.filter((w) => w < full * 0.94), full];
  const hash = createHash("sha256");
  const graphic = club || brand || /^(icon-|logo|og\/)/.test(name);
  const quality = graphic ? 86 : tournament ? 82 : poster ? 74 : 78;
  const sizes = [];
  if (photo || poster) {
    const tiny = await input.clone().resize(16, 16, { fit: "inside" }).webp({ quality: 35 }).toBuffer();
    previews["/" + name] = "data:image/webp;base64," + tiny.toString("base64");
  }

  for (const width of widths) {
    const original = width === full;
    const output = original ? join("public", name) : join("public/responsive", String(width), name);
    const keep = original && file === name;
    let buffer = data;
    if (!keep) {
      let image = input.clone().resize({ width, height: club ? width : undefined, fit: "inside", withoutEnlargement: true });
      if (tournament) image = await tournamentPhoto(image, width < meta.width);
      // The logo has flat colours and small letters: near-lossless keeps them clean at about the same size.
      buffer = await image.webp(brand ? { nearLossless: true, quality: 60, effort: 6 } : { quality, effort: 5, smartSubsample: true }).toBuffer();
      await mkdir(dirname(output), { recursive: true });
      await writeFile(output, buffer);
    }
    hash.update(String(width)).update(buffer);
    sizes.push(`${width}w ${(buffer.length / 1024).toFixed(1)} KiB`);
    if (original) webpBytes += buffer.length;
    else additionalSizes++;
  }
  originalBytes += data.length;
  variants["/" + name] = { version: hash.digest("hex").slice(0, 12), widths };
  if (poster || brand || name === "hotels/hollywood-exterior.webp") {
    console.log(file, (data.length / 1024).toFixed(1) + " KiB ->", sizes.join(", "));
  }
}

for (const [name, file] of sources) await encode(name, file);

const entries = Object.entries(variants).map(([src, values]) => `  "${src}": ${JSON.stringify(values)}`);
await writeFile("src/lib/image-variants.json", `{\n${entries.join(",\n")}\n}\n`);
await writeFile("src/lib/image-previews.json", JSON.stringify(previews, null, 2) + "\n");
console.log({ images: sources.size, additionalSizes, originalBytes, webpBytes });
