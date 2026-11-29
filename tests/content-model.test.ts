import { describe, expect, it } from "vitest";
import { competencies } from "@/data/competencies";
import { disciplines } from "@/data/disciplines";
import { experience, lanes } from "@/data/experience";
import { evidenceLedger, headlineOptions } from "@/data/profile";
import { projects } from "@/data/projects";
import { findings } from "@/data/security";
import { routes } from "@/data/site";

const projectSlugs = new Set(projects.map((project) => project.slug));
const routePaths = new Set(routes.map((route) => route.path));

function pathOf(href: string): string {
   return href.split("#")[0] ?? href;
}

describe("projects", () => {
   it("has twelve projects split 2, 3 and 7 across the tiers", () => {
      const countFor = (tier: string) => projects.filter((project) => project.tier === tier).length;

      expect(projects).toHaveLength(12);
      expect(countFor("flagship")).toBe(2);
      expect(countFor("selected")).toBe(3);
      expect(countFor("supporting")).toBe(7);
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
});
