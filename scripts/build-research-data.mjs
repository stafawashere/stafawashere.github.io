#!/usr/bin/env node
// Usage: node scripts/build-research-data.mjs <path to psychedelic-vision-study> [--python <interpreter>]
//
// Converts the archived renders to webp and writes src/data/research/runs.json. Schedule values
// and detail measures come from the study's own Python (scripts/build-research-data.py). Pixel
// RMSE is computed here as well and must agree with the study's arc_closure to the last bit.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";
import sharp from "sharp";

const SEEDS = [0, 1, 2];
const PEAK_FRAME = 13;
const FINAL_FRAME = 39;
const IMAGE_SIZE = 512;
const TARGET_MAX_BYTES = 45 * 1024;
const QUALITY_CEILING = 80;
const QUALITY_FLOOR = 50;
const STORED_DIGITS = 6;

const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const assetRoot = join(siteRoot, "src/assets/research");
const runsPath = join(siteRoot, "src/data/research/runs.json");
const downloadPath = join(siteRoot, "public/research/forest-road-runs.json");

const documented = {
   rmse: [
      { seed: 0, frame: 5, value: 0.0485, digits: 4, source: "experiments/results.md" },
      { seed: 0, frame: 10, value: 0.1462, digits: 4, source: "experiments/results.md" },
      { seed: 0, frame: 13, value: 0.2766, digits: 4, source: "experiments/results.md" },
      { seed: 0, frame: 20, value: 0.1163, digits: 4, source: "experiments/results.md" },
      { seed: 0, frame: 30, value: 0.0248, digits: 4, source: "experiments/results.md" },
      { seed: 0, frame: 39, value: 0.0241, digits: 4, source: "run-record.md" },
      { seed: 1, frame: 13, value: 0.236, digits: 4, source: "paper/manuscript.md Table 1" },
      { seed: 1, frame: 39, value: 0.0329, digits: 4, source: "run-record.md" },
      { seed: 2, frame: 13, value: 0.2986, digits: 4, source: "paper/manuscript.md Table 1" },
      { seed: 2, frame: 39, value: 0.0262, digits: 4, source: "run-record.md" },
   ],
   detail: [
      { seed: 0, frame: 5, value: 0.672, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 6, value: 0.509, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 10, value: 0.066, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 11, value: 0.048, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 13, value: 0.022, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 20, value: 0.251, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 30, value: 0.89, digits: 3, source: "experiments/results.md" },
      { seed: 0, frame: 39, value: 0.852, digits: 3, source: "experiments/results.md" },
      { seed: 1, frame: 39, value: 0.813, digits: 3, source: "experiments/results.md" },
      { seed: 2, frame: 39, value: 0.872, digits: 3, source: "experiments/results.md" },
   ],
   bump: [
      { seed: 0, frame: 0, value: 0.42, digits: 2, source: "paper/manuscript.md" },
      { seed: 0, frame: 13, value: 0.99, digits: 2, source: "paper/manuscript.md Table 1" },
      { seed: 0, frame: 39, value: 0.43, digits: 2, source: "paper/manuscript.md" },
      { seed: 1, frame: 13, value: 2.69, digits: 2, source: "paper/manuscript.md Table 1" },
      { seed: 2, frame: 13, value: 1.71, digits: 2, source: "paper/manuscript.md Table 1" },
   ],
   wavelength: [
      { seed: 0, frame: 13, value: 20.5, digits: 1, source: "paper/manuscript.md Table 1" },
      { seed: 1, frame: 13, value: 46.5, digits: 1, source: "paper/manuscript.md Table 1" },
      { seed: 2, frame: 13, value: 28.4, digits: 1, source: "paper/manuscript.md Table 1" },
   ],
   means: [
      {
         label: "final rmse",
         field: "rmse",
         frame: FINAL_FRAME,
         mean: 0.0277,
         sd: 0.0046,
         digits: 4,
      },
      {
         label: "final detail",
         field: "detail",
         frame: FINAL_FRAME,
         mean: 0.846,
         sd: 0.03,
         digits: 3,
      },
      { label: "peak bump", field: "bump", frame: PEAK_FRAME, mean: 1.8, sd: 0.85, digits: 2 },
      {
         label: "peak mirror",
         field: "mirror",
         frame: PEAK_FRAME,
         mean: 0.101,
         sd: 0.059,
         digits: 3,
      },
      {
         label: "peak rotation",
         field: "rotation60",
         frame: PEAK_FRAME,
         mean: -0.024,
         sd: 0.021,
         digits: 3,
      },
   ],
   lattice: {
      injected: { mirrorMean: 0.12, mirrorSd: 0.231, bumpMean: 1.036, bumpSd: 0.363 },
      matchedSeeds: [3, 4, 5],
      matchedAbsoluteMirror: { injected: 0.018, scrambled: 0.071 },
      rows: [
         { name: "injected_s0", wavelength: 16.0, bump: 1.17, mirror: -0.051, imageStd: 0.1194 },
         { name: "injected_s1", wavelength: 21.3, bump: 0.5, mirror: 0.537, imageStd: 0.0805 },
         { name: "injected_s2", wavelength: 18.3, bump: 1.03, mirror: 0.396, imageStd: 0.0694 },
         { name: "injected_s3", wavelength: 32.0, bump: 0.95, mirror: 0.037, imageStd: 0.0819 },
         { name: "injected_s4", wavelength: 36.6, bump: 1.72, mirror: 0.006, imageStd: 0.0263 },
         { name: "injected_s5", wavelength: 12.2, bump: 0.67, mirror: -0.012, imageStd: 0.0733 },
         { name: "injected_s6", wavelength: 64.0, bump: 1.13, mirror: -0.112, imageStd: 0.0356 },
         { name: "injected_s7", wavelength: 64.0, bump: 1.12, mirror: 0.163, imageStd: 0.0487 },
      ],
   },
};

