// Writes the vector mark files, favicon.svg, favicon.ico and the app icons from the mark geometry.
// Run on demand: node scripts/build-brand-icons.mjs
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { markDrawing, markSvg } from "../src/components/identity/markGeometry.ts";

const root = resolve(import.meta.dirname, "..");
const brandDir = join(root, "src", "assets", "brand");
const publicDir = join(root, "public");

const ultraviolet = "#6847bc";
const ionViolet = "#c6b4ff";
const ivoryCeramic = "#f8f6f4";
const amethystGraphite = "#30283e";
const faviconInk = "#7d5fd4";

function squareFrame(cut, padding) {
   const [x, y, width, height] = markDrawing(cut).viewBox.split(" ").map(Number);
   const side = width * (1 + padding);

   return {
      x: x - (side - width) / 2,
      y: y - (side - height) / 2,
      side,
   };
}

function markBody(cut, ink) {
   return markSvg(cut, ink)
      .replace(/^<svg[^>]*>/, "")
      .replace(/<\/svg>$/, "");
}

function squareSvg(cut, ink, padding) {
   const frame = squareFrame(cut, padding);
   const viewBox = `${frame.x} ${frame.y} ${frame.side} ${frame.side}`;

   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${markBody(cut, ink)}</svg>`;
}

function adaptiveFavicon() {
   const frame = squareFrame("micro", 0.02);
   const viewBox = `${frame.x} ${frame.y} ${frame.side} ${frame.side}`;
   const style = `<style>.ink{color:${ultraviolet}}@media (prefers-color-scheme:dark){.ink{color:${ionViolet}}}</style>`;

   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${style}<g class="ink">${markBody("micro", "currentColor")}</g></svg>`;
}

function icoFromPngs(entries) {
   const headerSize = 6;
   const entrySize = 16;
   const directorySize = headerSize + entrySize * entries.length;
   const header = Buffer.alloc(directorySize);
   let offset = directorySize;

   header.writeUInt16LE(0, 0);
   header.writeUInt16LE(1, 2);
   header.writeUInt16LE(entries.length, 4);

   entries.forEach((entry, index) => {
      const position = headerSize + index * entrySize;
      const dimension = entry.size >= 256 ? 0 : entry.size;

      header.writeUInt8(dimension, position);
      header.writeUInt8(dimension, position + 1);
      header.writeUInt8(0, position + 2);
      header.writeUInt8(0, position + 3);
      header.writeUInt16LE(1, position + 4);
      header.writeUInt16LE(32, position + 6);
      header.writeUInt32LE(entry.png.length, position + 8);
      header.writeUInt32LE(offset, position + 12);
      offset += entry.png.length;
   });

   return Buffer.concat([header, ...entries.map((entry) => entry.png)]);
}

async function renderSquare(page, markup, size, background = "transparent") {
   await page.setViewportSize({ width: size, height: size });
   await page.setContent(
      `<!doctype html><html><body style="margin:0;background:${background}">${markup}</body></html>`,
   );

   return page.screenshot({ omitBackground: background === "transparent", type: "png" });
}

function vectorTile(svg, size) {
   return `<div style="width:${size}px;height:${size}px">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</div>`;
}

function glassTile(glassDataUrl, size, ground) {
   const inset = Math.round(size * 0.14);
   const imageWidth = size - inset * 2;

   return `<div style="width:${size}px;height:${size}px;display:grid;place-items:center;background:${ground}"><img src="${glassDataUrl}" style="width:${imageWidth}px;height:auto;display:block"></div>`;
}

const vectorFiles = {
   "mark-standard-light.svg": markSvg("standard", ultraviolet),
   "mark-standard-dark.svg": markSvg("standard", ionViolet),
   "mark-standard-ink.svg": markSvg("standard", amethystGraphite),
   "mark-micro-light.svg": markSvg("micro", ultraviolet),
   "mark-micro-dark.svg": markSvg("micro", ionViolet),
};

for (const [name, svg] of Object.entries(vectorFiles)) {
   await writeFile(join(brandDir, name), `${svg}\n`);
}

await writeFile(join(publicDir, "favicon.svg"), `${adaptiveFavicon()}\n`);

const glassPng = await readFile(join(brandDir, "mark.png"));
const glassDataUrl = `data:image/png;base64,${glassPng.toString("base64")}`;
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

const faviconSvg = squareSvg("micro", faviconInk, 0.02);
const icoEntries = [];

for (const size of [16, 32, 48]) {
   icoEntries.push({ size, png: await renderSquare(page, vectorTile(faviconSvg, size), size) });
}

await writeFile(join(publicDir, "favicon.ico"), icoFromPngs(icoEntries));

const appIcons = [
   { name: "apple-touch-icon.png", size: 180 },
   { name: "icon-192.png", size: 192 },
   { name: "icon-512.png", size: 512 },
];

for (const icon of appIcons) {
   const png = await renderSquare(
      page,
      glassTile(glassDataUrl, icon.size, ivoryCeramic),
      icon.size,
      ivoryCeramic,
   );
   await writeFile(join(publicDir, icon.name), png);
}

await browser.close();
console.log(
   `wrote ${Object.keys(vectorFiles).length} mark files, favicon.svg, favicon.ico and ${appIcons.length} app icons`,
);
