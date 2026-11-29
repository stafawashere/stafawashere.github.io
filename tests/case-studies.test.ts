import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { apiExample, diskyCaseStudy, lifecycle } from "@/data/caseStudies/disky";
import {
   inventoryTransaction,
   saleTransactions,
   screenshotAnnotations,
} from "@/data/caseStudies/distribution";
import { caseStudy } from "@/data/security";

const projectImage = (name: string) =>
   fileURLToPath(new URL(`../src/assets/images/projects/${name}`, import.meta.url));

describe("Distribution Network disclosure", () => {
   it("names the stock-check race and the change that would close it", () => {
      const { text } = inventoryTransaction.knownLimit;

      expect(text).toMatch(/before the transaction opens/);
      expect(text).toMatch(/inside the transaction/);
      expect(text).toMatch(/conditional/);
   });

   it("keeps the stock check outside the transaction, as the code does", () => {
      const stockCheck = inventoryTransaction.steps.find((step) => step.index === "02");

      expect(stockCheck?.insideTransaction).toBe(false);
   });

   it("says the sale path shares the same gap", () => {
      const logSale = saleTransactions.find((sale) => sale.action === "Log a sale");

      expect(logSale?.note).toMatch(/known limit/);
   });

   it("keeps every screenshot region inside the image", () => {
      for (const annotation of screenshotAnnotations) {
         const regions = [annotation.region, annotation.phoneRegion].filter(
            (region) => region !== undefined,
         );

         for (const region of regions) {
            const fitsHorizontally = region.x >= 0 && region.x + region.width <= 1;
            const fitsVertically = region.y >= 0 && region.y + region.height <= 1;

            expect(fitsHorizontally && fitsVertically, annotation.id).toBe(true);
         }
      }
   });
});

describe("case study wording decisions", () => {
   it("describes Disky as a small client written to study the protocol, not a library", () => {
      const diskyCopy = [diskyCaseStudy.lede, diskyCaseStudy.title, apiExample.caption];

      expect(diskyCaseStudy.lede).toMatch(/small Python client I wrote to study the protocol/);

      for (const line of diskyCopy) {
         expect(line).not.toMatch(/client library/i);
      }
   });

   it("titles the header step by what it sends", () => {
      const names = lifecycle.map((step) => step.name);

      expect(names).not.toContain("Look like the official client");
   });

   it("leaves the Allusion research build and its settings menu off the page", () => {
      const closing = [...caseStudy.closing.lessons, ...caseStudy.closing.limitations].join(" ");

      expect(closing).not.toMatch(/research build/i);
      expect(closing).not.toMatch(/settings menu|LinoriaLib/);
   });
});

describe("Inspect Workflow screenshots", () => {
   it("ships only the cropped regions, never the full 1600 by 1000 frame", async () => {
      const shipped = ["inspect-workflow.webp", "inspect-workflow-session.webp"];

      for (const name of shipped) {
         const { width = 0, height = 0 } = await sharp(projectImage(name)).metadata();
         const isFullFrame = width >= 1600 || height >= 1000;

         expect(isFullFrame, name).toBe(false);
         expect(width, name).toBeLessThanOrEqual(482);
         expect(height, name).toBeLessThanOrEqual(444);
      }
   });
});
