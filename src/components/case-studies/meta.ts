import { diskyCaseStudy } from "@/data/caseStudies/disky";
import { distributionCaseStudy } from "@/data/caseStudies/distribution";
import { projectBySlug, projects } from "@/data/projects";
import { caseStudy as allusionCaseStudy } from "@/data/security";
import { routeInfo, siteName } from "@/data/site";
import type { Project } from "@/data/types";

export type CaseSlug = "allusion" | "disky" | "distribution-network";

const caseTitles: Record<CaseSlug, { kicker: string; title: string }> = {
   allusion: allusionCaseStudy,
   disky: diskyCaseStudy,
   "distribution-network": distributionCaseStudy,
};

const titleSuffix = ` · ${siteName}`;

export interface CaseMeta {
   project: Project;
   path: string;
   title: string;
   description: string;
}

export function caseMeta(slug: CaseSlug): CaseMeta {
   const project = projectBySlug(slug);
   const path = project.caseStudy ?? project.url;
   const route = routeInfo(path);
   const hasSuffix = route.title.endsWith(titleSuffix);
   const title = hasSuffix ? route.title.slice(0, -titleSuffix.length) : route.title;

   return { project, path, title, description: route.description };
}

export interface NextCase {
   project: Project;
   href: string;
   kicker: string;
   title: string;
}

export function nextCase(slug: CaseSlug): NextCase {
   const studies = projects.filter((project) => project.slug in caseTitles);
   const currentIndex = studies.findIndex((project) => project.slug === slug);
   const next = studies[(currentIndex + 1) % studies.length] ?? studies[0];

   if (!next?.caseStudy) {
      throw new Error(`No case study follows ${slug}`);
   }

   const copy = caseTitles[next.slug as CaseSlug];

   return { project: next, href: next.caseStudy, kicker: copy.kicker, title: copy.title };
}

export function crumbs(project: Project) {
   return [
      { label: "Index", href: "/" },
      { label: "Work", href: "/work" },
      { label: project.name },
   ];
}
