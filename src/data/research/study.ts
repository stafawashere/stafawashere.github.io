import { projectBySlug } from "../projects";
import type { RmseSample, Screenshot } from "../types";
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
   getFrame,
   getRun,
   latticeProbe,
} from "./runs";

const startFrame = getFrame(0, 0);
const peakFrame = getFrame(0, PEAK_FRAME);
const finalFrame = getFrame(0, FINAL_FRAME);
const configuredSteps = getRun(0).denoiseSteps;

type ScheduledControl = "scene" | "prior" | "gain" | "recurrence" | "denoise";

function startAndPeak(key: ScheduledControl, digits: number) {
   return {
      start: startFrame[key].toFixed(digits),
      peak: peakFrame[key].toFixed(digits),
   };
}

function peakThenStart(key: ScheduledControl, digits: number): string {
   const range = startAndPeak(key, digits);

   return `${range.peak} at the peak, ${range.start} at frame 00`;
}

const denoiseRange = startAndPeak("denoise", 2);
const startDose = startFrame.dose.toFixed(3);

const latticeIn = latticeProbe.injectedField.mirror.toFixed(3);
const latticeMean = latticeProbe.rendered.mirrorMean.toFixed(3);
const latticeSd = latticeProbe.rendered.mirrorSampleSd.toFixed(3);
const latticeSeeds = latticeProbe.rendered.seeds;
const latticeSeedWords: Record<number, string> = { 8: "eight" };

const project = projectBySlug("psychedelic-vision-study");
const repositoryName = "psychedelic-vision-study";
const sourceUrl = `https://github.com/stafawashere/${repositoryName}`;
const doi = "10.5281/zenodo.24592604";

export const study = {
   id: project.id,
   slug: project.slug,
   title: project.name,
   period: "Jun 2026–present",
   question:
      "Can a frozen Stable Diffusion model turn a forest-road photo into organized geometry, then recover the road?",
   method:
      "I gave Stable Diffusion 1.5 the same forest-road photo and caption at every frame. As a simulated dose rose, I reduced the weight of both inputs and increased denoising strength, gain in the first U-Net block, and feedback from the previous frame. I ran the same 40-frame schedule with three starting seeds.",
   sourceUrl,
   paperUrl: "https://zenodo.org/records/24592604",
   doiUrl: `https://doi.org/${doi}`,
   peakFrame: PEAK_FRAME,
   finalFrame: FINAL_FRAME,
};

export const citation = {
   title: "Can a forest road turn into organized geometry and come back?",
   authors: [
      {
         family: "Mustafa",
         given: "Mahfuj",
         orcid: "0009-0002-1782-2580",
      },
   ],
   year: 2026,
   datePublished: "2026-11-27",
   version: "1.0",
   type: "Preprint",
   publisher: "Zenodo",
   doi,
   doiUrl: `https://doi.org/${doi}`,
   recordUrl: "https://zenodo.org/records/24592604",
   paperLicense: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
   software: {
      title: "Psychedelic Vision Study",
      url: sourceUrl,
      license: "MIT",
      citationFile: `${sourceUrl}/blob/main/CITATION.cff`,
   },
   licenseNote:
      "Code and configs are MIT. The paper, study notes, figures and experiment data are CC BY 4.0. The source photographs in the repository's resources folder are excluded.",
   keywords: [
      "Stable Diffusion",
      "latent diffusion",
      "psychedelics",
      "geometric hallucinations",
      "REBUS",
      "U-Net",
      "visual perception",
      "computational psychiatry",
   ],
   formatted:
      "Mustafa, M. (2026). Can a forest road turn into organized geometry and come back? (Version 1.0) [Preprint]. Zenodo. https://doi.org/10.5281/zenodo.24592604",
   sources: ["CITATION.cff in the study repository", "Zenodo record 24592604"],
};

