// Vector construction of the glass M mark. Coordinates are measured from src/assets/brand/mark.png
// (1104 x 733): two ring vias, a trace that climbs into a hairpin and folds back into a cut spike,
// and a branch that rises into the second hairpin and drops into the right via.

export type MarkCut = "micro" | "standard";

interface Point {
   x: number;
   y: number;
}

interface MarkSpec {
   stroke: number;
   radius: number;
   spikeGap: number;
   ringOuter: number;
   ringHole: number;
}

export interface MarkDrawing {
   viewBox: string;
   width: number;
   height: number;
   stroke: number;
   traces: string[];
   spike: string;
   rings: { cx: number; cy: number; r: number; width: number }[];
}

const leftVia: Point = { x: 131, y: 521 };
const rightVia: Point = { x: 975, y: 589 };
const firstBend: Point = { x: 539, y: 152 };
const fold: Point = { x: 539, y: 497 };
const secondBendHeight = 272;

const specs: Record<MarkCut, MarkSpec> = {
   standard: { stroke: 100, radius: 73, spikeGap: 46, ringOuter: 110, ringHole: 45 },
   micro: { stroke: 116, radius: 80, spikeGap: 52, ringOuter: 128, ringHole: 56 },
};

const round = (value: number) => Math.round(value * 10) / 10;
const point = (value: Point) => `${round(value.x)} ${round(value.y)}`;
const add = (a: Point, b: Point, scale = 1): Point => ({
   x: a.x + b.x * scale,
   y: a.y + b.y * scale,
});

function unit(from: Point, to: Point): Point {
   const length = Math.hypot(to.x - from.x, to.y - from.y);

   return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

function tangentFromPoint(outside: Point, center: Point, radius: number): Point {
   const distance = Math.hypot(outside.x - center.x, outside.y - center.y);
   const towardOutside = Math.atan2(outside.y - center.y, outside.x - center.x);
   const angle = towardOutside + Math.acos(radius / distance);

   return { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
}

function crossingTangent(first: Point, second: Point, radius: number) {
   const between = unit(first, second);
   const distance = Math.hypot(second.x - first.x, second.y - first.y);
   const lean = Math.asin((2 * radius) / distance);
   const baseAngle = Math.atan2(between.y, between.x);
   const lineAngle = baseAngle - lean;
   const normal: Point = { x: -Math.sin(lineAngle), y: Math.cos(lineAngle) };

   return { start: add(first, normal, radius), end: add(second, normal, -radius) };
}

export function markDrawing(cut: MarkCut = "standard"): MarkDrawing {
   const spec = specs[cut];
   const half = spec.stroke / 2;
   const r = spec.radius;
   const viaReach = (spec.ringOuter + spec.ringHole) / 2 + 2;

   const climbTop = tangentFromPoint(leftVia, firstBend, r);
   const climb = unit(leftVia, climbTop);
   const climbStart = add(leftVia, climb, viaReach);
   const firstLegX = firstBend.x + r;
   const spikeX = firstBend.x - r;

   const traceOne = [
      `M${point(climbStart)}`,
      `L${point(climbTop)}`,
      `A${r} ${r} 0 0 1 ${point({ x: firstLegX, y: firstBend.y })}`,
      `L${point({ x: firstLegX, y: fold.y })}`,
      `A${r} ${r} 0 0 1 ${point({ x: fold.x, y: fold.y + r })}`,
      `A${r} ${r} 0 0 1 ${point({ x: spikeX, y: fold.y })}`,
   ].join("");

   const secondBend: Point = { x: rightVia.x - r, y: secondBendHeight };
   const branch = crossingTangent(fold, secondBend, r);
   const secondLegX = secondBend.x + r;
   const traceTwo = [
      `M${point(branch.start)}`,
      `L${point(branch.end)}`,
      `A${r} ${r} 0 0 1 ${point({ x: secondLegX, y: secondBend.y })}`,
      `L${point({ x: secondLegX, y: rightVia.y - viaReach })}`,
   ].join("");

   const cutNormal: Point = { x: -climb.y, y: climb.x };
   const cutOffset = half + spec.spikeGap;
   const cutHeightAt = (x: number) =>
      leftVia.y + (cutOffset - (x - leftVia.x) * cutNormal.x) / cutNormal.y;
   const spikeLeft = spikeX - half;
   const spikeRight = spikeX + half;
   const spike = [
      `M${point({ x: spikeLeft, y: fold.y + 1 })}`,
      `L${point({ x: spikeLeft, y: cutHeightAt(spikeLeft) })}`,
      `L${point({ x: spikeRight, y: cutHeightAt(spikeRight) })}`,
      `L${point({ x: spikeRight, y: fold.y + 1 })}`,
      "Z",
   ].join("");

   const ringRadius = (spec.ringOuter + spec.ringHole) / 2;
   const ringWidth = spec.ringOuter - spec.ringHole;
   const rings = [leftVia, rightVia].map((via) => ({
      cx: via.x,
      cy: via.y,
      r: ringRadius,
      width: ringWidth,
   }));

   const left = leftVia.x - spec.ringOuter;
   const right = rightVia.x + spec.ringOuter;
   const top = firstBend.y - r - half;
   const bottom = rightVia.y + spec.ringOuter;
   const width = right - left;
   const height = bottom - top;

   return {
      viewBox: `${round(left)} ${round(top)} ${round(width)} ${round(height)}`,
      width,
      height,
      stroke: spec.stroke,
      traces: [traceOne, traceTwo],
      spike,
      rings,
   };
}

export function markSvg(cut: MarkCut, color = "currentColor", background?: string) {
   const drawing = markDrawing(cut);
   const traces = drawing.traces
      .map(
         (trace) =>
            `<path d="${trace}" fill="none" stroke="${color}" stroke-width="${drawing.stroke}"/>`,
      )
      .join("");
   const rings = drawing.rings
      .map(
         (ring) =>
            `<circle cx="${ring.cx}" cy="${ring.cy}" r="${ring.r}" fill="none" stroke="${color}" stroke-width="${ring.width}"/>`,
      )
      .join("");
   const backdrop = background
      ? `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${background}"/>`
      : "";

   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${drawing.viewBox}">${backdrop}${traces}<path d="${drawing.spike}" fill="${color}"/>${rings}</svg>`;
}
