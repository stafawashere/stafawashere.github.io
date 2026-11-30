import { education, skills } from "./education";
import { doseNote, experience, studyPlainGloss } from "./experience";
import { contacts, hero, profile } from "./profile";
import { projectBySlug, projectsByTier } from "./projects";
import { landingCopy } from "./research/copy";
import { citation } from "./research/study";
import { service } from "./service";
import type { ExperienceEntry, Project } from "./types";

export interface ResumeItem {
   id: string;
   title: string;
   org?: string;
   period: string;
   meta?: string;
   bullets: string[];
   href?: string;
}

export interface ResumeSection {
   id: string;
   title: string;
   items: ResumeItem[];
}

function experienceById(id: string): ExperienceEntry {
   const match = experience.find((entry) => entry.id === id);

   if (!match) {
      throw new Error(`Unknown experience entry ${id}`);
   }

   return match;
}

function hoursMeta(hoursPerWeek: number | undefined): string | undefined {
   return hoursPerWeek === undefined ? undefined : `About ${hoursPerWeek}\u00a0hrs/week`;
}

function withOptional(
   item: ResumeItem,
   meta: string | undefined,
   href: string | undefined,
): ResumeItem {
   const result = { ...item };

   if (meta !== undefined) {
      result.meta = meta;
   }

   if (href !== undefined) {
      result.href = href;
   }

   return result;
}

function fromExperience(id: string, teamNote?: string): ResumeItem {
   const entry = experienceById(id);
   const bullets = teamNote ? [teamNote, ...entry.contributions] : entry.contributions;
   const item: ResumeItem = {
      id: entry.id,
      title: entry.title,
      org: entry.org,
      period: entry.period,
      bullets,
   };

   return withOptional(item, hoursMeta(entry.hoursPerWeek), entry.href);
}

function firstSentence(text: string): string {
   const sentenceEnd = text.indexOf(". ");

   return sentenceEnd === -1 ? text : text.slice(0, sentenceEnd + 1);
}

function fromProject(project: Project, title: string): ResumeItem {
   const item: ResumeItem = {
      id: project.slug,
      title,
      org: project.name,
      period: project.period,
      bullets: [firstSentence(project.summary), project.role],
   };

   return withOptional(item, project.team, project.url);
}

const research = projectBySlug("psychedelic-vision-study");
const researchEntry = experienceById("research");
const allusionEntry = experienceById("allusion");

const supportingProjects = projectsByTier("supporting").filter(
   (project) => project.slug !== "portfolio",
);
const supportingNames = supportingProjects.map((project) => {
   const name = project.team ? `${project.name} (${project.team})` : project.name;

   return `${name}: ${firstSentence(project.summary)}`;
});
const earliestSupportingStart = [...supportingProjects]
   .sort((first, second) => first.start.localeCompare(second.start))
   .at(0)
   ?.period.split("–")[0];

export const resumeHeader = {
   name: profile.name,
   line: `${hero.kicker} · ${hero.place} · ${hero.classYear}`,
   contacts: contacts.map(({ label, value, href }) => ({ label, value, href })),
   site: profile.site,
};

const educationSection: ResumeSection = {
   id: "education",
   title: "Education",
   items: education.map((school) => {
      const item: ResumeItem = {
         id: school.id,
         title: school.name,
         period: school.period,
         bullets: school.details,
      };

      return withOptional(item, school.program, undefined);
   }),
};

export const resumeSections: ResumeSection[] = [
   educationSection,
   {
      id: "experience",
      title: "Experience",
      items: [
         fromExperience("merge-box", "One of five developers on the team"),
         fromExperience("freelance"),
      ],
   },
   {
      id: "research",
      title: "Research",
      items: [
         withOptional(
            {
               id: research.slug,
               title: researchEntry.title,
               org: research.name,
               period: researchEntry.period,
               bullets: [
                  `${studyPlainGloss} ${doseNote}`,
                  researchEntry.summary,
                  ...researchEntry.contributions,
                  `${landingCopy.preprintStatus}: ${citation.formatted}`,
               ],
            },
            hoursMeta(researchEntry.hoursPerWeek),
            research.url,
         ),
         withOptional(
            {
               id: allusionEntry.id,
               title: allusionEntry.title,
               org: allusionEntry.org,
               period: allusionEntry.period,
               bullets: [firstSentence(allusionEntry.summary), ...allusionEntry.contributions],
            },
            hoursMeta(allusionEntry.hoursPerWeek),
            allusionEntry.href,
         ),
      ],
   },
   {
      id: "projects",
      title: "Selected projects",
      items: [
         fromProject(projectBySlug("distribution-network"), "Full-stack developer"),
         fromProject(projectBySlug("shhhnyc"), "Developer"),
         fromProject(projectBySlug("webapp-re"), "Author"),
         {
            id: "tools",
            title: "Smaller projects",
            period: `${earliestSupportingStart ?? "2026"}–present`,
            bullets: supportingNames,
            href: "/work",
         },
      ],
   },
   {
      id: "service",
      title: "Leadership and service",
      items: service.map((entry) =>
         withOptional(
            {
               id: entry.id,
               title: entry.role,
               org: entry.title,
               period: entry.period,
               bullets: entry.points,
            },
            hoursMeta(entry.hoursPerWeek),
            undefined,
         ),
      ),
   },
   {
      id: "skills",
      title: "Skills",
      items: skills.map((group) => ({
         id: group.label.toLowerCase(),
         title: group.label,
         period: "",
         bullets: group.items,
      })),
   },
];
