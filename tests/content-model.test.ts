import { describe, expect, it } from "vitest";
import { competencies } from "@/data/competencies";
import { disciplines } from "@/data/disciplines";
import { experience, lanes } from "@/data/experience";
import { evidenceLedger, headlineOptions } from "@/data/profile";
import { projects } from "@/data/projects";
import { resumeSections } from "@/data/resume";
import { allusion, caseStudy, findings } from "@/data/security";
import { routes } from "@/data/site";
import { exhibitionLayout } from "@/data/work";

const projectSlugs = new Set(projects.map((project) => project.slug));
const routePaths = new Set(routes.map((route) => route.path));

function pathOf(href: string): string {
   return href.split("#")[0] ?? href;
}

describe("projects", () => {
   it("has eleven projects split 2, 3 and 6 across the tiers", () => {
      const countFor = (tier: string) => projects.filter((project) => project.tier === tier).length;

      expect(projects).toHaveLength(11);
      expect(countFor("flagship")).toBe(2);
      expect(countFor("selected")).toBe(3);
      expect(countFor("supporting")).toBe(6);
   });

   it("states the project count in the archive description", () => {
      const spelled = ["Ten", "Eleven", "Twelve", "Thirteen"];
      const expected = spelled[projects.length - 10];
      const description = routes.find((route) => route.path === "/work")?.description ?? "";

      expect(description.startsWith(`${expected} projects`), description).toBe(true);
   });

   it("never links the Allusion repository from project, competency or resume data", () => {
      const hrefs = [
         ...projects.flatMap((project) => [project.url, ...project.links.map((link) => link.href)]),
         ...competencies.flatMap((competency) => competency.proofs.map((proof) => proof.href)),
         ...resumeSections.flatMap((section) => section.items.map((item) => item.href ?? "")),
      ];
      const repositoryLinks = hrefs.filter((href) =>
         href.toLowerCase().includes("github.com/stafawashere/allusion"),
      );

      expect(hrefs.length).toBeGreaterThan(20);
      expect(repositoryLinks).toEqual([]);
   });

   it("places every project once in the exhibition and fills every row", () => {
      const placedSlugs = exhibitionLayout.map((placement) => placement.slug);
      const rowsAreFull = (spans: number[]) => {
         let used = 0;

         for (const span of spans) {
            used += span;

            if (used > 12) {
               return false;
            }

            if (used === 12) {
               used = 0;
            }
         }

         return used === 0;
      };

      expect([...placedSlugs].sort()).toEqual([...projectSlugs].sort());
      expect(rowsAreFull(exhibitionLayout.map((placement) => placement.medium))).toBe(true);
      expect(rowsAreFull(exhibitionLayout.map((placement) => placement.wide))).toBe(true);
   });

   it("uses each slug once", () => {
      expect(projectSlugs.size).toBe(projects.length);
   });

   it("points every site link at a known route", () => {
      const siteUrls = projects.map((project) => project.url).filter((url) => url.startsWith("/"));

      for (const url of siteUrls) {
         expect(routePaths, url).toContain(pathOf(url));
      }
   });
});

describe("cross references", () => {
   it("maps every discipline to existing projects", () => {
      for (const discipline of disciplines) {
         for (const slug of discipline.projects) {
            expect(projectSlugs, `${discipline.id} -> ${slug}`).toContain(slug);
         }
      }
   });

   it("maps every competency proof to an existing project and a GitHub file", () => {
      for (const competency of competencies) {
         expect(competency.proofs.length, competency.id).toBeGreaterThan(0);

         for (const proof of competency.proofs) {
            const isGithubBlob =
               proof.href.startsWith("https://github.com/") && proof.href.includes("/blob/");
            const namesTheFile = proof.href.endsWith(proof.file.split("#")[0] ?? proof.file);

            expect(projectSlugs, `${competency.id} -> ${proof.project}`).toContain(proof.project);
            expect(isGithubBlob, proof.href).toBe(true);
            expect(namesTheFile, proof.href).toBe(true);
         }
      }
   });

   it("ties experience entries to known lanes and projects", () => {
      const laneIds = new Set(lanes.map((lane) => lane.id));

      for (const entry of experience) {
         expect(laneIds, entry.id).toContain(entry.lane);

         for (const slug of entry.related) {
            expect(projectSlugs, `${entry.id} -> ${slug}`).toContain(slug);
         }
      }
   });

   it("links every ledger entry to a known route", () => {
      for (const entry of evidenceLedger) {
         expect(routePaths, entry.id).toContain(pathOf(entry.href));
      }
   });
});

describe("profile and security copy", () => {
   it("marks exactly one headline as the default", () => {
      expect(headlineOptions.filter((option) => option.isDefault)).toHaveLength(1);
   });

   it("moves every finding's decision from the client to the server", () => {
      for (const finding of findings) {
         expect(finding.before.decides, finding.id).toBe("client");
         expect(finding.after.decides, finding.id).toBe("server");
         expect(finding.disclosure.length, finding.id).toBeGreaterThan(0);
         expect(finding.status, finding.id).toContain("patched");
      }
   });

   it("states the Allusion patch claim in one wording and never mentions a public repository", () => {
      const allusionProject = projects.find((project) => project.slug === "allusion");
      const claimLines = [
         allusion.disclosure,
         caseStudy.lede,
         ...caseStudy.opening.outcomes,
         ...findings.map((finding) => finding.disclosure),
         ...(allusionProject?.evidence.map((item) => item.label) ?? []),
      ].filter((line) => /patched/i.test(line));

      expect(claimLines.length).toBeGreaterThan(0);

      for (const line of claimLines) {
         expect(line).toMatch(/reported and patched before publication/i);
         expect(line).not.toMatch(/\bpublic\b|repository/i);
      }
   });
});
