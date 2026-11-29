import { describe, expect, it } from "vitest";
import { experience } from "@/data/experience";
import { contacts } from "@/data/profile";
import { projectIndex } from "@/data/projects";
import { resumeSections } from "@/data/resume";
import { findings } from "@/data/security";
import { service } from "@/data/service";
import { LAST_FRAME, rmseSeries } from "@/data/research/study";

describe("project index", () => {
   it("uses unique, sequential ids", () => {
      const ids = projectIndex.map((project) => project.id);
      const expected = ids.map((_, index) => `PRJ-${String(index + 1).padStart(2, "0")}`);

      expect(ids).toEqual(expected);
   });

   it("links every entry to a site path or an https url", () => {
      for (const project of projectIndex) {
         const isSitePath = project.url.startsWith("/");
         const isHttps = project.url.startsWith("https://");

         expect(isSitePath || isHttps, project.name).toBe(true);
      }
   });
});

describe("security findings", () => {
   it("lists six findings with unique ids", () => {
      const ids = new Set(findings.map((finding) => finding.id));

      expect(findings).toHaveLength(6);
      expect(ids.size).toBe(6);
   });
});

describe("weekly hours", () => {
   const MAX_HOURS_PER_COMMITMENT = 15;
   const commitments = [...experience, ...service].filter(
      (entry) => entry.hoursPerWeek !== undefined,
   );
   const resumeItems = resumeSections.flatMap((section) => section.items);
   const resumeIdsFor = (entry: (typeof commitments)[number]) => {
      const relatedIds = "related" in entry ? entry.related : [];

      return [entry.id, ...relatedIds];
   };

   it("gives each commitment whole hours inside the scale and its own period", () => {
      expect(commitments.length).toBeGreaterThan(0);

      for (const entry of commitments) {
         const hours = entry.hoursPerWeek ?? 0;

         expect(Number.isInteger(hours), entry.id).toBe(true);
         expect(hours, entry.id).toBeGreaterThan(0);
         expect(hours, entry.id).toBeLessThanOrEqual(MAX_HOURS_PER_COMMITMENT);
         expect(entry.period.trim(), entry.id).not.toBe("");
      }
   });

   it("shows each commitment's hours on the resume beside that commitment's period", () => {
      for (const entry of commitments) {
         const ids = resumeIdsFor(entry);
         const item = resumeItems.find((candidate) => ids.includes(candidate.id));

         expect(item, entry.id).toBeDefined();
         expect(item?.period, entry.id).toBe(entry.period);
         expect(item?.meta, entry.id).toBe(`About ${entry.hoursPerWeek}\u00a0hrs/week`);
      }
   });

   it("never puts hours on a resume item that has none in the data", () => {
      const hoursPattern = /hrs\/week/;
      const idsWithHours = new Set(commitments.flatMap(resumeIdsFor));

      for (const item of resumeItems) {
         const showsHours = hoursPattern.test(item.meta ?? "");
         const isUnbacked = showsHours && !idsWithHours.has(item.id);

         expect(isUnbacked, item.id).toBe(false);
      }
   });
});

describe("rmse series", () => {
   it("runs from frame 0 to the last frame in order", () => {
      const frames = rmseSeries.map((sample) => sample.frame);
      const sorted = [...frames].sort((a, b) => a - b);

      expect(frames).toEqual(sorted);
      expect(frames[0]).toBe(0);
      expect(frames.at(-1)).toBe(LAST_FRAME);
   });

   it("peaks at frame 13 with 0.2766", () => {
      const peak = rmseSeries.reduce((best, sample) => (sample.rmse > best.rmse ? sample : best));

      expect(peak).toEqual({ frame: 13, rmse: 0.2766 });
   });
});

describe("contacts", () => {
   it("gives every contact a mailto or https link", () => {
      for (const contact of contacts) {
         const isMail = contact.href.startsWith("mailto:");
         const isHttps = contact.href.startsWith("https://");

         expect(isMail || isHttps, contact.label).toBe(true);
      }
   });
});
