import type { CoverSize } from "@/data/covers";

export interface Frame {
   width: number;
   height: number;
   maxDisplayWidth: number;
}

export interface Box {
   x: number;
   y: number;
   width: number;
   height: number;
}

// The hero frame is wide. Under 640px of container width the hero falls back to the feature
// composition, so the wide frame never has to be legible on a phone.
export const frames: Record<CoverSize, Frame> = {
   hero: { width: 1600, height: 900, maxDisplayWidth: 1320 },
   feature: { width: 1200, height: 900, maxDisplayWidth: 860 },
   compact: { width: 800, height: 800, maxDisplayWidth: 420 },
};

export function percentBox(box: Box, frame: Frame): string {
   const toPercent = (value: number, total: number) => `${((value / total) * 100).toFixed(3)}%`;

   return [
      `left: ${toPercent(box.x, frame.width)}`,
      `top: ${toPercent(box.y, frame.height)}`,
      `width: ${toPercent(box.width, frame.width)}`,
      `height: ${toPercent(box.height, frame.height)}`,
   ].join("; ");
}

export function polylinePoints(points: [number, number][]): string {
   return points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}
