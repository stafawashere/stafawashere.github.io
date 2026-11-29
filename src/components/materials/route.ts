export type Point = [number, number];

export function routeAt45(from: Point, to: Point, bend = 0.5): Point[] {
   const [x1, y1] = from;
   const [x2, y2] = to;
   const run = Math.abs(x2 - x1);
   const rise = Math.abs(y2 - y1);
   const stepX = Math.sign(x2 - x1) || 1;
   const stepY = Math.sign(y2 - y1) || 1;
   const isStraight = run === 0 || rise === 0;

   if (isStraight) {
      return [from, to];
   }

   if (run >= rise) {
      const lead = (run - rise) * bend;

      return [from, [x1 + stepX * lead, y1], [x1 + stepX * (lead + rise), y2], to];
   }

   const lead = (rise - run) * bend;

   return [from, [x1, y1 + stepY * lead], [x2, y1 + stepY * (lead + run)], to];
}

function normalOf(start: Point, end: Point): Point {
   const dx = end[0] - start[0];
   const dy = end[1] - start[1];
   const length = Math.hypot(dx, dy) || 1;

   return [-dy / length, dx / length];
}

export function offsetPolyline(points: Point[], distance: number): Point[] {
   if (distance === 0) {
      return points;
   }

   return points.map((point, index) => {
      const previous = points[index - 1];
      const next = points[index + 1];
      const before = previous ? normalOf(previous, point) : null;
      const after = next ? normalOf(point, next) : null;
      const first = before ?? after ?? [0, 0];
      const second = after ?? before ?? [0, 0];
      const sum: Point = [first[0] + second[0], first[1] + second[1]];
      const dot = first[0] * second[0] + first[1] * second[1];
      const scale = distance / (1 + dot);

      return [point[0] + sum[0] * scale, point[1] + sum[1] * scale];
   });
}

export function toPath(points: Point[]) {
   return points
      .map(([x, y], index) => `${index === 0 ? "M" : "L"}${round(x)} ${round(y)}`)
      .join(" ");
}

function round(value: number) {
   return Math.round(value * 100) / 100;
}