const latticeDigits = { wavelength: 1, bump: 2, mirror: 3, imageStd: 4 };

const failures = [];

function parseArguments(argv) {
   const positional = argv.filter(
      (argument, index) => !argument.startsWith("--") && argv[index - 1] !== "--python",
   );
   const pythonFlag = argv.indexOf("--python");
   const studyRoot = positional[0] ? resolve(positional[0]) : null;

   if (!studyRoot) {
      throw new Error(
         "usage: node scripts/build-research-data.mjs <study repository> [--python <interpreter>]",
      );
   }

   const python = pythonFlag >= 0 ? argv[pythonFlag + 1] : join(studyRoot, ".venv/bin/python");

   return { studyRoot, python };
}

function round(value, digits = STORED_DIGITS) {
   const factor = 10 ** digits;

   return Math.round(value * factor) / factor;
}

function matchesAtPrecision(value, expected, digits) {
   const halfStep = 0.5 * 10 ** -digits;

   return Math.abs(value - expected) <= halfStep + 1e-12;
}

function sampleStandardDeviation(values) {
   const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
   const squared = values.reduce((sum, value) => sum + (value - mean) ** 2, 0);

   return { mean, sd: Math.sqrt(squared / (values.length - 1)) };
}

function check(label, value, expected, digits) {
   const passed = matchesAtPrecision(value, expected, digits);
   const line = `${passed ? "ok  " : "FAIL"} ${label}: ${value.toFixed(digits + 2)} documented ${expected}`;

   console.log(line);

   if (!passed) {
      failures.push(line);
   }
}

function scoreWithStudy(studyRoot, python) {
   if (!existsSync(python)) {
      throw new Error(
         `no Python interpreter at ${python}; pass --python <interpreter with numpy and Pillow>`,
      );
   }

   const helper = join(siteRoot, "scripts/build-research-data.py");
   const output = execFileSync(python, ["-B", helper, studyRoot], {
      cwd: studyRoot,
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "inherit"],
   });

   return JSON.parse(output.toString("utf8"));
}

