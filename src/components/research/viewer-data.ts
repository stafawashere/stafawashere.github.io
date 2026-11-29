import { getImage } from "astro:assets";
import {
   FINAL_FRAME,
   PEAK_FRAME,
   RETURN_DETAIL_MIN,
   RETURN_RMSE_MAX,
   frameImage,
   frameLabel,
   runs,
   type RunFrame,
} from "@/data/research/runs";
import { knobs } from "@/data/research/study";
import {
   controlLabels,
   metricLabels,
   plottedMetrics,
   readField,
   viewerCopy,
   type ControlKey,
   type MetricKey,
} from "./copy";
import type { PlotThreshold } from "./QuantPlot.astro";

export interface FrameSource {
   src: string;
   srcset: string;
   width: number;
   height: number;
}

export interface ViewerSeed {
   seed: number;
   frames: Omit<RunFrame, "image">[];
   images: FrameSource[];
}

export interface ViewerPayload {
   count: number;
   peak: number;
   final: number;
   seeds: ViewerSeed[];
   metrics: { key: MetricKey; digits: number }[];
   controls: { key: ControlKey; digits: number }[];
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

function withoutImagePath(row: RunFrame): Omit<RunFrame, "image"> {
   const values: Partial<RunFrame> = { ...row };
   delete values.image;

   return values as Omit<RunFrame, "image">;
}

export async function buildViewerPayload(): Promise<ViewerPayload> {
   const seeds = await Promise.all(
      runs.map(async (run) => ({
         seed: run.seed,
         frames: run.frames.map(withoutImagePath),
         images: await Promise.all(run.frames.map((row) => frameSource(run.seed, row.frame))),
      })),
   );

   return {
      count: runs[0]?.frames.length ?? 0,
      peak: PEAK_FRAME,
      final: FINAL_FRAME,
      seeds,
      metrics: metricLabels.map((metric) => ({ key: metric.key, digits: metric.digits })),
      controls: controlLabels.map((control) => ({ key: control.key, digits: control.digits })),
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
      ];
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
