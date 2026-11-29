// Renders the /resume print view from the built site to public/resume.pdf.
// Run after `npm run build`: node scripts/build-resume-pdf.mjs [--dist dist] [--out public/resume.pdf]
import { createServer } from "node:http";
import { readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";

const contentTypes = {
   ".html": "text/html; charset=utf-8",
   ".css": "text/css",
   ".js": "text/javascript",
   ".svg": "image/svg+xml",
   ".png": "image/png",
   ".jpg": "image/jpeg",
   ".webp": "image/webp",
   ".woff2": "font/woff2",
};

function option(name, fallback) {
   const index = process.argv.indexOf(`--${name}`);

   return index === -1 ? fallback : process.argv[index + 1];
}

const distDir = resolve(option("dist", "dist"));
const outFile = resolve(option("out", "public/resume.pdf"));

async function fileFor(urlPath) {
   const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
   const candidates = [cleanPath, `${cleanPath}.html`, join(cleanPath, "index.html")];

   for (const candidate of candidates) {
      const fullPath = join(distDir, candidate);
      const info = await stat(fullPath).catch(() => null);

      if (info?.isFile()) {
         return fullPath;
      }
   }

   return null;
}

const server = createServer(async (request, response) => {
   const filePath = await fileFor(request.url ?? "/");

   if (!filePath) {
      response.writeHead(404).end();
      return;
   }

   const type = contentTypes[extname(filePath)] ?? "application/octet-stream";
   response.writeHead(200, { "Content-Type": type }).end(await readFile(filePath));
});

await new Promise((done) => server.listen(0, "127.0.0.1", done));
const { port } = server.address();

const browser = await chromium.launch();

try {
   const page = await browser.newPage();
   const response = await page.goto(`http://127.0.0.1:${port}/resume`, {
      waitUntil: "networkidle",
   });

   if (!response?.ok()) {
      throw new Error(`/resume returned ${response?.status()}, build the site first`);
   }

   await page.emulateMedia({ media: "print" });
   await page.evaluate(() => document.fonts.ready);

   const pdf = await page.pdf({
      format: "Letter",
      preferCSSPageSize: true,
      printBackground: false,
      tagged: true,
      outline: true,
   });

   await writeFile(outFile, pdf);
   console.log(`wrote ${outFile} (${Math.round(pdf.length / 1024)} KB)`);
} finally {
   await browser.close();
   server.close();
}
