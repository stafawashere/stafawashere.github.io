// Checks every internal link, asset and fragment in the built site, and the sitemap.
// Usage: node scripts/check-links.mjs [--dist dist] [--pending /work,/research] [--external]
import { readFile, readdir, stat } from "node:fs/promises";
import { join, relative, resolve } from "node:path";

const siteOrigin = "https://mahfujmustafa.dev";

function option(name, fallback) {
   const index = process.argv.indexOf(`--${name}`);

   return index === -1 ? fallback : process.argv[index + 1];
}

const distDir = resolve(option("dist", "dist"));
const pendingPrefixes = (option("pending", "") ?? "").split(",").filter(Boolean);
const checkExternal = process.argv.includes("--external");

async function walk(directory) {
   const entries = await readdir(directory, { withFileTypes: true });
   const nested = await Promise.all(
      entries.map((entry) => {
         const fullPath = join(directory, entry.name);

         return entry.isDirectory() ? walk(fullPath) : [fullPath];
      }),
   );

   return nested.flat();
}

async function isFile(path) {
   const info = await stat(path).catch(() => null);

   return Boolean(info?.isFile());
}

async function resolveTarget(pathname) {
   const decoded = decodeURIComponent(pathname);
   const candidates = [decoded, `${decoded}.html`, join(decoded, "index.html")];

   for (const candidate of candidates) {
      const fullPath = join(distDir, candidate);

      if (await isFile(fullPath)) {
         return fullPath;
      }
   }

   return null;
}

function pageUrl(file) {
   const path = `/${relative(distDir, file)}`.replace(/\.html$/, "").replace(/\/index$/, "/");

   return new URL(path, siteOrigin);
}

const attributePattern = /\s(href|src|srcset|content)="([^"]*)"/g;
const idPattern = /\sid="([^"]+)"/g;

function collectReferences(html) {
   const references = [];

   for (const match of html.matchAll(attributePattern)) {
      const [, attribute, value] = match;

      if (attribute === "srcset") {
         value.split(",").forEach((candidate) => references.push(candidate.trim().split(/\s+/)[0]));
      } else if (attribute === "content") {
         const isUrl = value.startsWith("/") || value.startsWith(siteOrigin);

         if (isUrl) {
            references.push(value);
         }
      } else {
         references.push(value);
      }
   }

   return references.filter(Boolean);
}

const idCache = new Map();

async function idsIn(file) {
   if (!idCache.has(file)) {
      const html = await readFile(file, "utf8");
      idCache.set(file, new Set([...html.matchAll(idPattern)].map((match) => match[1])));
   }

   return idCache.get(file);
}

const files = await walk(distDir);
const pages = files.filter((file) => file.endsWith(".html"));
const failures = [];
const pending = [];
const external = new Map();
let checked = 0;

function isPending(pathname) {
   return pendingPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
   );
}

async function checkInternal(url, source) {
   const pathname = url.pathname === "/" ? "/index" : url.pathname;
   const target = await resolveTarget(pathname);
   checked += 1;

   if (!target) {
      const record = `${source} -> ${url.pathname}${url.hash}`;
      (isPending(url.pathname) ? pending : failures).push(record);
      return;
   }

   const fragment = decodeURIComponent(url.hash.slice(1));
   const needsFragment = fragment !== "" && target.endsWith(".html");

   if (needsFragment && !(await idsIn(target)).has(fragment)) {
      failures.push(`${source} -> ${url.pathname}#${fragment} (no element with that id)`);
   }
}

for (const page of pages) {
   const html = await readFile(page, "utf8");
   const base = pageUrl(page);
   const source = `/${relative(distDir, page)}`;

   for (const reference of collectReferences(html)) {
      const skip = /^(mailto:|tel:|data:|javascript:)/.test(reference);

      if (skip) {
         continue;
      }

      const url = new URL(reference.replaceAll("&amp;", "&"), base);
      const isInternal = url.origin === siteOrigin;

      if (isInternal) {
         await checkInternal(url, source);
      } else if (url.protocol.startsWith("http")) {
         const sources = external.get(url.href) ?? new Set();
         sources.add(source);
         external.set(url.href, sources);
      }
   }
}

const sitemapFile = join(distDir, "sitemap.xml");

if (await isFile(sitemapFile)) {
   const sitemap = await readFile(sitemapFile, "utf8");

   for (const match of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      await checkInternal(new URL(match[1]), "/sitemap.xml");
   }
} else {
   failures.push("dist/sitemap.xml is missing");
}

console.log(`checked ${checked} internal references across ${pages.length} pages`);

if (pending.length > 0) {
   console.log(`\npending routes (${new Set(pending).size}), allowed by --pending:`);
   [...new Set(pending)].forEach((line) => console.log(`  ${line}`));
}

if (checkExternal) {
   const urls = [...external.keys()];
   const results = [];
   let cursor = 0;

   async function worker() {
      while (cursor < urls.length) {
         const url = urls[cursor];
         cursor += 1;

         const request = (method) =>
            fetch(url, {
               method,
               redirect: "follow",
               signal: AbortSignal.timeout(15000),
               headers: { "User-Agent": "Mozilla/5.0 (link check)" },
            });

         try {
            let response = await request("HEAD");

            if (response.status >= 400) {
               response = await request("GET");
            }

            results.push({ url, status: response.status });
         } catch (error) {
            results.push({ url, status: error.name });
         }
      }
   }

   await Promise.all(Array.from({ length: 6 }, worker));
   results.sort((first, second) => first.url.localeCompare(second.url));
   console.log(`\nexternal (${results.length}):`);
   results.forEach(({ url, status }) => console.log(`  ${status}  ${url}`));
}

if (failures.length > 0) {
   console.log(`\nbroken (${failures.length}):`);
   [...new Set(failures)].forEach((line) => console.log(`  ${line}`));
   process.exit(1);
}

console.log("\nno broken internal links");
