import type { CoverSize } from "./covers";
import { projects } from "./projects";

// The lede is set in Instrument Serif, whose "1" reads as a lowercase "l", so the count is spelled out.
const countWords = [
   "no",
   "one",
   "two",
   "three",
   "four",
   "five",
   "six",
   "seven",
   "eight",
   "nine",
   "ten",
   "eleven",
   "twelve",
   "thirteen",
   "fourteen",
   "fifteen",
   "sixteen",
   "seventeen",
   "eighteen",
   "nineteen",
   "twenty",
];
const projectCountWord = countWords[projects.length] ?? String(projects.length);

export const archivePage = {
   title: "Work",
   kicker: "Engineering archive",
   heading: "Work",
   lede: `All ${projectCountWord} projects: research, security, systems, products and the tools I built along the way. Each cover is made from the project itself: its screenshots, its recorded frames or the order its code runs in.`,
   allLabel: "All",
   filterLabel: "Filter by capability",
   viewLabel: "View",
   views: [
      { value: "exhibition", label: "Exhibition", icon: "grid" as const },
      { value: "index", label: "Technical index", icon: "list" as const },
   ],
   resultLabel: (count: number, total: number) =>
      count === total ? `All ${total} projects` : `${count} of ${total} projects`,
   empty: {
      title: "No projects in that category",
      text: (filter: string, categories: string) =>
         `Nothing in the archive is filed under “${filter}”. The categories are ${categories}.`,
      reset: "Show all projects",
   },
   supportingTitle: "Smaller projects",
   indexCaption:
      "Every project with what it is for, my role, its stack, the evidence behind it and where its source lives.",
   indexColumns: {
      project: "Project",
      purpose: "Purpose",
      role: "My role",
      stack: "Stack",
      evidence: "Evidence",
      source: "Source",
   },
   noPublicSource: "Not public",
   noPublicSourceReason: {
      allusion: "The research code is private. The case study describes the findings.",
   } as Record<string, string>,
   teamLabel: "Team",
   openCase: "Read the case study",
   openProject: "Open",
};

export type ExhibitKind = "panorama" | "split" | "pair" | "compact" | "colophon";

export interface ExhibitPlacement {
   slug: string;
   kind: ExhibitKind;
   cover: CoverSize;
   // Columns out of 12 on tablets (720 to 1023px) and on desktops. Large applies from 1280px and
   // falls back to wide.
   medium: number;
   wide: number;
   large?: number;
   // For split exhibits: which side the cover sits on, and how many of the 12 columns it takes.
   coverSide?: "start" | "end";
   coverColumns?: number;
   evidenceCount?: number;
}

export const exhibitionLayout: ExhibitPlacement[] = [
   {
      slug: "psychedelic-vision-study",
      kind: "panorama",
      cover: "hero",
      medium: 12,
      wide: 12,
      evidenceCount: 2,
   },
   {
      slug: "allusion",
      kind: "split",
      cover: "feature",
      medium: 12,
      wide: 12,
      coverSide: "start",
      coverColumns: 7,
      evidenceCount: 1,
   },
   {
      slug: "distribution-network",
      kind: "split",
      cover: "hero",
      medium: 12,
      wide: 12,
      coverSide: "end",
      coverColumns: 8,
      evidenceCount: 1,
   },
   { slug: "shhhnyc", kind: "pair", cover: "feature", medium: 6, wide: 7 },
   { slug: "webapp-re", kind: "pair", cover: "feature", medium: 6, wide: 5 },
   {
      slug: "disky",
      kind: "split",
      cover: "feature",
      medium: 12,
      wide: 12,
      coverSide: "start",
      coverColumns: 6,
      evidenceCount: 1,
   },
   {
      slug: "trashy-apocalypse",
      kind: "compact",
      cover: "feature",
      medium: 6,
      wide: 3,
      large: 4,
   },
   { slug: "spicetify", kind: "compact", cover: "compact", medium: 6, wide: 3, large: 2 },
   { slug: "inspect-workflow", kind: "compact", cover: "compact", medium: 6, wide: 3, large: 2 },
   { slug: "sujood", kind: "compact", cover: "compact", medium: 6, wide: 3, large: 2 },
   { slug: "portfolio", kind: "colophon", cover: "compact", medium: 12, wide: 12, large: 2 },
];