function doseAt(minute, dose) {
   const isRising = minute < dose.peak_min;

   if (isRising) {
      return dose.dmax * Math.exp(-(dose.peak_min - minute) / dose.rise);
   }

   const isHolding = minute <= dose.peak_min + dose.hold_min;

   if (isHolding) {
      return dose.dmax;
   }

   return dose.dmax * Math.exp(-(minute - dose.peak_min - dose.hold_min) / dose.fall);
}

function lerp(low, high, amount) {
   return low + (high - low) * amount;
}

function scheduleFromConfig(config) {
   const { dose, knobs } = config;
   const minutesPerFrame = dose.total_min / (dose.n_frames - 1);
   const isMonotonePrior = !(knobs.prior_w_peak > 0 && knobs.d_turn > 0 && knobs.d_turn < 1);

   if (!isMonotonePrior) {
      throw new Error(
         "archived config uses the non-monotone prior; extend scheduleFromConfig first",
      );
   }

   return Array.from({ length: dose.n_frames }, (_, frame) => {
      const minute = frame * minutesPerFrame;
      const intensity = doseAt(minute, dose);

      return {
         frame,
         minute,
         dose: intensity,
         scene: lerp(knobs.scene_max, knobs.scene_min, intensity),
         prior: lerp(knobs.prior_w_base, knobs.prior_w_min, intensity),
         gain: 1 + knobs.gain_slope * intensity,
         recurrence: lerp(knobs.recurrence_min, knobs.recurrence_max, intensity),
         denoise: Math.min(0.92, Math.max(0.05, lerp(knobs.ds_min, knobs.ds_max, intensity))),
      };
   });
}

function verifySchedule(seed, fromStudy, fromFormula) {
   const fields = ["minute", "dose", "scene", "prior", "gain", "recurrence", "denoise"];

   for (const [index, row] of fromStudy.entries()) {
      for (const field of fields) {
         const difference = Math.abs(row[field] - fromFormula[index][field]);

         if (difference > 1e-12) {
            failures.push(
               `seed ${seed} frame ${index} ${field}: study ${row[field]} formula ${fromFormula[index][field]}`,
            );
         }
      }
   }
}

async function readRgb(path) {
   const { data, info } = await sharp(path)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
   const hasExpectedShape =
      info.width === IMAGE_SIZE && info.height === IMAGE_SIZE && info.channels === 3;

   if (!hasExpectedShape) {
      throw new Error(
         `${path} is ${info.width}x${info.height}x${info.channels}, expected ${IMAGE_SIZE}x${IMAGE_SIZE}x3`,
      );
   }

   return data;
}

function pixelRmse(frame, reference) {
   let squaredSum = 0;

   for (let index = 0; index < frame.length; index += 1) {
      const difference = frame[index] / 255 - reference[index] / 255;
      squaredSum += difference * difference;
   }

   return Math.sqrt(squaredSum / frame.length);
}

function encodeWebp(sourcePath, quality) {
   return sharp(sourcePath).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
}

async function writeWebp(sourcePath, targetPath) {
   let low = QUALITY_FLOOR;
   let high = QUALITY_CEILING;
   let best = { quality: QUALITY_FLOOR, encoded: await encodeWebp(sourcePath, QUALITY_FLOOR) };

   while (low <= high) {
      const quality = Math.floor((low + high) / 2);
      const encoded = await encodeWebp(sourcePath, quality);

      if (encoded.length <= TARGET_MAX_BYTES) {
         best = { quality, encoded };
         low = quality + 1;
      } else {
         high = quality - 1;
      }
   }

   mkdirSync(dirname(targetPath), { recursive: true });
   writeFileSync(targetPath, best.encoded);

   return { quality: best.quality, bytes: best.encoded.length };
}

function studyCommit(studyRoot) {
   return execFileSync("git", ["-C", studyRoot, "rev-parse", "HEAD"]).toString("utf8").trim();
}

