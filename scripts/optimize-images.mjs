import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, extname, join } from "node:path";
import sharp from "sharp";

const deviceSizes = [420, 640, 828, 1080, 1280, 1600, 1920];
const files = (await readdir("public", { recursive: true }))
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => !file.startsWith("responsive/") && /\.(jpe?g|png|webp)$/i.test(file))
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

async function encode(name, file) {
  const data = await readFile(join("public", file));
  const input = sharp(data).rotate();
  const meta = await input.metadata();
  const club = name.startsWith("clubs/");
  const brand = name.startsWith("brand/");
  const poster = name.startsWith("hero-poster");
  const photo = /^(photos|venues|hotels|highlights)\//.test(name);
  const maxWidth = brand ? 512 : photo && !name.startsWith("photos/") ? 1600 : 1920;
  const full = club ? Math.max(meta.width, meta.height) : Math.min(meta.width, maxWidth);
  const steps = club ? [48, 96, 112, 192, 224]
    : brand ? [48, 96, 128, 256]
    : poster ? deviceSizes
    : photo ? [320, ...deviceSizes] : [];
  const widths = [...steps.filter((w) => w < full * 0.94), full];
  const hash = createHash("sha256");
  const graphic = club || brand || /^(icon-|logo|og\/)/.test(name);
  const quality = graphic ? 86 : poster ? 74 : 78;
  const sizes = [];
  if (photo || poster) {
    const tiny = await input.clone().resize(16, 16, { fit: "inside" }).webp({ quality: 35 }).toBuffer();
    previews["/" + name] = "data:image/webp;base64," + tiny.toString("base64");
  }

  for (const width of widths) {
    const original = width === full;
    const output = original ? join("public", name) : join("public/responsive", String(width), name);
    const keep = original && file === name;
    const buffer = keep ? data : await input.clone()
      .resize({ width, height: club ? width : undefined, fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 5, smartSubsample: true })
      .toBuffer();
    if (!keep) {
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
