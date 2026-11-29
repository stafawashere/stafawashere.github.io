export const VIEW_WIDTH = 1000;
export const VIEW_HEIGHT = 1000;

export interface Domain {
   min: number;
   max: number;
}

export function domainOf(values: number[], extra: number[] = []): Domain {
   const all = [...values, ...extra].filter((value) => Number.isFinite(value));
   const low = Math.min(...all);
   const high = Math.max(...all);
   const span = high - low || Math.abs(high) || 1;
   const step = niceStep(span / 4);
   const min = Math.floor(low / step) * step;
   const max = Math.ceil(high / step) * step;

   return { min: tidy(min), max: tidy(max) };
}

export function ticksOf(domain: Domain, count = 4): number[] {
   const step = niceStep((domain.max - domain.min) / count);
   const first = Math.ceil(domain.min / step) * step;
   const ticks: number[] = [];

   for (let value = first; value <= domain.max + step / 1000; value += step) {
      ticks.push(tidy(value));
   }

   return ticks;
}

export function decimalsFor(ticks: number[]): number {
   const decimals = ticks.map((tick) => {
      const text = String(tick);
      const point = text.indexOf(".");

      return point === -1 ? 0 : text.length - point - 1;
   });

   return Math.max(0, ...decimals);
}

export function xFor(index: number, count: number): number {
   const lastIndex = Math.max(count - 1, 1);

   return (index / lastIndex) * VIEW_WIDTH;
}

export function yFor(value: number, domain: Domain): number {
   const span = domain.max - domain.min || 1;

   return VIEW_HEIGHT - ((value - domain.min) / span) * VIEW_HEIGHT;
}

export function fraction(value: number, domain: Domain): number {
   const span = domain.max - domain.min || 1;

   return (value - domain.min) / span;
}

export function linePath(values: (number | null)[], domain: Domain): string {
   let path = "";
   let isDrawing = false;

   values.forEach((value, index) => {
      const isMissing = value === null || !Number.isFinite(value);

      if (isMissing) {
         isDrawing = false;
         return;
      }

      const x = xFor(index, values.length).toFixed(1);
      const y = yFor(value, domain).toFixed(1);
      path += `${isDrawing ? "L" : "M"}${x} ${y} `;
      isDrawing = true;
   });

   return path.trim();
}

export function areaPath(values: number[], domain: Domain): string {
   const line = linePath(values, domain);
   const lastX = xFor(values.length - 1, values.length).toFixed(1);

   return `${line} L${lastX} ${VIEW_HEIGHT} L0 ${VIEW_HEIGHT} Z`;
}

function niceStep(rough: number): number {
   const magnitude = 10 ** Math.floor(Math.log10(rough));
   const normalised = rough / magnitude;
   const niceSteps = [1, 2, 2.5, 5, 10];
   const nice = niceSteps.find((candidate) => normalised <= candidate) ?? 10;

   return nice * magnitude;
}

function tidy(value: number): number {
   return Math.round(value * 1e6) / 1e6;
}
