import { diskyCaseStudy } from "@/data/caseStudies/disky";
import { distributionCaseStudy } from "@/data/caseStudies/distribution";
import { projectBySlug, projects } from "@/data/projects";
import { caseStudy as allusionCaseStudy } from "@/data/security";
import { routeInfo } from "@/data/site";
import type { Project } from "@/data/types";
import { trailFor } from "@/lib/breadcrumbs";

export type CaseSlug = "allusion" | "disky" | "distribution-network";

const caseTitles: Record<CaseSlug, { kicker: string; title: string }> = {
   allusion: allusionCaseStudy,
   disky: diskyCaseStudy,
   "distribution-network": distributionCaseStudy,
};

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

   return { project, path, title: route.title, description: route.description };
}

export interface NextCase {
   project: Project;
   href: string;
   kicker: string;
   title: string;
}

function neighbourCase(slug: CaseSlug, step: 1 | -1): NextCase {
   const studies = projects.filter((project) => project.slug in caseTitles);
   const currentIndex = studies.findIndex((project) => project.slug === slug);
   const neighbourIndex = (currentIndex + step + studies.length) % studies.length;
   const neighbour = studies[neighbourIndex] ?? studies[0];

   if (!neighbour?.caseStudy) {
      throw new Error(`No case study next to ${slug}`);
   }

   const copy = caseTitles[neighbour.slug as CaseSlug];

   return {
      project: neighbour,
      href: neighbour.caseStudy,
      kicker: copy.kicker,
      title: copy.title,
   };
}

export function nextCase(slug: CaseSlug): NextCase {
   return neighbourCase(slug, 1);
}

export function previousCase(slug: CaseSlug): NextCase {
   return neighbourCase(slug, -1);
}

export function crumbs(project: Project) {
   return trailFor(project.caseStudy ?? project.url, project.name);
}
