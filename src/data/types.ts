import type { ImageMetadata } from "astro";

export type Tier = "flagship" | "selected" | "supporting";
export type Capability = "research" | "security" | "systems" | "products" | "tooling";
export type LinkKind = "source" | "live" | "paper" | "case-study";

export interface EvidenceItem {
   label: string;
   value: string;
}

export interface ProjectLink {
   label: string;
   href: string;
   kind: LinkKind;
}

export interface ProjectImage {
   src: ImageMetadata;
   alt: string;
}

export interface Project {
   id: string;
   slug: string;
   name: string;
   tier: Tier;
   capabilities: Capability[];
   discipline: string;
   kind: string;
   summary: string;
   role: string;
   team?: string;
   period: string;
   start: string;
   stack: string[];
   evidence: EvidenceItem[];
   links: ProjectLink[];
   url: string;
   caseStudy?: string;
   image?: ProjectImage;
}

export interface LegacyProjectEntry extends Project {
   tech: string;
   date: string;
}

export interface CapabilityInfo {
   id: Capability;
   label: string;
   description: string;
}

export interface Strand {
   code: string;
   label: string;
   title: string;
   summary: string;
   href: string;
}

export interface EvidenceFigure {
   id: string;
   source: string;
   value: string;
   claim: string;
}

export interface LedgerEntry extends EvidenceFigure {
   label: string;
   attribution: string;
   isTeamResult: boolean;
   href: string;
   contextLabel: string;
}

export interface HeadlineOption {
   id: string;
   text: string;
   isDefault: boolean;
}

export type ContactGlyph = "mail" | "github" | "linkedin" | "orcid";

export interface Contact {
   label: string;
   value: string;
   href: string;
   glyph: ContactGlyph;
   isPreferred?: boolean;
}

export interface Discipline {
   id: string;
   name: string;
   field: string;
   approach: string;
   projects: string[];
}

export interface Competency {
   id: string;
   name: string;
   group: "language" | "tool" | "practice";
   proofs: CompetencyProof[];
}

export interface CompetencyProof {
   project: string;
   file: string;
   href: string;
   shows: string;
}

export interface ChronologyLane {
   id: string;
   label: string;
}

export interface ExperienceEntry {
   id: string;
   lane: string;
   title: string;
   org: string;
   period: string;
   start: string;
   end: string | null;
   hoursPerWeek?: number;
   summary: string;
   contributions: string[];
   teamScope: string;
   isTeamWork: boolean;
   related: string[];
   href: string;
}

export interface Role {
   title: string;
   org: string;
   shortName: string;
   period: string;
   start: string;
   end: string;
   hoursPerWeek?: number;
   summary: string;
   highlight?: boolean;
}

export interface WeeklyLoad {
   label: string;
   when: string;
   hours: number;
   tone: "work" | "care";
}

export interface School {
   name: string;
   period: string;
   summary: string;
}

export interface EducationRecord extends School {
   id: string;
   shortName: string;
   program?: string;
   classYear?: number;
   start?: string;
   end?: string;
   details: string[];
}

export interface SkillGroup {
   label: string;
   items: string[];
}

export interface ServiceEntry {
   id: string;
   title: string;
   role: string;
   titleOnly?: boolean;
   period: string;
   hoursPerWeek?: number;
   summary: string;
   isTeamWork: boolean;
   points: string[];
}

export interface DiagramStep {
   from: "client" | "server";
   message: string;
}

export interface TrustDiagram {
   client: string;
   server: string;
   messages: DiagramStep[];
   decides: "client" | "server";
}

export type FindingStatus = "reported" | "patched";

export interface Finding {
   id: string;
   title: string;
   claim: string;
   flow: "toServer" | "toClient";
   clientControl: string;
   trusted: string;
   serverFix: string;
   area: "anti-cheat" | "combat" | "movement" | "input" | "rendering";
   trustAssumption: string;
   before: TrustDiagram;
   after: TrustDiagram;
   principle: string;
   status: FindingStatus[];
   disclosure: string;
}

export interface Screenshot {
   src: ImageMetadata;
   alt: string;
}

export interface RmseSample {
   frame: number;
   rmse: number;
}

export interface Annotation {
   id: string;
   label: string;
   shows: string;
   region: { x: number; y: number; width: number; height: number };
   phoneRegion?: { x: number; y: number; width: number; height: number };
}

export interface RouteInfo {
   path: string;
   title: string;
   description: string;
   navLabel?: string;
}
