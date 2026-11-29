import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import runsJson from "@/data/research/runs.json";
import {
   FINAL_FRAME,
   PEAK_FRAME,
   acrossSeeds,
   frameImage,
   getFrame,
   hasReturned,
   latticeImage,
   latticeProbe,
   minuteLabel,
   runs,
} from "@/data/research/runs";
import { projectBySlug } from "@/data/projects";
import { scoreTally } from "@/data/research/study";

describe("recorded runs", () => {
   it("holds three seeds with frames 0 to 39 in order", () => {
      expect(runs.map((run) => run.seed)).toEqual([0, 1, 2]);

      for (const run of runs) {
         expect(run.frames.map((row) => row.frame)).toEqual(
            Array.from({ length: FINAL_FRAME + 1 }, (_, index) => index),
         );
      }
   });

   it("matches the values the study reports", () => {
      expect(PEAK_FRAME).toBe(13);
      expect(getFrame(0, 13).rmse).toBeCloseTo(0.2766, 4);
      expect(getFrame(0, 39).rmse).toBeCloseTo(0.0241, 4);
      expect(getFrame(1, 13).rmse).toBeCloseTo(0.236, 3);
      expect(getFrame(2, 13).rmse).toBeCloseTo(0.2986, 4);
      expect(getFrame(0, 13).detail).toBeCloseTo(0.022, 3);
      expect(acrossSeeds(FINAL_FRAME, "rmse").mean).toBeCloseTo(0.0277, 4);
      expect(acrossSeeds(FINAL_FRAME, "detail").mean).toBeCloseTo(0.846, 3);
      expect(latticeProbe.rendered.mirrorMean).toBeCloseTo(0.12, 3);
   });

   it("starts every run at zero distance from its own first frame", () => {
      for (const run of runs) {
         expect(getFrame(run.seed, 0).rmse).toBe(0);
      }
   });

   it("counts every seed as returned", () => {
      expect(runs.every((run) => hasReturned(run.seed))).toBe(true);
   });

   it("has an image for every frame and lattice probe", () => {
      for (const run of runs) {
         for (const row of run.frames) {
            expect(frameImage(run.seed, row.frame).width).toBeGreaterThan(0);
         }
      }

      for (const entry of latticeProbe.images) {
         expect(latticeImage(entry.name).width).toBeGreaterThan(0);
      }
   });

   it("publishes the same data it renders", () => {
      const published = JSON.parse(readFileSync("public/research/forest-road-runs.json", "utf8"));

      expect(published).toEqual(runsJson);
   });
});

describe("displayed minutes", () => {
   it("show the stored minute of every frame to one decimal", () => {
      for (const storedSeed of runsJson.seeds) {
         const run = runs.find((entry) => entry.seed === storedSeed.seed);

         for (const storedFrame of storedSeed.frames) {
            const row = run?.frames[storedFrame.frame];
            const shown = row ? Number(minuteLabel(row)) : Number.NaN;

            expect(Math.abs(shown - storedFrame.minute)).toBeLessThanOrEqual(0.05);
         }
      }
   });

   it("rounds frames 6 and 7 the way runs.json holds them", () => {
      expect(minuteLabel(getFrame(0, 6))).toBe("1.8");
      expect(minuteLabel(getFrame(0, 7))).toBe("2.2");
   });
});

describe("scoreboard tally", () => {
   it("counts the implementation check apart from the five scientific checks", () => {
      expect(scoreTally.scientificTotal).toBe(5);
      expect(scoreTally.scientificPassed).toBe(1);
      expect(scoreTally.implementationPassed).toBe(true);
   });

   it("matches the study's project evidence to the tally", () => {
      const evidenceValues = projectBySlug("psychedelic-vision-study").evidence.map(
         (item) => item.value,
      );
      const implementationClause = scoreTally.implementationPassed
         ? "plus the implementation check"
         : "and the implementation check missed";
      const expected = `${scoreTally.scientificPassed} of ${scoreTally.scientificTotal} scientific checks passed, ${implementationClause}`;

      expect(evidenceValues).toContain(expected);
   });
});
