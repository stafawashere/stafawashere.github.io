import type { ImageMetadata } from "astro";
import runsJson from "./runs.json";

export interface RunFrame {
   frame: number;
   minute: number;
   dose: number;
   scene: number;
   prior: number;
   gain: number;
   depth: number;
   recurrence: number;
   denoise: number;
   steps: number;
   rmse: number;
   detail: number;
   bump: number;
   wavelength: number;
   mirror: number;
   rotation60: number;
   image: string;
}

export interface RunConfig {
   dose: Record<string, number>;
   knobs: Record<string, number>;
}

export interface Run {
   seed: number;
   caption: string;
   scenePath: string;
   geometryArm: string;
   scheduler: string;
   denoiseSteps: number;
   config: RunConfig;
   configPath: string;
   frames: RunFrame[];
}

export interface FieldNote {
   derived: boolean;
   formula?: string;
   source?: string;
   note?: string;
}

export interface LatticeImage {
   name: string;
   kind: "injected" | "phase-scrambled";
   seed: number;
   wavelength: number;
   bump: number;
   mirror: number;
   imageStd: number;
   image: string;
   meaning: string;
}

interface RunsFile {
   source: { repository: string; commit: string; generatedBy: string; note: string };
   peakFrame: number;
   finalFrame: number;
   fields: Record<string, FieldNote>;
   seeds: Run[];
   latticeProbe: {
      injectedField: { mirror: number; bump: number; source: string };
      rendered: {
         mirrorMean: number;
         mirrorSampleSd: number;
         bumpMean: number;
         bumpSampleSd: number;
         seeds: number;
      };
      images: LatticeImage[];
   };
}

const data = runsJson as RunsFile;

const imageModules = import.meta.glob<ImageMetadata>("../../assets/research/**/*.webp", {
   eager: true,
   import: "default",
});

export const runSource = data.source;
export const fieldNotes = data.fields;
export const PEAK_FRAME = data.peakFrame;
export const FINAL_FRAME = data.finalFrame;
export const runs: Run[] = data.seeds;
export const seeds: number[] = runs.map((run) => run.seed);
export const latticeProbe = data.latticeProbe;
export const RETURN_RMSE_MAX = 0.05;
export const RETURN_DETAIL_MIN = 0.8;
export const EARLY_DETAIL_MIN = 0.6;
export const EARLY_DETAIL_THROUGH_FRAME = 11;
export const BUMP_MIN = 5;

export function getRun(seed: number): Run {
   const match = runs.find((run) => run.seed === seed);

   if (!match) {
      throw new Error(`No recorded run for seed ${seed}`);
   }

   return match;
}

export function getFrame(seed: number, frame: number): RunFrame {
   const match = getRun(seed).frames.find((row) => row.frame === frame);

   if (!match) {
      throw new Error(`No frame ${frame} in seed ${seed}`);
   }

   return match;
}

export function assetImage(relativePath: string): ImageMetadata {
   const image = imageModules[`../../assets/research/${relativePath}`];

   if (!image) {
      throw new Error(`Missing research image ${relativePath}`);
   }

   return image;
}

export function frameImage(seed: number, frame: number): ImageMetadata {
   return assetImage(getFrame(seed, frame).image);
}

export function latticeImage(name: string): ImageMetadata {
   const match = latticeProbe.images.find((entry) => entry.name === name);

   if (!match) {
      throw new Error(`No lattice probe image ${name}`);
   }

   return assetImage(match.image);
}

export function minuteLabel(row: Pick<RunFrame, "minute">): string {
   return row.minute.toFixed(1);
}

export function frameLabel(frame: number): string {
   return String(frame).padStart(2, "0");
}

export function meanAndSampleSd(values: number[]): { mean: number; sd: number } {
   const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
   const squared = values.reduce((sum, value) => sum + (value - mean) ** 2, 0);

   return { mean, sd: Math.sqrt(squared / (values.length - 1)) };
}

export function acrossSeeds(frame: number, field: keyof RunFrame): { mean: number; sd: number } {
   const values = runs.map((run) => Number(getFrame(run.seed, frame)[field]));

   return meanAndSampleSd(values);
}

export function hasReturned(seed: number): boolean {
   const final = getFrame(seed, FINAL_FRAME);
   const isCloseInPixels = final.rmse <= RETURN_RMSE_MAX;
   const keepsFineDetail = final.detail >= RETURN_DETAIL_MIN;

   return isCloseInPixels && keepsFineDetail;
}