function verifyDocumented(seeds) {
   for (const field of ["rmse", "detail", "bump", "wavelength"]) {
      for (const anchor of documented[field]) {
         const row = seeds[anchor.seed].frames[anchor.frame];
         check(
            `seed ${anchor.seed} frame ${anchor.frame} ${field} (${anchor.source})`,
            row[field],
            anchor.value,
            anchor.digits,
         );
      }
   }

   for (const summary of documented.means) {
      const values = seeds.map((run) => run.frames[summary.frame][summary.field]);
      const { mean, sd } = sampleStandardDeviation(values);

      check(`mean ${summary.label}`, mean, summary.mean, summary.digits);
      check(`sample sd ${summary.label}`, sd, summary.sd, summary.digits);
   }
}

function verifyLattice(rows) {
   const injected = rows.filter((row) => row.name.startsWith("injected_"));
   const mirror = sampleStandardDeviation(injected.map((row) => row.mirror));
   const bump = sampleStandardDeviation(injected.map((row) => row.bump));
   const matchedNames = documented.lattice.matchedSeeds.map((seed) => `_s${seed}`);
   const isMatched = (row) => matchedNames.some((suffix) => row.name.endsWith(suffix));
   const meanAbsoluteMirror = (list) =>
      list.reduce((sum, row) => sum + Math.abs(row.mirror), 0) / list.length;
   const matchedInjected = injected.filter(isMatched);
   const scrambled = rows.filter((row) => row.name.startsWith("asym_"));

   for (const expected of documented.lattice.rows) {
      const row = rows.find((candidate) => candidate.name === expected.name);

      if (!row) {
         failures.push(`lattice row ${expected.name} missing`);
         continue;
      }

      for (const [field, digits] of Object.entries(latticeDigits)) {
         check(
            `lattice ${expected.name} ${field} (experiments/lattice-probe.md)`,
            row[field],
            expected[field],
            digits,
         );
      }
   }

   check("lattice injected mean mirror", mirror.mean, documented.lattice.injected.mirrorMean, 3);
   check("lattice injected sample sd mirror", mirror.sd, documented.lattice.injected.mirrorSd, 3);
   check("lattice injected mean bump", bump.mean, documented.lattice.injected.bumpMean, 3);
   check("lattice injected sample sd bump", bump.sd, documented.lattice.injected.bumpSd, 3);
   check(
      "lattice matched seeds abs mirror, injected",
      meanAbsoluteMirror(matchedInjected),
      documented.lattice.matchedAbsoluteMirror.injected,
      3,
   );
   check(
      "lattice matched seeds abs mirror, scrambled",
      meanAbsoluteMirror(scrambled),
      documented.lattice.matchedAbsoluteMirror.scrambled,
      3,
   );

   return { mirror, bump };
}

