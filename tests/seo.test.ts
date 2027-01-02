import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { routes, siteName } from "@/data/site";
import { profile } from "@/data/profile";
import { caseStudyStructuredData, homeStructuredData } from "@/lib/structured-data";
import {
   findRoute,
   fullTitle,
   movedPages,
   normalisePath,
   ogImageAltFor,
   ogImageFor,
   ogImageName,
   ogRoutes,
   pageName,
   redirectPage,
} from "@/lib/seo";

const pagesDir = new URL("../src/pages/", import.meta.url);
const publicDir = new URL("../public/", import.meta.url);

function pagePaths(): string[] {
   const files = readdirSync(pagesDir, { recursive: true, encoding: "utf8" });

   return files
      .filter((file) => file.endsWith(".astro"))
      .map((file) => normalisePath(`/${file.replace(/\.astro$/, "")}`));
}

describe("moved pages", () => {
   it("sends the old project URLs to the pages that replaced them", () => {
      expect(movedPages).toEqual({
         "/projects/allusion": "/work/allusion",
         "/projects/psychedelic-model": "/research/psychedelic-model",
      });

      for (const [from, to] of Object.entries(movedPages)) {
         const replacement = findRoute(to);

         expect(findRoute(from), from).toBeUndefined();
         expect(replacement, to).toBeDefined();
      }
   });

   it("redirects at once and names the new URL as canonical", () => {
      const html = redirectPage("/work/allusion");

      expect(html).toContain('<meta http-equiv="refresh" content="0; url=/work/allusion">');
      expect(html).toContain(
         '<link rel="canonical" href="https://mahfujmustafa.dev/work/allusion">',
      );
      expect(html).not.toContain("noindex");
   });
});

describe("route table", () => {
   it("has a route entry for every page in src/pages", () => {
      const paths = pagePaths();

      expect(paths.length).toBeGreaterThan(0);

      for (const path of paths) {
         expect(findRoute(path), path).toBeDefined();
      }
   });

   it("gives every route a share card that exists in public/og and its own alt text", () => {
      for (const route of routes) {
         const image = ogImageFor(route.path);
         const imageExists = image !== undefined && existsSync(new URL(`.${image}`, publicDir));
         const alt = ogImageAltFor(route.path, route.title);

         expect(imageExists, route.path).toBe(true);
         expect(alt, route.path).not.toBe(route.title);
      }
   });

   it("only lists share cards for routes that exist", () => {
      for (const path of ogRoutes) {
         expect(findRoute(path), path).toBeDefined();
      }
   });
});

describe("path helpers", () => {
   it("normalises built file names and trailing slashes to route paths", () => {
      expect(normalisePath("/index.html")).toBe("/");
      expect(normalisePath("/")).toBe("/");
      expect(normalisePath("/work.html")).toBe("/work");
      expect(normalisePath("/work/index")).toBe("/work");
      expect(normalisePath("/work/")).toBe("/work");
      expect(normalisePath("/research/psychedelic-model.html")).toBe("/research/psychedelic-model");
   });

   it("names share cards after the route", () => {
      expect(ogImageName("/")).toBe("home");
      expect(ogImageName("/work/allusion")).toBe("work-allusion");
      expect(ogImageFor("/no-such-page")).toBeUndefined();
   });
});

describe("titles", () => {
   const suffix = ` · ${siteName}`;

   it("adds the site name once", () => {
      expect(fullTitle("Work")).toBe(`Work${suffix}`);
      expect(fullTitle(`Work${suffix}`)).toBe(`Work${suffix}`);
      expect(fullTitle(`Work${suffix}${suffix}`)).toBe(`Work${suffix}`);
   });

   it("keeps every title short enough for a search result to show the name at its end", () => {
      const longTitles = routes.map((route) => route.title).filter((title) => title.length > 65);

      expect(longTitles).toEqual([]);
   });

   it("uses the bare site name for the home page or a missing title", () => {
      expect(fullTitle(undefined)).toBe(siteName);
      expect(fullTitle(siteName)).toBe(siteName);
      expect(pageName(`About${suffix}`)).toBe("About");
   });
});

describe("case study structured data", () => {
   function aboutNode(slug: string): Record<string, unknown> {
      const graph = caseStudyStructuredData(slug)["@graph"] as Record<string, unknown>[];
      const article = graph.find((node) => node["@type"] === "TechArticle");

      return article?.["about"] as Record<string, unknown>;
   }

   it("lists languages, not libraries, for published code", () => {
      expect(aboutNode("disky")["programmingLanguage"]).toEqual(["Python"]);
      expect(aboutNode("distribution-network")["programmingLanguage"]).toEqual([
         "TypeScript",
         "SQL",
      ]);
   });

   it("states each dated route's publish date on its TechArticle", () => {
      const datedRoutes = routes.filter((route) => route.datePublished);

      expect(datedRoutes.map((route) => route.path)).toEqual([
         "/work/allusion",
         "/work/disky",
         "/work/distribution-network",
      ]);

      for (const route of datedRoutes) {
         const slug = route.path.replace("/work/", "");
         const graph = caseStudyStructuredData(slug)["@graph"] as Record<string, unknown>[];
         const article = graph.find((node) => node["@type"] === "TechArticle");

         expect(article?.["datePublished"], slug).toBe(route.datePublished);
      }
   });

   it("does not describe Allusion as published source code", () => {
      const allusion = aboutNode("allusion");

      expect(allusion["@type"]).toBe("CreativeWork");
      expect(allusion).not.toHaveProperty("programmingLanguage");
      expect(allusion).not.toHaveProperty("codeRepository");
   });
});

describe("identity structured data", () => {
   it("describes the home page as a profile of one person with a handle and a portrait", () => {
      const graph = homeStructuredData()["@graph"] as Record<string, unknown>[];
      const person = graph.find((node) => node["@type"] === "Person");
      const page = graph.find((node) => node["@type"] === "ProfilePage");

      expect(page?.["mainEntity"]).toEqual({ "@id": person?.["@id"] });
      expect(person?.["alternateName"]).toBe(profile.handle);
      expect(person?.["image"]).toBe(`https://mahfujmustafa.dev${profile.portraitPath}`);
      expect(existsSync(new URL(`.${profile.portraitPath}`, publicDir))).toBe(true);
   });
});
