// Fails when the resume PDF has no links or links to a local address instead of the site.
// Usage: node scripts/check-resume-pdf.mjs [--pdf dist/resume.pdf]
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const localHostPattern = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?(\/|$)/i;

function unescapePdfString(text) {
   return text.replace(/\\([()\\])/g, "$1");
}

export function linkTargets(pdfBytes) {
   const text = Buffer.from(pdfBytes).toString("latin1");

   return [...text.matchAll(/\/URI\s*\(((?:\\.|[^\\)])*)\)/g)].map((match) =>
      unescapePdfString(match[1]),
   );
}

export function pdfLinkProblems(pdfBytes) {
   const targets = linkTargets(pdfBytes);
   const localTargets = targets.filter((target) => localHostPattern.test(target));
   const problems = localTargets.map((target) => `links to a local address: ${target}`);

   if (targets.length === 0) {
      problems.push("has no link annotations");
   }

   return { targets, problems };
}

const isMain = import.meta.url === pathToFileURL(process.argv[1] ?? "").href;

if (isMain) {
   const pdfIndex = process.argv.indexOf("--pdf");
   const pdfPath = resolve(pdfIndex === -1 ? "dist/resume.pdf" : process.argv[pdfIndex + 1]);
   const { targets, problems } = pdfLinkProblems(await readFile(pdfPath));

   console.log(`checked ${targets.length} links in ${pdfPath}`);

   if (problems.length) {
      problems.forEach((problem) => console.error(`   ${problem}`));
      process.exit(1);
   }

   console.log("resume PDF links are absolute");
}
