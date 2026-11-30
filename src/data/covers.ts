import { portals } from "./caseStudies/distribution";
import { diskyCaseStudy, lifecycle } from "./caseStudies/disky";
import { shhhnycModel, webappReWorkflow } from "./projectDetails";
import { projectBySlug } from "./projects";
import { FINAL_FRAME, PEAK_FRAME, frameLabel, getFrame } from "./research/runs";
import { caseStudy as allusionCaseStudy, findings } from "./security";

export type CoverSize = "hero" | "feature" | "compact";
export type ArtSize = CoverSize | "narrow";

export interface CoverEntry {
   slug: string;
   alt: string;
   compactAlt?: string;
   caption: string;
   provenance: string[];
   cropNotes?: string;
   illustrative?: string;
}

const peak = getFrame(0, PEAK_FRAME);

export const studyCover = {
   seed: 0,
   peakFrame: PEAK_FRAME,
   finalFrame: FINAL_FRAME,
   peakLabel: `Frame ${frameLabel(PEAK_FRAME)}`,
   peakValue: `Pixel error (RMSE) ${peak.rmse.toFixed(4)}`,
};

export const allusionCover = {
   client: "Player's machine",
   server: "Game server",
   boundary: "Trust boundary",
   principle: allusionCaseStudy.closing.principle.name,
   findings: findings.map((finding) => ({
      id: finding.id,
      claim: finding.claim,
      flow: finding.flow,
   })),
};

const diskySequenceIds = [
   "identify",
   "hello",
   "heartbeat",
   "heartbeat-ack",
   "ready",
   "dispatch",
   "heartbeat",
   "heartbeat-ack",
   "reconnect",
];

const shortNames: Record<string, string> = {
   identify: "IDENTIFY",
   hello: "HELLO",
   heartbeat: "HEARTBEAT",
   "heartbeat-ack": "ACK",
   ready: "READY",
   dispatch: "DISPATCH",
   reconnect: "RECONNECT",
};

export const diskyCover = {
   client: projectBySlug("disky").name,
   gateway: diskyCaseStudy.gateway,
   // The payload field the opcode travels in, as in {"op": 1, "d": null}.
   opcodeLabel: "op",
   sequence: diskySequenceIds.map((id) => {
      const step = lifecycle.find((entry) => entry.id === id);

      if (!step || step.opcode === null) {
         throw new Error(`Disky lifecycle step ${id} has no opcode`);
      }

      return {
         id,
         opcode: step.opcode,
         name: shortNames[id] ?? step.name,
         fromClient: step.direction === "client-to-gateway",
      };
   }),
};

const distributorPortal = portals.find((portal) => portal.id === "admin");

export const distributionCover = {
   distributorLabel: distributorPortal?.name ?? "Distributor portal",
   resellerLabel: "One reseller",
   sampleLabel: "Seeded sample data",
   // The Toy Junction row of Top Resellers in dms docs/screenshots/dashboard.png (2560 by 1374),
   // the reseller whose detail dialog sits beside it.
   resellerRow: { x: 1436 / 2560, y: 646 / 1374, width: 1096 / 2560, height: 40 / 1374 },
};

export interface NoiseBand {
   label: string;
   from: number;
   to: number;
   solid: string;
}

export const shhhnycCover = {
   center: { lat: 40.7282, lng: -73.9973 },
   centerLabel: "40.7282 N, 73.9973 W",
   radiusMeters: shhhnycModel.baseline.radiusMeters,
   radiusLabel: `${shhhnycModel.baseline.radiusMeters} m`,
   formula: shhhnycModel.baseline.formula,
   bands: [
      { label: "Very Loud", from: 0, to: 20, solid: "#ef4444" },
      { label: "Loud", from: 20, to: 40, solid: "#f97316" },
      { label: "Moderate", from: 40, to: 60, solid: "#eab308" },
      { label: "Quiet", from: 60, to: 80, solid: "#22c55e" },
      { label: "Very Quiet", from: 80, to: 100, solid: "#10b981" },
   ] satisfies NoiseBand[],
   streetSpacingMeters: 80,
   avenueSpacingMeters: 250,
   gridAngleDegrees: 29,
   gridNote: "Street grid illustrative, radius to scale",
};

export const webappReCover = {
   stages: webappReWorkflow.stages,
   site: webappReWorkflow.site,
   writes: webappReWorkflow.writes,
   gate: webappReWorkflow.gate,
};

export const spicetifyCover = {
   mergedExtensions: 12,
   mergedLabel: "scripts, one shared core",
};

export type InspectEventKind = "prompt" | "thinking" | "tools" | "answer";

