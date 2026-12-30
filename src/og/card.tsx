import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Club } from "@/lib/tournament/types";
import type { CardText } from "./copy";

const WIDTH = 1200;
const HEIGHT = 630;
const NAVY = "#001638";
const YELLOW = "#ffde59";

const file = (...path: string[]) => readFile(join(process.cwd(), ...path));
const uri = (type: string, data: Buffer) => `data:image/${type};base64,${data.toString("base64")}`;
/** The renderer reads PNG and JPEG only, the site keeps WebP. */
const png = async (path: string, size: number) =>
  uri("png", await sharp(await file("public", path)).trim().resize(size, size, { fit: "inside" }).png().toBuffer());

/** A club crest with a thin light outline, as on the dark parts of the site, so that dark crests stay visible. */
async function crestPng(path: string, size: number) {
  const edge = 8;
  const crest = await sharp(await file("public", path)).ensureAlpha().trim()
    .resize(size - 2 * edge, size - 2 * edge, { fit: "inside" })
    .extend({ top: edge, bottom: edge, left: edge, right: edge, background: "#0000" }).png().toBuffer();
  const { width, height } = await sharp(crest).metadata();
  const wide = await sharp(crest).extractChannel("alpha").blur(2.4).threshold(28).toBuffer();
  const mask = await sharp(wide).blur(0.8).extractChannel(0).toBuffer();
  const outline = await sharp({ create: { width, height, channels: 3, background: "#fff" } }).joinChannel(mask).png().toBuffer();
  return uri("png", await sharp(outline).composite([{ input: crest }]).png().toBuffer());
}

const font = async (name: string, path: string, weight: 400 | 700) => ({ name, weight, style: "normal" as const, data: await file("src/og/fonts", path) });
let fonts: Promise<Awaited<ReturnType<typeof font>>[]> | undefined;
const loadFonts = () => (fonts ??= Promise.all([
  font("Anton", "anton-latin-400-normal.woff", 400),
  font("Anton Ext", "anton-latin-ext-400-normal.woff", 400),
  font("Inter Tight", "inter-tight-latin-700-normal.woff", 700),
  font("Inter Tight Ext", "inter-tight-latin-ext-700-normal.woff", 700),
]));

const EM = 0.47;
const wide = (text: string) => text.length * EM;

/** Breaks a text into `count` lines of similar length, only between words. */
function split(words: string[], count: number): string[] {
  if (count === 1) return [words.join(" ")];
  let best: string[] = [];
  let shortest = Infinity;
  for (let i = 1; i <= words.length - count + 1; i++) {
    const lines = [words.slice(0, i).join(" "), ...split(words.slice(i), count - 1)];
    const longest = Math.max(...lines.map(wide));
    if (longest < shortest) [best, shortest] = [lines, longest];
  }
  return best;
}

/** The largest size at which the text stays within its lines and no word is cut. A line break in the text is kept. */
function fit(text: string, width: number, steps: readonly (readonly [size: number, lines: number])[]) {
  const fixed = text.split("\n");
  for (const [size, max] of steps) {
    for (let count = 1; count <= max; count++) {
      const words = text.split(" ");
      if (fixed.length === 1 && count > words.length) break;
      const lines = fixed.length > 1 ? fixed : split(words, count);
      if (lines.length <= max && lines.every((line) => wide(line) * size <= width)) return { size, lines };
    }
  }
  return { size: steps[steps.length - 1][0], lines: fixed };
}

async function render(plate: string, content: React.ReactNode) {
  const background = uri("jpeg", await file("src/og/plates", `${plate}.jpg`));
  const image = new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", color: "#fff", fontFamily: "Anton, Anton Ext" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={background} alt="" width={WIDTH} height={HEIGHT} style={{ position: "absolute", top: 0, left: 0 }} />
      {content}
    </div>,
    { width: WIDTH, height: HEIGHT, fonts: await loadFonts() },
  );
  // Chat apps skip heavy pictures: a JPEG is about a tenth of the PNG.
  return sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
}

async function Brand() {
  const logo = await png("brand/bt-organization.png", 180);
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="" height={78} />
      <div style={{ marginLeft: 16, fontSize: 44, lineHeight: 1.2 }}>BT ORGANIZATION</div>
    </div>
  );
}

const Label = ({ children, size = 44 }: { children: string; size?: number }) => (
  <div style={{ display: "flex", padding: "4px 18px 7px", borderRadius: 6, background: YELLOW, color: NAVY, fontSize: size, lineHeight: 1.25 }}>{children}</div>
);

const Line = ({ children }: { children: string }) => (
  <div style={{ display: "flex", fontFamily: "Inter Tight, Inter Tight Ext", fontWeight: 700, fontSize: 28, lineHeight: 1.3 }}>{children}</div>
);

const TITLE = [[92, 2], [80, 2], [70, 3], [60, 3], [52, 4], [46, 5]] as const;

async function Text({ text: [title, label, line], width }: { text: CardText; width: number }) {
  const { size, lines } = fit(title, width, TITLE);
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", height: "100%", width, flexShrink: 0, marginLeft: 48 }}>
      {await Brand()}
      <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontSize: size, lineHeight: 1.24, whiteSpace: "nowrap" }}>
        {lines.map((text) => <div key={text}>{text}</div>)}
      </div>
      <div style={{ display: "flex", marginTop: 26, marginBottom: 20 }}><Label>{label}</Label></div>
      {line && <Line>{line}</Line>}
    </div>
  );
}

/** Text on the left, a photo from the hall on the right. */
export const photoCard = async (plate: string, text: CardText) => render(plate, await Text({ text, width: 500 }));

/** A team: its crest on the right. */
export async function teamCard(club: Club, text: CardText) {
  const crest = await crestPng(club.crest, 400);
  return render("arena", <div style={{ display: "flex", width: "100%", height: "100%" }}>
    {await Text({ text, width: 580 })}
    <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center", height: "100%" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={crest} alt="" width={360} height={360} style={{ objectFit: "contain" }} />
    </div>
  </div>);
}

/** A game between two known teams: crest against crest. */
export async function gameCard(clubs: readonly [Club, Club], label: string, line: string) {
  const crests = await Promise.all(clubs.map((club) => crestPng(club.crest, 260)));
  const size = Math.min(...clubs.map(({ name }) => fit(name, 380, [[60, 1], [54, 1], [48, 1], [42, 1], [36, 1]]).size));
  const side = (i: 0 | 1) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 420 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={crests[i]} alt="" width={220} height={220} style={{ objectFit: "contain" }} />
      <div style={{ display: "flex", marginTop: 14, fontSize: size, lineHeight: 1.25, whiteSpace: "nowrap" }}>{clubs[i].name}</div>
    </div>
  );
  return render("arena",
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", width: "100%", height: "100%", padding: "34px 0 38px" }}>
      {await Brand()}
      <div style={{ display: "flex", alignItems: "center" }}>
        {side(0)}
        <div style={{ display: "flex", justifyContent: "center", width: 140, marginBottom: 80, color: YELLOW, fontSize: 72 }}>VS</div>
        {side(1)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Label>{label}</Label>
        <div style={{ display: "flex", marginTop: 14 }}><Line>{line}</Line></div>
      </div>
    </div>);
}