const fieldNotes = {
   frame: { derived: false, note: "Index of the archived PNG, results/seed-N/frames/NN.png." },
   minute: {
      derived: true,
      formula: "frame * total_min / (n_frames - 1)",
      source: "src/core/dose.py map_dose, values from results/seed-N/config.yaml",
   },
   dose: {
      derived: true,
      formula:
         "dmax * exp(-(peak_min - t) / rise) before the peak, dmax * exp(-(t - peak_min - hold_min) / fall) after it",
      source: "src/core/dose.py dose",
   },
   scene: {
      derived: true,
      formula: "lerp(scene_max, scene_min, dose)",
      source:
         "src/core/knobs.py knobs_from_dose, scene_precision (photo weight in the latent blend)",
   },
   prior: {
      derived: true,
      formula: "lerp(prior_w_base, prior_w_min, dose)",
      source:
         "src/core/knobs.py prior_precision_from_dose (caption guidance scale; prior_w_peak is 0, so monotone)",
   },
   gain: {
      derived: true,
      formula: "1 + gain_slope * dose",
      source: "src/core/knobs.py knobs_from_dose, applied with soft clipping to U-Net down block 0",
   },
   depth: {
      derived: true,
      formula: "round(lerp(depth_shallow, depth_deep, dose)); both are 0, so always block 0",
      source: "src/core/knobs.py knobs_from_dose",
   },
   recurrence: {
      derived: true,
      formula: "lerp(recurrence_min, recurrence_max, dose)",
      source: "src/core/knobs.py knobs_from_dose (previous-frame weight in the latent blend)",
   },
   denoise: {
      derived: true,
      formula: "clamp(lerp(ds_min, ds_max, dose), 0.05, 0.92)",
      source: "run.py main and src/render/engine.py render_frame",
   },
   steps: {
      derived: true,
      formula: "min(round(denoise_steps * denoise), denoise_steps)",
      source: "src/render/engine.py render_frame (DDIM steps actually run for the frame)",
   },
   rmse: {
      derived: true,
      formula: "sqrt(mean over pixels and RGB channels of (frame/255 - frame00/255)^2)",
      source:
         "docs/project-study/run-record.md step 3; recomputed here and equal to src/measure/metrics.py arc_closure",
   },
   detail: {
      derived: true,
      formula:
         "M-2 detail_preservation(frame, frame00): whitened fine-band gradient orientation correlation",
      source: "src/measure/metrics.py detail_preservation, run from the study repository",
   },
   bump: {
      derived: true,
      formula:
         "M-1 spectral bump: largest residual above the fitted log-log power trend, k 8 to 140",
      source: "src/measure/metrics.py form_constant_score",
   },
   wavelength: {
      derived: true,
      formula: "M-1 spacing in pixels at the bump; instrument range 3.7 to 64.0 px",
      source: "src/measure/metrics.py form_constant_score",
   },
   mirror: {
      derived: true,
      formula: "M-1 mirror_lr: correlation of the grayscale frame with its left-right flip",
      source: "src/measure/metrics.py form_constant_score",
   },
   rotation60: {
      derived: true,
      formula: "M-1 rot60: correlation with a 60 degree rotation, 96 px margin cropped",
      source: "src/measure/metrics.py form_constant_score",
   },
   image: {
      derived: true,
      note: "Webp re-encode of the archived PNG at 512 px, path relative to src/assets/research.",
   },
};

const latticeMeaning = {
   injected:
      "Flat gray input, empty caption. A hexagonal lattice replaced the forward output of U-Net down block 0 at every denoising step. Mirror score 1.000 and bump 10.10 measured on the field going in.",
   asym: "Phase-scrambled control: the same frequency content as the lattice with its mirror alignment broken.",
};