export const inspectCover = {
   // Bars traced from the activity strip in inspectworkflow docs/screenshot.png, in capture pixels.
   baseline: 343,
   bars: [
      [572, 322, "prompt"],
      [586, 338, "thinking"],
      [600, 338, "tools"],
      [628, 338, "tools"],
      [656, 314, "thinking"],
      [670, 336, "tools"],
      [698, 334, "thinking"],
      [712, 332, "tools"],
      [740, 332, "thinking"],
      [754, 336, "tools"],
      [782, 338, "tools"],
      [810, 338, "answer"],
      [824, 336, "tools"],
      [852, 332, "thinking"],
      [866, 334, "answer"],
      [880, 338, "tools"],
      [908, 336, "thinking"],
      [922, 324, "tools"],
      [950, 332, "thinking"],
      [964, 332, "tools"],
      [992, 332, "answer"],
      [1006, 340, "tools"],
      [1034, 288, "answer"],
   ] satisfies [number, number, InspectEventKind][],
   barWidth: 12,
   colors: {
      prompt: "#b19663",
      thinking: "#8e6dbf",
      tools: "#468e98",
      answer: "#649766",
   } satisfies Record<InspectEventKind, string>,
};

export const portfolioCover = {
   name: projectBySlug("portfolio").name,
   specimens: [
      { family: "serif", label: "Instrument Serif" },
      { family: "sans", label: "Inter Tight" },
      { family: "mono", label: "Geist Mono" },
   ],
   specimenText: "Aa",
};

export const coverNotes = {
   illustrativeLabel: "Illustrative",
};