export interface Reference {
   id: string;
   authors: string;
   year: number;
   title: string;
   venue: string;
   details: string;
   href: string;
   citedFor: string;
}

export const references: Reference[] = [
   {
      id: "carhart-harris-friston-2019",
      authors: "Carhart-Harris, R. L., and Friston, K. J.",
      year: 2019,
      title: "REBUS and the Anarchic Brain: Toward a Unified Model of the Brain Action of Psychedelics",
      venue: "Pharmacological Reviews",
      details: "71, 316–344",
      href: "https://doi.org/10.1124/pr.118.017160",
      citedFor: "The idea that psychedelics loosen the weight given to high-level beliefs.",
   },
   {
      id: "bressloff-2001",
      authors: "Bressloff, P. C., Cowan, J. D., Golubitsky, M., Thomas, P. J., and Wiener, M. C.",
      year: 2001,
      title: "Geometric visual hallucinations, Euclidean symmetry and the functional architecture of striate cortex",
      venue: "Philosophical Transactions of the Royal Society B",
      details: "356, 299–330",
      href: "https://doi.org/10.1098/rstb.2000.0769",
      citedFor:
         "How connections in a model of visual cortex can organize activity into geometric patterns.",
   },
   {
      id: "rombach-2022",
      authors: "Rombach, R., Blattmann, A., Lorenz, D., Esser, P., and Ommer, B.",
      year: 2022,
      title: "High-Resolution Image Synthesis With Latent Diffusion Models",
      venue: "Proceedings of CVPR",
      details: "10684–10695",
      href: "https://openaccess.thecvf.com/content/CVPR2022/html/Rombach_High-Resolution_Image_Synthesis_With_Latent_Diffusion_Models_CVPR_2022_paper.html",
      citedFor: "Latent diffusion, the method behind Stable Diffusion.",
   },
];

export const interests = [
   "How sensory evidence, expectation and feedback shape what we see",
   "Whether the wiring already inside a trained image model can organize a pattern by itself",
   "Measurements set before the runs, so a prediction is allowed to fail",
];

export const methodology = [
   {
      id: "frame",
      title: "Making a frame",
      text: `The VAE encodes the photo, blended with some of the previous render. Noise is added to the blend and DDIM removes it, while a forward hook amplifies the output of the first U-Net down block. The schedule has ${configuredSteps} DDIM steps and denoise strength sets how many of them run: ${startFrame.steps} at frame 00, ${peakFrame.steps} at the peak and ${finalFrame.steps} at the final frame. After decoding, the frame fed back is matched to the photo's average color and contrast. The original photo comes in fresh every frame.`,
   },
   {
      id: "schedule",
      title: "The dose schedule",
      text: "Dose is a number, not a drug. It rises to 1.0 at four simulated minutes and falls more slowly until twelve. Photo weight, caption guidance, gain, feedback and denoise strength all follow it, so this run measures what they do together, not each one alone.",
   },
   {
      id: "held",
      title: "What stayed fixed",
      text: "One 512 by 512 photo, one caption, a frozen model, no spatial warp, and the same starting noise within each seed. Seeds 0, 1 and 2 each ran the full 40-frame arc.",
   },
   {
      id: "scores",
      title: "How it was scored",
      text: `M-1 measures repetition as a spectral bump and checks mirror and rotation symmetry. M-2 measures whether fine edges still line up with frame 00. M-3 measures motion while the dose is held. M-4 is return: pixel error of at most ${RETURN_RMSE_MAX} and fine-detail match of at least ${RETURN_DETAIL_MIN} against frame 00 of the same seed.`,
   },
   {
      id: "thresholds",
      title: "Thresholds first",
      text: "I set the thresholds before the runs they judge, and every seed is reported, including the checks that missed. The public repository’s history starts at publication, so it does not show when the thresholds were written.",
   },
];

