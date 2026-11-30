import type { RunFrame } from "@/data/research/runs";

export type MetricKey = "rmse" | "detail" | "bump" | "mirror" | "rotation60" | "wavelength";
export type ControlKey =
   "dose" | "scene" | "prior" | "gain" | "depth" | "recurrence" | "denoise" | "steps";

export interface MetricLabel {
   key: MetricKey;
   label: string;
   short: string;
   toggle: string;
   measures: string;
   digits: number;
}

export interface ControlLabel {
   key: ControlKey;
   label: string;
   knob?: string;
   digits: number;
}

export const metricLabels: MetricLabel[] = [
   {
      key: "rmse",
      label: "Pixel error",
      short: "RMSE",
      toggle: "Pixel error",
      measures: "Distance from the same seed's frame 00",
      digits: 4,
   },
   {
      key: "detail",
      label: "Fine-detail match",
      short: "M-2",
      toggle: "Detail",
      measures: "Whether fine edges still line up with frame 00",
      digits: 3,
   },
   {
      key: "bump",
      label: "Spectral bump",
      short: "M-1",
      toggle: "Bump",
      measures: "Repetition: residual above the image's power trend",
      digits: 2,
   },
   {
      key: "mirror",
      label: "Mirror score",
      short: "M-1",
      toggle: "Mirror",
      measures: "Correlation with its own left-right flip",
      digits: 3,
   },
   {
      key: "rotation60",
      label: "60° rotation score",
      short: "M-1",
      toggle: "Rotation",
      measures: "Correlation with itself turned 60 degrees",
      digits: 3,
   },
   {
      key: "wavelength",
      label: "Pattern spacing",
      short: "px",
      toggle: "Spacing",
      measures: "Spacing at the spectral bump, in pixels",
      digits: 1,
   },
];

export const plottedMetrics: MetricKey[] = ["rmse", "detail", "bump", "mirror", "rotation60"];

export const controlLabels: ControlLabel[] = [
   { key: "dose", label: "Dose", digits: 3 },
   { key: "scene", label: "Photo weight", knob: "scene_precision", digits: 2 },
   { key: "prior", label: "Caption guidance", knob: "prior_precision", digits: 2 },
   { key: "gain", label: "Gain", knob: "gain", digits: 2 },
   { key: "recurrence", label: "Feedback", knob: "recurrence", digits: 3 },
   { key: "denoise", label: "Denoise strength", digits: 2 },
   { key: "steps", label: "DDIM steps run", digits: 0 },
   { key: "depth", label: "Gain block", knob: "depth", digits: 0 },
];

export function metricLabel(key: MetricKey): MetricLabel {
   const match = metricLabels.find((entry) => entry.key === key);

   if (!match) {
      throw new Error(`No label for metric ${key}`);
   }

   return match;
}

export function formatValue(value: number | undefined, digits: number): string {
   const isRecorded = typeof value === "number" && Number.isFinite(value);

   if (!isRecorded) {
      return viewerCopy.notRecorded;
   }

   return value.toFixed(digits).replace("-", "−");
}

export function readField(row: RunFrame, key: MetricKey | ControlKey): number | undefined {
   const value = row[key];

   return typeof value === "number" ? value : undefined;
}

export const viewerCopy = {
   kicker: "Instrument",
   title: "Scrub the recorded run",
   playback: "Recorded playback of the archived runs. Nothing here runs a model.",
   seed: "Seed",
   frame: "Frame",
   minute: "Simulated minute",
   minuteUnit: "min",
   of: "of",
   jumpGroup: "Jump to frame",
   reference: "Reference",
   wipeShown: "of the width shows frame 00",
   wipePresets: [
      { value: 100, label: "Frame 00" },
      { value: 50, label: "Half and half" },
      { value: 0, label: "Current frame" },
   ],
   wipePresetGroup: "Wipe position",
   metric: "Plotted measure",
   compare: "Compare",
   compareSingle: "Frame",
   compareBaseline: "Against frame 00",
   compareSeeds: "Across seeds",
   wipe: "Wipe between frame 00 and the current frame",
   jumpBaseline: "Baseline",
   jumpPeak: "Peak",
   jumpReturn: "Return",
   play: "Play",
   pause: "Pause",
   scrubber: "Frame",
   controls: "Scheduled controls",
   measures: "Measured on this frame",
   plotShow: "Plot each measure across the run",
   controlsShow: "Scheduled controls on this frame",
   measuresShow: "Every measurement on this frame",
   derived: "Derived",
   derivedNote: "Derived from the archived configs and frames with the study's own code",
   threshold: "Return threshold",
   judgedAt: "judged at the final frame",
   earlyThreshold: "Early detail threshold",
   bumpThreshold: "Repetition threshold",
   throughFrame: "through frame",
   notRecorded: "not recorded",
   noScript:
      "The instrument needs JavaScript to change seed and frame. The baseline, peak and return frames, the plotted curves and every value are on this page without it.",
   otherSeeds: "Other seeds",
   returnPass: "Return check passed for this seed",
   returnMiss: "Return check missed for this seed",
   peakMarker: "Peak dose",
   finalMarker: "Final frame",
   positionTitle: "Recorded position",
   archivedTag: "Archived render",
   scheduledTag: "Computed from the run config",
   measuredTag: "Computed from the frame",
   keyMeasures: "Key measures",
   parametersTitle: "Model parameters on this frame",
   parametersAll: "Every scheduled value on this frame",
   previous: "Previous frame",
   next: "Next frame",
   expand: "Expand",
   expandLabel: "Inspect this frame at full size",
   close: "Close",
   loading: "Loading frame",
   failed: "Frame did not load,",
   showing: "showing frame",
   retry: "Try again",
   permalink: "Copy link to this frame",
   permalinkDone: "Link copied",
   nativeSize: "Archived render, 512 by 512 pixels",
};

