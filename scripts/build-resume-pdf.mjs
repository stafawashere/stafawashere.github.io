// Renders the /resume print view from the built site to public/resume.pdf.
// Run after `npm run build`: node scripts/build-resume-pdf.mjs [--dist dist] [--out public/resume.pdf]
import { createServer } from "node:http";
import { readFile, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { pdfLinkProblems } from "./check-resume-pdf.mjs";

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

async function siteOrigin() {
   const source = await readFile(resolve(import.meta.dirname, "../src/data/site.ts"), "utf8");
   const match = source.match(/export const siteUrl = "(https:\/\/[^"]+)";/);

   if (!match) {
      throw new Error("No siteUrl in src/data/site.ts");
   }

   return new URL(match[1]).origin;
}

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
   await page.evaluate(
      (origin) => {
         for (const link of document.querySelectorAll("a[href]")) {
            const target = new URL(link.href);
            const isLocal = target.origin === location.origin;

            if (isLocal) {
               link.href = `${origin}${target.pathname}${target.search}${target.hash}`;
            }
         }
      },
      await siteOrigin(),
   );

   const pdf = await page.pdf({
      format: "Letter",
      preferCSSPageSize: true,
      printBackground: false,
      tagged: true,
      outline: true,
   });

   const { targets, problems } = pdfLinkProblems(pdf);

   if (problems.length) {
      throw new Error(`resume PDF not written, it ${problems.join("; ")}`);
   }

   await writeFile(outFile, pdf);
   console.log(`wrote ${outFile} (${Math.round(pdf.length / 1024)} KB, ${targets.length} links)`);
} finally {
   await browser.close();
   server.close();
}
