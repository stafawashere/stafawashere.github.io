// Fails when a heading on a built page ends in a period. The name mark's period is aria-hidden,
// so it is not part of the heading text this reads.
// Usage: node scripts/check-headings.mjs [--dist dist]
import { readFile, readdir } from "node:fs/promises";
import { join, relative, resolve } from "node:path";

const distIndex = process.argv.indexOf("--dist");
const distDir = resolve(distIndex === -1 ? "dist" : process.argv[distIndex + 1]);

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

function headingText(innerHtml) {
   return innerHtml
      .replace(/<(\w+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, "")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;|&#160;/g, " ")
      .replace(/&#39;|&#x27;/g, "'")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
}

const files = (await walk(distDir).catch(() => [])).filter((file) => file.endsWith(".html"));
const failures = [];
let headingCount = 0;

for (const file of files.sort()) {
   const html = await readFile(file, "utf8");
   const page = `/${relative(distDir, file)}`;

   for (const match of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)) {
      const text = headingText(match[2]);
      headingCount += 1;

      if (text.endsWith(".")) {
         failures.push(`${page} h${match[1]} "${text}"`);
      }
   }
}

console.log(`checked ${headingCount} headings across ${files.length} pages`);

if (files.length === 0) {
   console.error(`no HTML pages in ${distDir}`);
   process.exit(1);
}

if (failures.length) {
   failures.forEach((failure) => console.error(`   ${failure}`));
   console.error(`${failures.length} heading(s) end in a period`);
   process.exit(1);
}

console.log("no heading ends in a period");
