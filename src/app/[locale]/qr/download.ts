async function embed(src: string) {
  const response = await fetch(src);
  if (!response.ok) throw new Error("Poster asset unavailable");
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Make downloaded posters independent of the app and the network.
async function standalone(source: SVGSVGElement) {
  const svg = source.cloneNode(true) as SVGSVGElement;
  svg.removeAttribute("class");
  const css = getComputedStyle(source);
  const fonts = ["--font-poster", "--font-poster-text"];
  for (const key of [...fonts, "--color-ink", "--color-primary", "--color-accent", "--color-snow"]) {
    svg.style.setProperty(key, css.getPropertyValue(key));
  }

  const families = fonts.map(key => css.getPropertyValue(key).split(",")[0].trim().replace(/["']/g, ""));
  const faces: Promise<string>[] = [];
  for (const sheet of document.styleSheets) {
    const base = sheet.href || location.href;
    if (new URL(base).origin !== location.origin) continue;
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      if (!families.includes(rule.style.fontFamily.replace(/["']/g, ""))) continue;
      const src = rule.cssText.match(/url\(["']?([^"')]+)["']?\)/);
      if (!src) continue;
      const url = new URL(src[1], base);
      if (url.origin === location.origin) {
        faces.push(embed(url.href).then(data => rule.cssText.replace(src[0], `url("${data}")`)));
      }
    }
  }
  await Promise.all([...svg.querySelectorAll("image")].map(async (logo) => {
    logo.setAttribute("href", await embed(logo.href.baseVal));
  }));
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = (await Promise.all(faces)).join("\n");
  svg.prepend(style);
  return new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
}

async function renderPng(vector: Blob, width: number, height: number) {
  const image = new Image();
  image.src = URL.createObjectURL(vector);
  try {
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * 300 / 25.4);
    canvas.height = Math.round(height * 300 / 25.4);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG conversion failed")), "image/png");
    });
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

export async function download(
  source: SVGSVGElement, format: "png" | "svg", size: readonly [number, number], filename: string
) {
  const svg = await standalone(source);
  const file = format === "svg" ? svg : await renderPng(svg, ...size);
  const link = document.createElement("a");
  link.download = `${filename}.${format}`;
  link.href = URL.createObjectURL(file);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
}