export const materials = [
   {
      label: "Preprint",
      href: `https://doi.org/${doi}`,
      note: "Version 1.0 of the paper, with every figure and check",
      format: "PDF on Zenodo",
   },
   {
      label: "Research supplement",
      href: `${sourceUrl}/blob/main/docs/project-study/paper/forest-road-supplement.zip`,
      note: "Run configs, experiment report, metric definitions, activation study, the nine seed-comparison frames and the eleven lattice PNGs",
      format: "ZIP on GitHub",
   },
   {
      label: "Recorded frames and configs",
      href: `${sourceUrl}/tree/main/results`,
      note: "40 PNG frames and the resolved config for each of the three seeds",
      format: "Folder on GitHub",
   },
   {
      label: "Frame-by-frame data",
      href: "/research/forest-road-runs.json",
      note: "Schedule values and measurements for all 120 frames, derived from the archived frames with the study's own code",
      format: "JSON, this site",
   },
   {
      label: "Source code",
      href: sourceUrl,
      note: "Schedule, controls, U-Net hooks and metrics",
      format: "Repository on GitHub",
   },
];

export const openQuestions = [
   {
      question: "Where in the network does an injected lattice lose its layout?",
      context:
         "A lattice put into the first U-Net block reached the image with almost no mirror structure. Locating the loss needs measurements after successive blocks.",
      status: "Proposed in the paper, not run",
      source: "paper/manuscript.md, Discussion; experiments/lattice-probe.md",
   },
   {
      question: "Does the round trip work on other photographs?",
      context:
         "All three seeds used one photo. The beach image was a different-scene control, not a second three-seed arc.",
      status: "Proposed in the paper, not run",
      source: "paper/manuscript.md, Discussion",
   },
   {
      question: "Would a fourth seed pass the detail test?",
      context:
         "Seed 1 cleared the fine-detail cutoff by only 0.013, small enough to want more seeds before predicting another pass.",
      status: "Stated in the paper",
      source: "paper/manuscript.md, Results",
   },
];

export interface Outcome {
   id: "returned" | "repetition" | "geometry";
   verdict: string;
   status: Verdict;
   text: string;
}

export const outcomes: Outcome[] = [
   {
      id: "returned",
      verdict: "Returned",
      status: "pass",
      text: "All three seeds passed both return tests. Mean pixel error was 0.0277 and mean fine-detail match was 0.846 against each seed’s first render.",
   },
   {
      id: "repetition",
      verdict: "Some repetition",
      status: "miss",
      text: `All three peaks showed repeating texture, below the threshold. The mean spectral bump was 1.80 against 0.44 for the source photograph, short of the ${BUMP_MIN} the check required.`,
   },
   {
      id: "geometry",
      verdict: "No geometry",
      status: "miss",
      text: "The peaks showed little symmetry and lost motion when I held the settings steady.",
   },
];

export const LAST_FRAME = FINAL_FRAME;

const roundTo = (value: number, digits: number) => Math.round(value * 10 ** digits) / 10 ** digits;

export const rmseSeries: RmseSample[] = [0, 5, PEAK_FRAME, FINAL_FRAME].map((frame) => ({
   frame,
   rmse: roundTo(getFrame(0, frame).rmse, 4),
}));

export interface FigureFrame extends Screenshot {
   figure: string;
   caption: string;
   frame: number;
   peak?: boolean;
}

export interface MetaItem {
   label: string;
   value: string;
   href?: string;
}

export interface TocEntry {
   id: string;
   index: string;
   label: string;
}

export interface Knob {
   name: string;
   inModel: string;
   role: string;
   atPeak: string;
}

export interface Rule {
   index: string;
   text: string;
}

export type Verdict = "pass" | "miss";

export type CheckKind = "science" | "implementation";

export interface ExperimentCheck {
   check: string;
   kind: CheckKind;
   verdict: Verdict;
   result: string;
   criterion: string;
}

export interface Stat {
   label: string;
   value: string;
   comparison: string;
}

export interface SideNote {
   label: string;
   text: string;
}