export const studyCopy = {
   kicker: "Preprint, not peer reviewed · independent student research",
   readPaper: "Read the preprint",
   source: "Source code",
   published: "Published",
   authors: "Author",
   figureWord: "Fig.",
   scheduleHeaders: {
      name: "Control",
      inModel: "In the model",
      role: "What it stands for",
      schedule: "Across the run",
      atPeak: "At the peak",
   },
   checkLabel: "Check",
   verdictLabel: "Verdict",
   resultLabel: "Result",
   criterionLabel: "Criterion, set in advance",
   passLabel: "Pass",
   missLabel: "Miss",
   tallyLabel: "checks passed",
   scoringTitle: "Method",
   license: "License",
   latticeInjected: "Injected lattice",
   tocQuestions: "Open questions",
   tocData: "Data",
   tocCite: "Cite",
   tocReferences: "References",
   derivedMark: "Derived from the archived frames or configs with the study's own code",
   sourceRepository: "Repository",
   modeLabel: "Reading mode",
   modeExplore: "Explore",
   modeRead: "Read",
   verdictLead: "checks passed",
   verdictLink: "See every check",
   tocLabel: "Contents",
   figureTriptych:
      "The same seed at baseline, at peak dose and at the final frame. Each value is measured against that seed's own frame 00, which is already one pass through the model.",
   figurePlotInInstrument:
      "plots pixel error for every seed with the return threshold set in advance. In this view it is the first chart in the instrument above.",
   figurePlot:
      "Pixel error against each seed's frame 00 at every recorded frame, with the return threshold the study fixed in advance.",
   figurePlotLink: "Open in the instrument",
   figureLattice:
      "A hexagonal lattice injected into the first U-Net block, then rendered. Each tile shows the mirror score measured on the rendered image.",
   figureControls:
      "The scheduled controls at every frame of seed 0. Every seed ran the same schedule.",
   latticeAxis: "Mirror score of the rendered image",
   latticeIn: "Field going in",
   latticeMean: "Rendered mean",
   latticeControls: "Phase-scrambled controls",
   returnTable: "Return, per seed, against the thresholds",
   returnFinalRmse: "Final pixel error",
   returnFinalDetail: "Final fine-detail match",
   returnVerdict: "Return",
   dataTitle: "Data",
   dataLead:
      "Every value on this page comes from one file. Both downloads hold the same rows, one per recorded frame of each seed.",
   downloadJson: "Download JSON",
   downloadCsv: "Download CSV",
   tableSeed: "Seed",
   tableSummary: "Every frame of seed",
   scheduleTableSummary: "Scheduled controls, all seeds",
   measuresTableSummary: "Measured values, seed",
   notesTitle: "How each value is computed",
   citationTitle: "Cite this study",
   referencesTitle: "References",
   referencesCited: "Cited for",
   sideNotesTitle: "Notes",
   questionsTitle: "Open questions",
   materialsTitle: "Materials",
   sourceCommit: "Data generated from commit",
   sourceLabel: "Source",
   sourceAt: "at",
   scoringShow: "How each frame was made and scored",
   returnShow: "Final values for each seed",
   tablesShow: "Field notes and frame tables",
   tilesShow: "The eight rendered tiles",
   referencesShow: "Show the references",
   contactLead:
      "If you have a question, try to replicate the study or find a mistake, you can email me at",
   explore: "Explore the experiment",
   frameRoles: ["First render", "Peak dose", "Return"],
   statementLabels: {
      observation: "Observed",
      hypothesis: "Hypothesis",
      interpretation: "Interpretation",
      limitation: "Limitation",
      question: "Open question",
   },
   statementSource: "From the paper",
};

export const landingCopy = {
   title: "Small experiments on perception",
   lede: "I run small experiments on how seeing works, using an image model I can change and measure. There is one study so far.",
   interestsTitle: "What I study",
   questionsTitle: "Open questions",
   readStudy: "Read the study",
   explore: "Open the instrument",
   newTab: "(opens in a new tab)",
   pass: "Pass",
   miss: "Miss",
   preprintStatus: "Preprint, not peer reviewed",
   studyGloss:
      "An independent student experiment on perception, run on an image model. Dose is a number in the model, not a drug.",
   seedsCaption:
      "Frame 13, the peak dose, from each of the three starting seeds, with its pixel error against that seed's own frame 00. Each frame opens in the instrument.",
   accessTitle: "Paper, code and data",
   questionsLead: "Questions the paper leaves open, and where each one stands.",
   factsLabel: "Study facts",
};
