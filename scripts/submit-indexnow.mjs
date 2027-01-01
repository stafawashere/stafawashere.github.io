// Tells IndexNow (Bing and others) which sitemap pages a deploy changed, once they are live.
// Usage: node scripts/submit-indexnow.mjs --previous <old site> [--dist dist], or --all for every sitemap page.
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { option } from "./option.mjs";

const siteOrigin = "https://mahfujmustafa.dev";
const key = "4bef0157b856928cced1b604109367b4";
const pollSeconds = 10;
const maxPolls = 24;
const requestTimeoutMs = 15_000;

// Styles are inlined and scripts have hashed names, so a shared edit would mark every page as changed.
export function comparable(file) {
   return file
      ?.toString("latin1")
      .replace(/<style[^>]*>.*?<\/style>/gs, "")
      .replace(/(\/_astro\/[^"'\s)]*?)\.[\w-]{8}\./g, "$1.");
}

export function sitemapUrls(sitemap) {
   return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
}

async function readPage(directory, url) {
   const path = new URL(url).pathname;
   const candidates = path === "/" ? ["index.html"] : [`${path}.html`, path];

   for (const candidate of candidates) {
      const file = await readFile(join(directory, candidate)).catch(() => undefined);

      if (file) {
         return file;
      }
   }

   return undefined;
}

export async function changedUrls(previousDir, distDir) {
   const sitemaps = await Promise.all(
      [previousDir, distDir].map((directory) => readFile(join(directory, "sitemap.xml"), "utf8")),
   );
   const urls = [...new Set(sitemaps.flatMap(sitemapUrls))];
   const changed = await Promise.all(
      urls.map(async (url) => {
         const before = comparable(await readPage(previousDir, url));
         const after = comparable(await readPage(distDir, url));

         return before !== after;
      }),
   );

   return urls.filter((_, index) => changed[index]);
}

async function isLive(distDir, url) {
   const expected = await readPage(distDir, url);
   const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(requestTimeoutMs),
   });

   if (!expected) {
      return response.status === 404;
   }

   return response.ok && expected.equals(Buffer.from(await response.arrayBuffer()));
}

async function waitUntilLive(distDir, urls) {
   for (let poll = 0; poll < maxPolls; poll += 1) {
      const live = await Promise.all(urls.map((url) => isLive(distDir, url).catch(() => false)));

      if (live.every(Boolean)) {
         return;
      }

      await sleep(pollSeconds * 1000);
   }

   throw new Error(`The deploy was not live after ${pollSeconds * maxPolls} seconds`);
}

async function submit(urlList) {
   const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      signal: AbortSignal.timeout(requestTimeoutMs),
      body: JSON.stringify({ host: new URL(siteOrigin).host, key, urlList }),
   });

   if (!response.ok) {
      throw new Error(`IndexNow answered ${response.status}: ${await response.text()}`);
   }

   console.log(`IndexNow answered ${response.status} for:\n${urlList.join("\n")}`);
}

async function main() {
   const distDir = resolve(option("dist", "dist"));

   if (process.argv.includes("--all")) {
      const response = await fetch(`${siteOrigin}/sitemap.xml`, {
         signal: AbortSignal.timeout(requestTimeoutMs),
      });
      const urls = sitemapUrls(await response.text());

      if (!response.ok || urls.length === 0) {
         throw new Error(`The live sitemap answered ${response.status} with ${urls.length} pages`);
      }

      await submit(urls);
      return;
   }

   const urls = await changedUrls(resolve(option("previous")), distDir);

   if (urls.length === 0) {
      console.log("No sitemap page changed");
      return;
   }

   await waitUntilLive(distDir, urls);
   await submit(urls);
}

const isRunDirectly = import.meta.url === pathToFileURL(process.argv[1] ?? "").href;

if (isRunDirectly) {
   await main();
}