export const researchPage = {
   kind: "Independent student research",
   lede: "I translated ideas about sensory evidence, expectation, and feedback into controls on a frozen image model. At peak dose, the forest road dissolved into repeating patches. Across three seeds, its fine detail returned as the dose fell. The patches never showed the symmetry I was looking for.",
   result:
      "At peak dose the forest road dissolved into repeating patches, and across three seeds its fine detail came back as the dose fell. The patches never showed the symmetry I was looking for.",
   description:
      "Mahfuj Mustafa tests whether brain-inspired changes to photo weight, caption guidance, gain, and feedback in Stable Diffusion 1.5 can produce organized geometry.",
   rmseCaption: "FIG. 2 · Pixel error (RMSE) against the first render at selected frames · seed 0",
};

export const researchMeta: MetaItem[] = [
   { label: "Model", value: "Stable Diffusion 1.5 (frozen)" },
   { label: "Input", value: "One 512 × 512 forest-road photo" },
   { label: "Main runs", value: "Three seeds · 40 frames each" },
   { label: "Source", value: repositoryName, href: study.sourceUrl },
];

export const figureFrames: FigureFrame[] = [
   {
      src: frameImage(0, 0),
      alt: "First render of a dirt road through a green forest.",
      figure: "FIG. 1a",
      caption: "Frame 00\u00a0· first render",
      frame: 0,
   },
   {
      src: frameImage(0, PEAK_FRAME),
      alt: "Repeating dark patches obscure the forest road at peak dose.",
      figure: "FIG. 1b",
      caption: "Frame 13\u00a0· peak, 4 simulated min",
      frame: 13,
      peak: true,
   },
   {
      src: frameImage(0, FINAL_FRAME),
      alt: "The dirt road and surrounding trees are visible again.",
      figure: "FIG. 1c",
      caption: "Frame 39\u00a0· return, 12 simulated min",
      frame: 39,
   },
];

export const tocEntries: TocEntry[] = [
   { id: "question", index: "01", label: "Question" },
   { id: "knobs", index: "02", label: "Model controls" },
   { id: "rules", index: "03", label: "Experiment" },
   { id: "scoreboard", index: "04", label: "Results" },
   { id: "finding", index: "05", label: "Follow-up tests" },
   { id: "limits", index: "06", label: "Limits" },
];

export const questionSection = {
   label: "Question",
   title: "How do you turn down an expectation in Stable Diffusion?",
   paragraphs: [
      "The words “dirt road” tell the model what to expect. The photograph tells it where the wheel tracks run and where the branches cross. Carhart-Harris and Friston’s REBUS hypothesis proposes that psychedelics can loosen the influence of high-level beliefs. I borrowed that idea by keeping the caption fixed and turning down its guidance scale. A separate control sets how much of the photograph reaches each frame.",
      "The harder question was where a pattern would come from. In Bressloff and colleagues’ model of visual cortex, connections between neighboring points help determine which shapes grow. In my experiment, gain simply amplifies features in one layer. Could the connections already in Stable Diffusion organize those features into a lattice or tunnel as the road faded? I tested that by measuring the spacing of the patches and checking whether they lined up under reflection or rotation.",
   ],
};

const zeroDoseKnobs = getRun(0).config.knobs;
const zeroDosePhoto = zeroDoseKnobs.scene_max?.toFixed(2);
const zeroDoseDenoise = zeroDoseKnobs.ds_min?.toFixed(2);

export const knobsSection = {
   label: "Model controls",
   title: "Five brain-inspired controls in the image model",
   paperNote: `The paper gives each control's range from zero dose, so photo weight starts at ${zeroDosePhoto} there and denoise strength at ${zeroDoseDenoise}. Dose is already ${startDose} at frame 00, so the values above start a little past those.`,
};