export const covers: CoverEntry[] = [
   {
      slug: "psychedelic-vision-study",
      alt: `Seed 0 of the forest road run as one band: each column is a slice of one of the 40 recorded frames, in order. The band dissolves into dark repeating patches around the dose peak and turns back into forest by frame ${frameLabel(FINAL_FRAME)}. Frame ${frameLabel(PEAK_FRAME)}, the peak, is shown whole above its slice.`,
      caption: "Seed 0, all 40 recorded frames, one slice each. The peak frame is shown whole.",
      provenance: [
         "src/assets/research/seed-0/00.webp to 39.webp, the archived renders",
         "RMSE per frame from src/data/research/runs.json",
      ],
      cropNotes:
         "Slice n is a 48 px wide vertical strip of frame n, taken at the same relative position across the frame, so the band reads as the scene over time.",
   },
   {
      slug: "allusion",
      alt: "A dark player's machine and a light game server split by a trust boundary. Claims the client used to make, such as “My shot hit.”, cross the boundary and end at a check on the server, all six where the cover is wide enough and three on a small screen. One finding runs the other way, from the server to every client.",
      compactAlt:
         "A dark player's machine and a light game server split by a trust boundary. Six traces cross it to a check on the server, and one runs the other way.",
      caption: "Six findings, each a claim the client made and the server believed.",
      provenance: ["Claims and flow direction from src/data/security.ts"],
   },
   {
      slug: "distribution-network",
      alt: "Crops from the Distribution Network distributor dashboard, seeded sample data: the Top Resellers table with The Toy Junction marked at $1,436.36 in revenue and, where the cover is wide enough, that reseller's detail view with its stock and the two Recent Stock Movements rows written for it.",
      compactAlt:
         "The Top Resellers table from the Distribution Network distributor dashboard, seeded sample data, with The Toy Junction's row marked. Where the cover is too small to read the table, only its outline, row rules and the marked row remain.",
      caption:
         "One reseller traced from the distributor's dashboard to its own stock, seeded sample data.",
      provenance: [
         "dms docs/screenshots/dashboard.png, seeded sample data",
         "dms docs/screenshots/resellers.png, the reseller detail dialog, seeded sample data",
      ],
      cropNotes:
         "Top Resellers, Recent Stock Movements and the top of the reseller detail dialog, each at one scale. Empty space between table columns is cut and marked with a dashed line, and Top Resellers leaves out the sales count. For the cover the reseller column ends after its longest name and the stock dialog just after its Active badge. The repository has no capture of the reseller portal itself, so the reseller side is shown as the distributor sees it.",
   },
   {
      slug: "shhhnyc",
      alt: "A dark map around the app's default center in Manhattan with the 300 metre ring the complaint baseline counts 311 complaints in, beside the five noise bands the quiet score maps to, from Very Loud below 20 to Very Quiet at 80 and up. The street grid is illustrative.",
      caption: "The 300 m complaint radius and the five noise bands from the app's theme.",
      provenance: [
         "Default map center and dark map style from web/components/Map/MapView.tsx",
         "Noise bands, thresholds and colours from web/lib/theme.ts",
         "Radius and baseline formula from src/data/projectDetails.ts",
      ],
      illustrative:
         "Street grid drawn for illustration at Manhattan's usual block spacing. The ring is to the same scale.",
   },
   {
      slug: "webapp-re",
      alt: "The webapp-re slash drawn large as the line between the plugin and the signed-in site. Seven stages are listed down the left; the five that reach the site cross the slash as paced, evenly spaced reads, and data-changing calls stop at a gate that waits for approval.",
      compactAlt:
         "The webapp-re slash drawn large as the line between the plugin and the signed-in site, crossed by seven stage lines: five reach the site as paced, evenly spaced reads and two stop short.",
      caption: "Five of the seven stages reach the site. Data-changing calls wait at the gate.",
      provenance: [
         "Stages and contact from src/data/projectDetails.ts",
         "Slash mark and colours from webapp-re img/banner-light.png. The blue, #185fa5, is the slash colour in that banner.",
      ],
   },
   {
      slug: "disky",
      alt: "Disky's Gateway session as op codes between the client and wss://gateway.discord.gg, in the order Disky's code sends and receives them: IDENTIFY 2 sent first, before HELLO 10, then HEARTBEAT 1 and ACK 11, READY and DISPATCH 0, a second heartbeat, and RECONNECT 7, which loops back to a fresh IDENTIFY.",
      compactAlt:
         "The first six messages of Disky's Gateway session as arrows between the client and the Gateway, in the order Disky's code sends and receives them, with each op code where the cover is wide enough.",
      caption:
         "Gateway op codes in the order Disky sends and receives them. Disky sends IDENTIFY before HELLO arrives.",
      provenance: ["Lifecycle and opcodes from src/data/caseStudies/disky.ts"],
   },
   {
      slug: "trashy-apocalypse",
      alt: "The Trashy Apocalypse level map, a pixel-art wasteland with stone walls and green sludge, with the player in an orange jumpsuit holding a spray bottle and zombies closing in.",
      caption: "The game's own map and sprites, arranged for this cover.",
      provenance: [
         "trashy-apocalypse assets/background.png",
         "assets/local_player/player.png, assets/enemy_zombie/zombie.png, assets/windex_item/windex.png",
      ],
      illustrative: "Arranged from the game's own map and sprites, not a gameplay capture.",
   },
   {
      slug: "spicetify",
      alt: "Twelve amber lines merge into one thick line on the warm brown gradient the extensions' theme gives the Spotify window, for the twelve scripts merged into one shared core. Below them sit the themed action row and the player bar from the real window, with the play button and progress in the theme's amber.",
      caption: "Twelve scripts merged into one core, over the theme's own controls.",
      provenance: ["spicetify-release docs/screenshot.png"],
      cropNotes:
         "The action row and the player bar are cut from the 3836 px capture. The album cover is left out. Only the small thumbnail in the action row remains. The action row's List and Sort labels and the player's two timestamps are cut away. The gradient uses colours sampled from the same capture.",
   },
   {
      slug: "inspect-workflow",
      alt: "Inspect Workflow on a dark ground: one run's activity drawn large, a bar per prompt, thought, tool call and answer, with the run list and the filter pills beside it where the cover is wide enough to read them.",
      compactAlt:
         "One Inspect Workflow run's activity drawn large on a dark ground, a bar per prompt, thought, tool call and answer, traced from the capture.",
      caption: "One run's activity, traced from the capture, beside the live run list.",
      provenance: [
         "inspectworkflow docs/screenshot.png, run list and filter pills",
         "Activity bars traced from the same capture",
      ],
      cropNotes:
         "The transcript pane of the capture holds local paths and is never used. Grey result bars are left out of the trace.",
   },
   {
      slug: "sujood",
      alt: "Sujood's eight positions of salah as figures under gold arches on dark green, from the site's own banner, with the Sujood app icon.",
      caption: "The eight positions, from the site's own banner and icon.",
      provenance: ["sujood.online img/banner-dark.png and img/icon-512.png"],
   },
   {
      slug: "portfolio",
      alt: "This site's MM glass mark beside its three typefaces, Instrument Serif, Inter Tight and Geist Mono, and swatches of the colour roles of the section it sits in.",
      compactAlt:
         "This site's MM glass mark above swatches of the colour roles of the section it sits in.",
      caption: "The mark, the three typefaces and the colour roles of this section.",
      provenance: ["src/assets/brand/mark.png", "Swatches read the live semantic tokens"],
   },
];

export function coverBySlug(slug: string): CoverEntry {
   const match = covers.find((cover) => cover.slug === slug);

   if (!match) {
      throw new Error(`No cover for project ${slug}`);
   }

   return match;
}
