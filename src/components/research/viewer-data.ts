import { getImage } from "astro:assets";
import {
   BUMP_MIN,
   EARLY_DETAIL_MIN,
   EARLY_DETAIL_THROUGH_FRAME,
   FINAL_FRAME,
   PEAK_FRAME,
   RETURN_DETAIL_MIN,
   RETURN_RMSE_MAX,
   frameImage,
   frameLabel,
   runs,
} from "@/data/research/runs";
import { knobs } from "@/data/research/study";
import {
   metricLabel,
   plottedMetrics,
   readField,
   viewerCopy,
   type ControlKey,
   type MetricKey,
} from "@/data/research/copy";
import type { PlotThreshold } from "./QuantPlot.astro";

export interface FrameSource {
   src: string;
   srcset: string;
   width: number;
   height: number;
}

export interface ViewerPayload {
   count: number;
   final: number;
   rmseDigits: number;
   widths: [number, number];
   seeds: { seed: number; images: [string, string][] }[];
}

const SMALL_WIDTH = 256;

export async function frameSource(seed: number, frame: number): Promise<FrameSource> {
   const original = frameImage(seed, frame);
   const small = await getImage({ src: original, width: SMALL_WIDTH, format: "webp" });

   return {
      src: original.src,
      srcset: `${small.src} ${SMALL_WIDTH}w, ${original.src} ${original.width}w`,
      width: original.width,
      height: original.height,
   };
}

async function imagePair(seed: number, frame: number): Promise<[string, string]> {
   const original = frameImage(seed, frame);
   const small = await getImage({ src: original, width: SMALL_WIDTH, format: "webp" });

   return [original.src, small.src];
}

export async function buildViewerPayload(): Promise<ViewerPayload> {
   const seeds = await Promise.all(
      runs.map(async (run) => ({
         seed: run.seed,
         images: await Promise.all(run.frames.map((row) => imagePair(run.seed, row.frame))),
      })),
   );
   const firstRun = runs[0];
   const fullWidth = firstRun ? frameImage(firstRun.seed, 0).width : SMALL_WIDTH;

   return {
      count: firstRun?.frames.length ?? 0,
      final: FINAL_FRAME,
      rmseDigits: metricLabel("rmse").digits,
      widths: [SMALL_WIDTH, fullWidth],
      seeds,
   };
}

export function seriesFor(metric: MetricKey) {
   return runs.map((run) => ({
      id: String(run.seed),
      label: `${viewerCopy.seed} ${run.seed}`,
      values: run.frames.map((row) => readField(row, metric) ?? null),
   }));
}

export function thresholdsFor(metric: MetricKey): PlotThreshold[] {
   const judgedAt = FINAL_FRAME;

   if (metric === "rmse") {
      return [
         {
            value: RETURN_RMSE_MAX,
            label: `${viewerCopy.threshold} ≤ ${RETURN_RMSE_MAX}, ${viewerCopy.judgedAt}`,
            at: judgedAt,
         },
      ];
   }

   if (metric === "detail") {
      return [
         {
            value: RETURN_DETAIL_MIN,
            label: `${viewerCopy.threshold} ≥ ${RETURN_DETAIL_MIN}, ${viewerCopy.judgedAt}`,
            at: judgedAt,
         },
         {
            value: EARLY_DETAIL_MIN,
            label: `${viewerCopy.earlyThreshold} > ${EARLY_DETAIL_MIN} ${viewerCopy.throughFrame} ${frameLabel(EARLY_DETAIL_THROUGH_FRAME)}`,
            through: EARLY_DETAIL_THROUGH_FRAME,
         },
      ];
   }

   if (metric === "bump") {
      return [{ value: BUMP_MIN, label: `${viewerCopy.bumpThreshold} > ${BUMP_MIN}` }];
   }

   return [];
}

export function rangeOf(key: MetricKey | ControlKey): { min: number; max: number } {
   const values = runs.flatMap((run) =>
      run.frames
         .map((row) => readField(row, key))
         .filter((value): value is number => value !== undefined),
   );

   return { min: Math.min(...values), max: Math.max(...values) };
}

export function knobFor(name: string | undefined) {
   return knobs.find((knob) => knob.name === name);
}

export function xTicks() {
   const ticks = [0, PEAK_FRAME, FINAL_FRAME];

   return ticks.map((index) => ({ index, label: `F${frameLabel(index)}` }));
}

export const plotted = plottedMetrics;
