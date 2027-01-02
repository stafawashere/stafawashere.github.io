// Validates the JSON-LD on every built page and checks it against the visible breadcrumbs.
// Usage: node scripts/check-structured-data.mjs [--dist dist] [--pending /,/work]
import { readFile, readdir } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { option } from "./option.mjs";

const siteOrigin = "https://mahfujmustafa.dev";
const personId = `${siteOrigin}/#person`;
const websiteId = `${siteOrigin}/#website`;
const siteName = "Mahfuj Mustafa";
const redirectPaths = ["/projects/allusion/", "/projects/psychedelic-model/"];
// Longer titles risk losing the name at their end in search results.
const maxTitleLength = 65;
const legalPaths = ["/privacy-policy/", "/terms-of-service/"];
const unstructuredPaths = new Set(["/404", ...redirectPaths, ...legalPaths]);

const requiredByType = {
   WebSite: ["@id", "name", "url"],
   Person: ["@id", "name", "url"],
   WebPage: ["@id", "name", "url", "isPartOf"],
   ProfilePage: ["@id", "name", "url", "isPartOf", "mainEntity"],
   CollectionPage: ["@id", "name", "url", "isPartOf"],
   BreadcrumbList: ["itemListElement"],
   ScholarlyArticle: ["@id", "headline", "author", "datePublished", "url"],
   TechArticle: ["@id", "headline", "author", "url"],
};

const distDir = resolve(option("dist", "dist"));
const pendingPaths = new Set((option("pending", "") ?? "").split(",").filter(Boolean));
const siteDataFile = resolve(import.meta.dirname, "../src/data/site.ts");

async function expectedRoutes() {
   const source = await readFile(siteDataFile, "utf8");

   return [...source.matchAll(/^\s+path: "(\/[^"]*)",$/gm)].map((match) => match[1]);
}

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

function pagePath(file) {
   const path = `/${relative(distDir, file)}`.replace(/\.html$/, "").replace(/\/index$/, "/");

   return path === "" ? "/" : path;
}