export const knobs: Knob[] = [
   {
      name: "scene_precision",
      inModel: "Weight of the encoded photo",
      role: "Confidence in sensory evidence",
      atPeak: peakThenStart("scene", 2),
   },
   {
      name: "prior_precision",
      inModel: "Caption guidance scale",
      role: "Confidence in a high-level expectation",
      atPeak: peakThenStart("prior", 2),
   },
   {
      name: "gain",
      inModel: "Multiplier on the block output, with soft clipping",
      role: "How strongly a layer responds",
      atPeak: peakThenStart("gain", 2),
   },
   {
      name: "depth",
      inModel: "U-Net block that receives gain",
      role: "Which level of the hierarchy is amplified",
      atPeak: "First down block throughout",
   },
   {
      name: "recurrence",
      inModel: "Weight of the previous render",
      role: "How much prior activity feeds back",
      atPeak: peakThenStart("recurrence", 3),
   },
];

export const rulesSection = {
   label: "Experiment",
   title: "One road, one caption, three starting seeds",
};

export const rules: Rule[] = [
   {
      index: "01",
      text: "I kept the model frozen and used the same caption throughout: “a view of a dirt road in the middle of a forest.”",
   },
   {
      index: "02",
      text: "Every frame received the same aligned photo. The main runs used no spatial warp or injected pattern, and the starting noise was held fixed within each seed.",
   },
   {
      index: "03",
      text: `Dose is a number that schedules the model settings. Four controls varied as it rose and fell over twelve simulated minutes. Depth stayed fixed at the first down block. Denoise strength also rose, from ${denoiseRange.start} at frame 00 to ${denoiseRange.peak} at the four-minute peak, so the model started from more noise there. Dose is already ${startDose} at frame 00, so the first frame carries a little of every change.`,
   },
   {
      index: "04",
      text: `I set the thresholds in advance. For return, the final frame had to score at most ${RETURN_RMSE_MAX} in pixel error and at least ${RETURN_DETAIL_MIN} in fine-detail match against its own first render.`,
   },
];

export const scoreboard: ExperimentCheck[] = [
   {
      check: "Early detail",
      kind: "science",
      verdict: "miss",
      result: "Seed 0 dropped to 0.509 by frame 06.",
      criterion: `Fine-detail match above ${EARLY_DETAIL_MIN} through frame ${frameLabel(EARLY_DETAIL_THROUGH_FRAME)}`,
   },
   {
      check: "Repetition",
      kind: "science",
      verdict: "miss",
      result: "Mean peak spectral bump was 1.80. The source photograph scored 0.44.",
      criterion: `Spectral bump above ${BUMP_MIN}`,
   },
   {
      check: "Symmetry",
      kind: "science",
      verdict: "miss",
      result: "Mean mirror score was 0.101. Mean 60-degree rotation score was −0.024.",
      criterion: "Spatial order under reflection or rotation",
   },
   {
      check: "Peak motion",
      kind: "science",
      verdict: "miss",
      result: "Frame-to-frame change decayed at all three seeds during the hold.",
      criterion: "Sustained change with patterns that still line up",
   },
   {
      check: "Return",
      kind: "science",
      verdict: "pass",
      result: "All three seeds passed. Mean RMSE was 0.0277 and mean detail match was 0.846.",
      criterion: `RMSE of ${RETURN_RMSE_MAX} or less and detail match of ${RETURN_DETAIL_MIN} or more`,
   },
   {
      check: "Implementation",
      kind: "implementation",
      verdict: "pass",
      result: "The configuration and hook checks passed.",
      criterion: "Controls work as specified",
   },
];

const scientificChecks = scoreboard.filter((check) => check.kind === "science");
const scientificPassed = scientificChecks.filter((check) => check.verdict === "pass").length;
const implementationPassed = scoreboard.some(
   (check) => check.kind === "implementation" && check.verdict === "pass",
);
const countWords = ["Zero", "One", "Two", "Three", "Four", "Five"];
const scientificTotalWord = (
   countWords[scientificChecks.length] ?? String(scientificChecks.length)
).toLowerCase();
const scientificCount = `${countWords[scientificPassed] ?? scientificPassed} of ${scientificTotalWord}`;
const implementationClause = implementationPassed
   ? "plus the implementation check"
   : "and the implementation check missed";

