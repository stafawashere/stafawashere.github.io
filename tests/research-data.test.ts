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
   runs,
} from "@/data/research/runs";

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