function decodeEntities(text) {
   return text
      .replace(/&#x27;|&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
}

function visibleCrumbs(html) {
   const nav = html.match(/<nav[^>]*aria-label="Breadcrumb"[^>]*>([\s\S]*?)<\/nav>/);

   if (!nav) {
      return null;
   }

   const items = [...nav[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)];

   return items.map((item) => decodeEntities(item[1].replace(/<[^>]+>/g, "").trim()));
}

function nodesOf(block) {
   return Array.isArray(block["@graph"]) ? block["@graph"] : [block];
}

function typesOf(node) {
   return [node["@type"]].flat().filter(Boolean);
}

function checkNode(node, problems) {
   for (const type of typesOf(node)) {
      const required = requiredByType[type] ?? [];

      for (const property of required) {
         const value = node[property];
         const isMissing = value === undefined || value === null || value === "";

         if (isMissing) {
            problems.push(`${type} is missing ${property}`);
         }
      }
   }
}

function checkBreadcrumbs(list, crumbs, path, problems) {
   const elements = list.itemListElement ?? [];

   elements.forEach((element, index) => {
      const isInOrder = element.position === index + 1;
      const hasTarget = typeof element.item === "string" && element.item.startsWith(siteOrigin);

      if (!isInOrder) {
         problems.push(`BreadcrumbList item ${index + 1} has position ${element.position}`);
      }

      if (!element.name) {
         problems.push(`BreadcrumbList item ${index + 1} has no name`);
      }

      if (!hasTarget) {
         problems.push(`BreadcrumbList item ${index + 1} has no item URL on ${siteOrigin}`);
      }
   });

   const lastItem = elements.at(-1)?.item;
   const pageUrl = new URL(path, siteOrigin).href;

   if (lastItem && lastItem !== pageUrl) {
      problems.push(`BreadcrumbList ends at ${lastItem}, expected ${pageUrl}`);
   }

   if (crumbs) {
      const names = elements.map((element) => element.name);
      const matchesVisible = JSON.stringify(names) === JSON.stringify(crumbs);

      if (!matchesVisible) {
         problems.push(
            `BreadcrumbList ${JSON.stringify(names)} differs from visible ${JSON.stringify(crumbs)}`,
         );
      }
   }
}

function checkReferences(nodes, problems) {
   const defined = new Set(nodes.map((node) => node["@id"]).filter(Boolean));
   const references = [];

   function collect(value) {
      if (Array.isArray(value)) {
         value.forEach(collect);

         return;
      }

      if (value && typeof value === "object") {
         const keys = Object.keys(value);
         const isReference = keys.length === 1 && keys[0] === "@id";

         if (isReference) {
            references.push(value["@id"]);
         }

         keys.forEach((key) => collect(value[key]));
      }
   }

   nodes.forEach((node) => Object.values(node).forEach(collect));

   for (const reference of references) {
      if (!defined.has(reference)) {
         problems.push(`reference ${reference} is not defined in the page graph`);
      }
   }
}

function checkIdentity(nodes, problems) {
   for (const node of nodes) {
      const types = typesOf(node);

      if (types.includes("Person") && node["@id"] !== personId) {
         problems.push(`Person @id is ${node["@id"]}, expected ${personId}`);
      }

      if (types.includes("WebSite") && node["@id"] !== websiteId) {
         problems.push(`WebSite @id is ${node["@id"]}, expected ${websiteId}`);
      }
   }
}

function checkTitle(html, problems) {
   const title = decodeEntities(html.match(/<head>[\s\S]*?<title>([^<]*)<\/title>/)?.[1] ?? "");
   const occurrences = title.split(siteName).length - 1;

   if (occurrences !== 1) {
      problems.push(`<title> "${title}" names the site ${occurrences} times`);
   }

   if (title.length > maxTitleLength) {
      problems.push(
         `<title> "${title}" is ${title.length} characters, over the limit of ${maxTitleLength}`,
      );
   }
}

const builtFiles = await walk(distDir).catch(() => []);
const files = builtFiles.filter((file) => file.endsWith(".html"));
const failures = [];
let blockCount = 0;

const routePaths = await expectedRoutes();
const builtPaths = new Set(files.map(pagePath));
const missingRoutes = [...routePaths, ...redirectPaths, ...legalPaths].filter(
   (path) => !builtPaths.has(path),
);

if (routePaths.length === 0) {
   failures.push({ path: "src/data/site.ts", problems: ["no route paths found"] });
}

if (files.length === 0) {
   failures.push({
      path: relative(process.cwd(), distDir) || distDir,
      problems: ["no HTML pages"],
   });
}

for (const path of missingRoutes) {
   failures.push({ path, problems: ["expected page was not built"] });
}

for (const file of files.sort()) {
   const path = pagePath(file);
   const html = await readFile(file, "utf8");
   const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
   const problems = [];

   checkTitle(html, problems);

   const expectsData = !unstructuredPaths.has(path) && !pendingPaths.has(path);

   if (blocks.length === 0 && expectsData) {
      problems.push("no JSON-LD");
   }

   const nodes = [];

   for (const block of blocks) {
      blockCount += 1;

      try {
         const parsed = JSON.parse(block[1]);

         if (parsed["@context"] !== "https://schema.org") {
            problems.push(`@context is ${parsed["@context"]}`);
         }

         nodes.push(...nodesOf(parsed));
      } catch (error) {
         problems.push(`JSON-LD does not parse: ${error.message}`);
      }
   }

   nodes.forEach((node) => checkNode(node, problems));
   checkReferences(nodes, problems);
   checkIdentity(nodes, problems);

   const crumbs = visibleCrumbs(html);
   const trail = nodes.find((node) => typesOf(node).includes("BreadcrumbList"));

   if (crumbs && !trail && blocks.length > 0) {
      problems.push("breadcrumbs render but there is no BreadcrumbList");
   }

   if (trail) {
      checkBreadcrumbs(trail, crumbs, path, problems);
   }

   const types = [...new Set(nodes.flatMap(typesOf))].join(", ") || "none";
   console.log(`${problems.length ? "FAIL" : "ok  "} ${path} (${types})`);

   if (problems.length) {
      failures.push({ path, problems });
   }
}

for (const failure of failures) {
   console.error(`\n${failure.path}`);
   failure.problems.forEach((problem) => console.error(`   ${problem}`));
}

const pendingNote = pendingPaths.size ? `, pending: ${[...pendingPaths].join(", ")}` : "";
console.log(`\nchecked ${blockCount} JSON-LD blocks across ${files.length} pages${pendingNote}`);

if (failures.length) {
   console.error(`${failures.length} page(s) failed`);
   process.exit(1);
}

console.log("structured data valid");