async function main() {
   const { studyRoot, python } = parseArguments(process.argv.slice(2));
   const study = scoreWithStudy(studyRoot, python);
   const seeds = [];
   const imageReport = [];

   for (const seed of SEEDS) {
      const scored = study.seeds[String(seed)];
      const frameDir = join(studyRoot, "results", `seed-${seed}`, "frames");
      const reference = await readRgb(join(frameDir, "00.png"));
      const formulaSchedule = scheduleFromConfig(scored.config);

      verifySchedule(seed, scored.schedule, formulaSchedule);

      const frames = [];

      for (const scheduled of scored.schedule) {
         const name = String(scheduled.frame).padStart(2, "0");
         const sourcePath = join(frameDir, `${name}.png`);
         const measures = scored.measures[scheduled.frame];
         const rmse = pixelRmse(await readRgb(sourcePath), reference);
         const rmseDisagrees = Math.abs(rmse - measures.rmse) > 1e-12;

         if (rmseDisagrees) {
            failures.push(
               `seed ${seed} frame ${name}: rmse here ${rmse}, study arc_closure ${measures.rmse}`,
            );
         }

         const encoded = await writeWebp(
            sourcePath,
            join(assetRoot, `seed-${seed}`, `${name}.webp`),
         );
         imageReport.push(encoded);

         frames.push({
            frame: scheduled.frame,
            minute: round(scheduled.minute),
            dose: round(scheduled.dose),
            scene: round(scheduled.scene),
            prior: round(scheduled.prior),
            gain: round(scheduled.gain),
            depth: scheduled.depth,
            recurrence: round(scheduled.recurrence),
            denoise: round(scheduled.denoise),
            steps: scheduled.steps,
            rmse: round(rmse),
            detail: round(measures.detail),
            bump: round(measures.bump),
            wavelength: round(measures.wavelength),
            mirror: round(measures.mirror),
            rotation60: round(measures.rotation60),
            image: `seed-${seed}/${name}.webp`,
            unrounded: {
               rmse,
               detail: measures.detail,
               bump: measures.bump,
               wavelength: measures.wavelength,
               mirror: measures.mirror,
               rotation60: measures.rotation60,
            },
         });
      }

      seeds.push({
         seed,
         caption: scored.config.caption,
         scenePath: scored.config.scenePath,
         geometryArm: scored.config.geometryArm,
         scheduler: scored.config.scheduler,
         denoiseSteps: scored.config.denoiseSteps,
         config: { dose: scored.config.dose, knobs: scored.config.knobs },
         configPath: `results/seed-${seed}/config.yaml`,
         frames,
      });
   }

   const unroundedSeeds = seeds.map((run) => ({
      frames: run.frames.map((row) => ({ ...row, ...row.unrounded })),
   }));
   verifyDocumented(unroundedSeeds);
   const latticeSummary = verifyLattice(study.latticeProbe);

   const latticeProbe = [];

   for (const row of study.latticeProbe) {
      const kind = row.name.startsWith("injected_") ? "injected" : "asym";
      const seedNumber = Number(row.name.split("_s")[1]);
      const encoded = await writeWebp(
         join(studyRoot, "results", "lattice-probe", `${row.name}.png`),
         join(assetRoot, "lattice-probe", `${row.name}.webp`),
      );
      imageReport.push(encoded);

      latticeProbe.push({
         name: row.name,
         kind: kind === "injected" ? "injected" : "phase-scrambled",
         seed: seedNumber,
         wavelength: round(row.wavelength),
         bump: round(row.bump),
         mirror: round(row.mirror),
         imageStd: round(row.imageStd),
         image: `lattice-probe/${row.name}.webp`,
         meaning: latticeMeaning[kind],
      });
   }

   if (failures.length > 0) {
      console.error(`\n${failures.length} check(s) failed:`);

      for (const failure of failures) {
         console.error(`  ${failure}`);
      }

      process.exit(1);
   }

   for (const run of seeds) {
      for (const row of run.frames) {
         delete row.unrounded;
      }
   }

   const output = {
      source: {
         repository: "https://github.com/stafawashere/psychedelic-vision-study",
         commit: studyCommit(studyRoot),
         generatedBy: "scripts/build-research-data.mjs",
         note: "Recorded playback. Frames are the archived renders; every other number is derived from them or from the archived configs with the study's own code.",
      },
      peakFrame: PEAK_FRAME,
      finalFrame: FINAL_FRAME,
      fields: fieldNotes,
      seeds,
      latticeProbe: {
         injectedField: {
            mirror: 1.0,
            bump: 10.1,
            source: "docs/project-study/experiments/lattice-probe.md",
         },
         rendered: {
            mirrorMean: round(latticeSummary.mirror.mean),
            mirrorSampleSd: round(latticeSummary.mirror.sd),
            bumpMean: round(latticeSummary.bump.mean),
            bumpSampleSd: round(latticeSummary.bump.sd),
            seeds: 8,
         },
         images: latticeProbe,
      },
   };

   const prettierConfig = (await prettier.resolveConfig(runsPath)) ?? {};
   const formatted = await prettier.format(JSON.stringify(output), {
      ...prettierConfig,
      parser: "json",
   });

   for (const path of [runsPath, downloadPath]) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, formatted);
   }

   const sizes = imageReport.map((entry) => entry.bytes / 1024);
   const qualities = imageReport.map((entry) => entry.quality);

   console.log(
      `\nwrote ${imageReport.length} webp files, ${Math.min(...sizes).toFixed(1)} to ${Math.max(...sizes).toFixed(1)} KB, quality ${Math.min(...qualities)} to ${Math.max(...qualities)}`,
   );
   console.log(`wrote ${runsPath}`);
}

main().catch((error) => {
   console.error(error.message);
   process.exit(1);
});
