import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedUrls } from "../scripts/submit-indexnow.mjs";

const origin = "https://mahfujmustafa.dev";

function site(pages: Record<string, string>) {
   const directory = mkdtempSync(join(tmpdir(), "indexnow-"));
   const locations = Object.keys(pages).map((path) => `<loc>${origin}${path}</loc>`);

   writeFileSync(join(directory, "sitemap.xml"), locations.join(""));

   for (const [path, body] of Object.entries(pages)) {
      const isFile = path.includes(".");
      const name = path === "/" ? "index.html" : isFile ? path : `${path}.html`;
      const target = join(directory, name);

      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, body);
   }

   return directory;
}

describe("IndexNow submission", () => {
   it("reports edited, added and removed pages and leaves out unchanged ones", async () => {
      const previous = site({ "/": "same", "/work/a": "old", "/gone": "x", "/resume.pdf": "1" });
      const next = site({ "/": "same", "/work/a": "new", "/added": "x", "/resume.pdf": "2" });
      const changed = await changedUrls(previous, next);

      expect(changed.sort()).toEqual(
         ["/added", "/gone", "/resume.pdf", "/work/a"].map((path) => origin + path),
      );
   });

   it("ignores shared style edits and hashed script names", async () => {
      const previous = site({
         "/": '<style>a{color:red}</style><script src="/_astro/Base.DxK3_a9Z.js">',
      });
      const next = site({
         "/": '<style>a{color:tan}</style><script src="/_astro/Base.B1-qRt7w.js">',
      });

      expect(await changedUrls(previous, next)).toEqual([]);
   });

   it("serves the key the script sends from the site root", () => {
      const script = readFileSync("scripts/submit-indexnow.mjs", "utf8");
      const key = script.match(/const key = "([0-9a-f]{32})"/)?.[1];
      const keyFile = `public/${key}.txt`;

      expect(existsSync(keyFile)).toBe(true);
      expect(readFileSync(keyFile, "utf8")).toBe(key);
   });
});
