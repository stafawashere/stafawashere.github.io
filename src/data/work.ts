import inspectSessionShot from "@/assets/images/projects/inspect-workflow-session.webp";
import spicetifyAlbum from "@/assets/images/projects/spicetify-album.webp";
import { projects } from "./projects";

export const archivePage = {
   title: "Work",
   kicker: "Engineering archive",
   heading: "Work",
   lede: `All ${projects.length} projects: research, security, systems, products and the tools I built along the way. Each exhibit is made from the project itself: its screenshots, its recorded frames or the order its code runs in.`,
   allLabel: "All",
   filterLabel: "Filter by capability",
   viewLabel: "View",
   views: [
      { value: "exhibition", label: "Exhibition" },
      { value: "index", label: "Technical index" },
   ],
   resultLabel: (count: number, total: number) =>
      count === total ? `Showing all ${total} projects` : `Showing ${count} of ${total} projects`,
   indexCaption: "Every project with its discipline, my role, stack, period and links.",
   indexColumns: {
      project: "Project",
      discipline: "Discipline",
      role: "Role",
      stack: "Stack",
      period: "Period",
      links: "Links",
   },
   teamLabel: "Team",
};

export const exhibitLabels = {
   research: {
      caption:
         "Measured pixel error for all 40 recorded frames of seed 0, with seeds 1 and 2 in grey, and the recorded frames at baseline, peak and return.",
      plotLabel: "Pixel error against frame 00",
      threshold: "Return threshold",
      pinned: ["Baseline", "Peak", "Return"],
   },
   allusion: {
      caption: "The six findings as claims the client made. Each decision now sits on the server.",
      client: "Client",
      server: "Server",
      boundary: "Trust boundary",
      claimsLabel: "What the client claimed",
      decidedBy: "Now decided by the server",
   },
   disky: {
      caption:
         "The Gateway connection in the order Disky's client.py runs it, IDENTIFY before HELLO included.",
      client: "Disky",
      gateway: "Gateway",
      sequenceLabel: "The connection as Disky runs it",
      local: "local",
      opcode: "op",
   },
   distribution: {
      caption:
         "Recent stock movements from the admin dashboard (seeded sample data) beside the steps of one stock change.",
      crop: "Recent stock movements on the admin dashboard, seeded sample data",
      outside: "Checked first",
      inside: "One transaction",
   },
   trashy: {
      caption: "The level map, with two details enlarged.",
      sheet: "Production sheet",
      level: "Level map",
      details: ["Drain", "Valve"],
      engine: "Engine",
      period: "Period",
   },
   spicetify: {
      caption: "The album-colored theme the extensions apply, beside what changed in the code.",
      album: {
         src: spicetifyAlbum,
         alt: "An album header in Spotify with the extensions' album-colored theme: the cover, the title and the artist line.",
      },
      before: "Before",
      after: "After",
      merged: "one file on a shared core",
      separate: "separate scripts",
      core: "One CPU core",
   },
   inspect: {
      caption:
         "Two crops of one screenshot: the header of an open run with its filters and activity bars, and the list of agent runs.",
      runs: "Agent runs",
      session: {
         src: inspectSessionShot,
         alt: "The header of one agent run in Inspect Workflow: two open tabs, filter buttons for thinking, tools, results, answer, prompt and follow-ups, and a bar chart of activity over the run.",
         label: "Open run",
      },
   },
   webappRe: {
      caption:
         "The seven stages in order. Five of them reach the signed-in site, and any call that would change data stops at the gate until you approve it.",
      stagesLabel: "Stages",
   },
   shhhnyc: {
      caption:
         "Weights from api/app/scoring/scoring_weights.json. The fit on 21 venues put everything on the live part, so production kept equal weights.",
      partsLabel: "Score part",
      productionLabel: "In production",
      fittedLabel: "Fitted",
      baselineLabel: "Complaint baseline",
      observedLabel: "60 days of 311 complaints within 300\u00a0m",
      priorLabel: "Borough prior, worth 4 weeks",
      weeksUnit: "weeks",
      fitLabel: "What didn't work",
   },
   sujood: {
      caption: "The eight positions of salah in order, as the site draws them.",
      sequence: "The positions in order",
   },
   portfolio: {
      caption: "Parts of this site's identity system, rendered from its live tokens.",
      palette: "Pigments",
      type: "Families",
      chamfer: "Chamfer",
      specimen: "Aa",
      families: [
         { name: "Inter Tight", token: "sans" },
         { name: "Instrument Serif", token: "serif" },
         { name: "Geist Mono", token: "mono" },
      ],
   },
};

export interface ExhibitPlacement {
   slug: string;
   medium: number;
   wide: number;
}

export const exhibitionLayout: ExhibitPlacement[] = [
   { slug: "psychedelic-vision-study", medium: 12, wide: 8 },
   { slug: "allusion", medium: 12, wide: 4 },
   { slug: "distribution-network", medium: 12, wide: 7 },
   { slug: "shhhnyc", medium: 6, wide: 5 },
   { slug: "webapp-re", medium: 6, wide: 5 },
   { slug: "disky", medium: 6, wide: 7 },
   { slug: "trashy-apocalypse", medium: 6, wide: 7 },
   { slug: "inspect-workflow", medium: 12, wide: 5 },
   { slug: "spicetify", medium: 6, wide: 4 },
   { slug: "sujood", medium: 6, wide: 4 },
   { slug: "portfolio", medium: 12, wide: 4 },
];