export const scoreTally = {
   scientificPassed,
   scientificTotal: scientificChecks.length,
   implementationPassed,
   text: `scientific checks passed, ${implementationClause}`,
};

export const scoreboardSection = {
   label: "Results",
   title: `${scientificCount} scientific checks passed, ${implementationClause}`,
   paperQuote: "Of the six deliverable checks, return and implementation integrity passed.",
   paperSource: "The paper counts it this way",
   implementationNote:
      "The implementation check confirms the controls worked as specified. It does not test the question, so it is counted apart from the five scientific checks.",
};

export const findingSection = {
   label: "Follow-up tests",
   title: "What happened when I added structure or motion?",
   paragraphs: [
      "The peak spacing ranged from 20.5 to 46.5 pixels across seeds, and even a flat gray input produced repeating texture. A separate log-polar warp failed to increase the expected measures of radial order on either the flat field or the forest road.",
      `I injected a hexagonal lattice directly into the first U-Net block. It had a mirror score of ${latticeIn} at injection and averaged ${latticeMean} (sample SD ${latticeSd}) in the rendered images over ${latticeSeedWords[latticeSeeds] ?? latticeSeeds} seeds. Where the layout was lost remains open.`,
      "Drifting the starting noise increased movement during a separate peak hold. Only two of three seeds sustained it. The tested full arc with drift missed both return thresholds, ending at 0.1498 pixel error and 0.028 fine-detail match.",
   ],
   stats: [
      {
         label: "Peak spectral bump",
         value: "1.80",
         comparison: "vs 0.44 for the source photograph",
      },
      {
         label: "Mirror score after lattice injection",
         value: latticeMean,
         comparison: `vs ${latticeIn} at injection`,
      },
   ] satisfies Stat[],
};

export const limitsSection = {
   label: "Limits",
   statement: "The three-seed result comes from one photograph",
   items: [
      "The aligned source photo was available at every frame. In the one jittered-input run, final fine-detail match dropped to 0.686.",
      "Several settings changed together, so the time course cannot isolate the effect of any one control.",
      "The measurements describe rendered images. The study collected no participant reports or neural recordings.",
      "I designed the question, controls, and thresholds. I used AI tools for coding, research assistance, and manuscript drafting.",
   ],
};

export type StatementKind = "observation" | "hypothesis" | "interpretation";

export interface PaperStatement {
   kind: StatementKind;
   text: string;
   source: string;
}

// Quoted from the manuscript at the commit runs.json was built from.
export const hypothesis: PaperStatement = {
   kind: "hypothesis",
   text: "My prediction was that changing the weight of the photo, the caption and the model's own activity could produce a period of organized geometry, followed by a return to the starting scene.",
   source: "Abstract",
};

export const interpretations: PaperStatement[] = [
   {
      kind: "interpretation",
      text: "The result is a reversible transition into repeating texture on this photo.",
      source: "Abstract",
   },
   {
      kind: "interpretation",
      text: "I call this a saturation texture. Calling it a Klüver form constant would require spatial organization I couldn't measure here.",
      source: "Results",
   },
   {
      kind: "interpretation",
      text: "I know the transfer failed at the output. I haven't located the exact layer where it failed.",
      source: "Discussion",
   },
];

export const sideNotes: SideNote[] = [
   {
      label: "Return reference",
      text: "Frame 00 is already one pass through the model. Each seed’s final frame is compared with its own first render.",
   },
   {
      label: "Next tests",
      text: "Repeat the full arc on other photos and measure the injected lattice after successive blocks to locate where its layout breaks down.",
   },
];
