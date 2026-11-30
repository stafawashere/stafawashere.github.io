import type { ArtSize } from "@/data/covers";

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

// Each size is drawn as up to three compositions and ProjectCover shows the one that fits the
// container: the wide hero frame from heroFrom up, the 4:3 feature frame from narrowBelow up,
// and under that the narrow composition, which shares the 4:3 frame but sets far less, far
// larger text.
export const frames: Record<ArtSize, Frame> = {
   hero: { width: 1600, height: 900, maxDisplayWidth: 1320 },
   feature: { width: 1200, height: 900, maxDisplayWidth: 860 },
   narrow: { width: 1200, height: 900, maxDisplayWidth: 560 },
   compact: { width: 800, height: 800, maxDisplayWidth: 420 },
};

export const narrowBelow = 560;
export const heroFromOptions = [640, 860] as const;
export type HeroFrom = (typeof heroFromOptions)[number];

export const minimumTextPx = 11;

// Container widths, in CSS px, from which a piece of cover text may show. ProjectCover hides
// anything tagged with a tier while the cover is narrower than it.
export const legibilityTiers = [
   120, 160, 200, 240, 280, 320, 360, 400, 480, 560, 640, 720, 800, 880, 960, 1040, 1120, 1200,
   1320,
] as const;

export function legibleFrom(fontSize: number, frame: Frame): number {
   const neededWidth = (minimumTextPx * frame.width) / fontSize;
   const tier = legibilityTiers.find((candidate) => candidate >= neededWidth);

   if (tier === undefined) {
      throw new Error(`Cover text at ${fontSize} units never reaches ${minimumTextPx}px`);
   }

   return tier;
}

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

// A horizontal band [start, end) of a source image, placed at x, y and drawn at scale units per
// source pixel. The image keeps its full height, so object-position picks the band.
export function bandBox(
   image: { width: number; height: number },
   [start, end]: [number, number],
   x: number,
   y: number,
   scale: number,
): { box: Box; position: string } {
   const bandWidth = end - start;
   const travel = image.width - bandWidth;
   const position = travel > 0 ? (start / travel) * 100 : 0;

   return {
      box: { x, y, width: bandWidth * scale, height: image.height * scale },
      position: `${position.toFixed(3)}% 50%`,
   };
}
