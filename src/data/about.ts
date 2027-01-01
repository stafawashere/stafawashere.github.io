import { competencies } from "@/data/competencies";
import { education, skills } from "@/data/education";
import { doseNote, experience } from "@/data/experience";
import { headlineOptions, hero, profile } from "@/data/profile";
import { capabilities, projectBySlug, projects, projectsByCapability } from "@/data/projects";
import { landingCopy } from "@/data/research/copy";
import { citation, outcomes, scoreboardSection } from "@/data/research/study";
import { findings } from "@/data/security";
import { family, linkNyc, muna } from "@/data/service";
import type { ExperienceEntry, HeadlineOption } from "@/data/types";

function headline(id: string): HeadlineOption {
   const match = headlineOptions.find((option) => option.id === id);

   if (!match) {
      throw new Error(`Unknown headline ${id}`);
   }

   return match;
}

function entry(id: string): ExperienceEntry {
   const match = experience.find((candidate) => candidate.id === id);

   if (!match) {
      throw new Error(`Unknown experience entry ${id}`);
   }

   return match;
}

function evidenceValue(slug: string, label: string): string {
   const match = projectBySlug(slug).evidence.find((item) => item.label === label);

   if (!match) {
      throw new Error(`No evidence "${label}" on ${slug}`);
   }

   return match.value;
}

function monthYear(isoDate: string): string {
   const [year, month] = isoDate.split("-").map(Number);
   const date = new Date(Date.UTC(year ?? 2000, (month ?? 1) - 1, 1));

   return date.toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

function lowerFirst(text: string): string {
   const isAcronym = /^[A-Z]{2}/.test(text);

   return isAcronym ? text : text.replace(/^./, (letter) => letter.toLowerCase());
}

const smallNumbers = [
   "zero",
   "one",
   "two",
   "three",
   "four",
   "five",
   "six",
   "seven",
   "eight",
   "nine",
];

function spelled(value: number): string {
   return smallNumbers[value] ?? String(value);
}

const school = education.find((record) => record.id === "hsat");
const college = education.find((record) => record.id === "bmcc");

if (!school || !college) {
   throw new Error("Education records missing");
}

const returned = outcomes.find((outcome) => outcome.id === "returned");
const failed = outcomes.find((outcome) => outcome.id === "geometry");

if (!returned || !failed) {
   throw new Error("Study outcomes missing");
}

const findingCount = findings.length;
const eventTypes = evidenceValue("disky", "Gateway event types parsed");
const freelance = entry("freelance");
const mergeBox = entry("merge-box");
const research = entry("research");
const linkNycEntry = entry("linknyc");
const study = projectBySlug("psychedelic-vision-study");
const allusion = projectBySlug("allusion");
const disky = projectBySlug("disky");
const munaSince = muna.period.slice(0, 4);

export interface NarrativeLink {
   label: string;
   href: string;
   note: string;
}

export interface Narrative {
   id: string;
   index: string;
   label: string;
   title: string;
   lead: string;
   paragraphs: string[];
   pullQuote: string;
   links: NarrativeLink[];
   env: "editorial" | "human";
}

const thresholdSentence = "I fixed the pass and fail thresholds before the runs.";
const teamCreditSentence = "The visit count belongs to the whole team.";
const masjidClause = `helped renovate the chapter’s first Manhattan masjid before its opening for ${muna.openingAttendance} people`;

export const opening = {
   kicker: `About ${profile.name}`,
   headline: headline("why-it-works").text.replace(/\.$/, ""),
   standfirst: `I’m ${profile.name}, a high school student in ${hero.place}, ${hero.classYear.toLowerCase()}. I build software and run small experiments.`,
   portraitAlt: `Portrait of ${profile.name}: curly dark hair, black rectangular glasses, black blazer over a white open-collar shirt.`,
   facts: [
      { label: "Name", value: `${profile.name}, spelled with a j` },
      { label: "Based in", value: profile.location },
      { label: "Languages", value: profile.languagesSpoken.join(", ") },
   ],
   chaptersLabel: "On this page",
};

export const narratives: Narrative[] = [
   {
      id: "thinking",
      index: "01",
      label: "How I think",
      title: "Curiosity",
      env: "editorial",
      lead: "Most of my projects start with a question about how something works. Who decides whether a shot landed, the player’s machine or the server? What is a Discord library doing underneath? What does an image model do when you turn down what it expects to see?",
      paragraphs: [
         `${disky.name} started because I wanted to see what goes over the wire. I wrote a Discord client that talks to the Gateway over a raw WebSocket and to the REST API over plain HTTP, with no wrapper library. It parses ${eventTypes} event types. It does not resume a dropped session yet, and the case study says so.`,
         "The research came out of the same habit. I’m interested in how sensory evidence, expectation and feedback shape what we see, and a diffusion model is a system where I can change those things directly and measure what happens.",
         `Since ${monthYear(research.start)} I have been testing whether brain-inspired controls can turn one forest-road photo into organized geometry in a frozen Stable Diffusion 1.5 model, and then bring the road back. ${thresholdSentence} ${returned.text.split(".")[0]}. ${failed.text} In the end ${lowerFirst(scoreboardSection.title)}. I published it as a preprint on ${citation.publisher} in ${monthYear(citation.datePublished)}, with the code, frames and measurements. It has not been peer reviewed. I call the project the ${study.name}, but ${lowerFirst(doseNote)}`,
      ],
      pullQuote: thresholdSentence,
      links: [
         {
            label: "The study",
            href: study.url,
            note: `${landingCopy.preprintStatus}. Code and data`,
         },
         {
            label: disky.name,
            href: disky.caseStudy ?? disky.url,
            note: "The Gateway, step by step",
         },
      ],
   },
   {
      id: "experience",
      index: "02",
      label: "What I do",
      title: "Engineering",
      env: "editorial",
      lead: `I started freelancing in ${freelance.start}, building ${lowerFirst(freelance.summary)}`,
      paragraphs: [
         `In ${monthYear(mergeBox.start)} I joined ${mergeBox.org.replace(" · ", " on ")} as ${lowerFirst(mergeBox.summary)} ${teamCreditSentence}`,
         `For ${allusion.name} I studied Rivals, a competitive Roblox shooter, from the client side and found ${spelled(findingCount)} places where the server trusted the player’s machine. I wrote a server-side fix for each one, and all ${spelled(findingCount)} were reported and patched before publication. In ${monthYear(linkNycEntry.start)} I joined a ${spelled(linkNyc.weeks)}-week student team challenge on securing LinkNYC’s public Wi-Fi.`,
         `I’m in the ${school.period.toLowerCase()} at ${school.name}, and I take college courses at ${college.shortName} through ${college.program ?? "dual enrollment"}.`,
      ],
      pullQuote: teamCreditSentence,
      links: [
         { label: "Résumé", href: "/resume", note: "The full record, also as a PDF" },
         {
            label: allusion.name,
            href: allusion.caseStudy ?? allusion.url,
            note: "Security case study",
         },
         { label: "Work", href: "/work", note: `All ${projects.length} projects` },
      ],
   },
   {
      id: "outside",
      index: "03",
      label: "Outside work",
      title: "Responsibility",
      env: "human",
      lead: `Outside of software I help run ${muna.title}, where I have been an ${muna.role.toLowerCase()} since ${munaSince}.`,
      paragraphs: [
         `I plan weekly youth gatherings with the chapter president, run monthly events and record donations. I mentor ${muna.mentees} younger members, and I ${masjidClause}. It takes about ${muna.hoursPerWeek}\u00a0hours a week.`,
         family.summary,
      ],
      pullQuote: `I ${masjidClause}.`,
      links: [],
   },
];

const proofCount = competencies.reduce((total, competency) => total + competency.proofs.length, 0);
const provenNames = competencies.map((competency) => competency.name.toLowerCase());
const listedSkills = skills
   .filter((group) => group.label === "Languages" || group.label === "Tools")
   .flatMap((group) => group.items);

export const listedOnly = listedSkills.filter(
   (skill) => !provenNames.some((name) => name.includes(skill.toLowerCase())),
);

export const appendix = {
   id: "skills",
   index: "04",
   label: "Skills, with proof",
   title: "Skills, with proof",
   lede: "What I work on, and the projects that show it. No ratings, only links to the work.",
   capabilityHeader: "Capability",
   evidenceHeader: "Evidence",
   rows: capabilities.map((capability) => ({
      id: capability.id,
      label: capability.label,
      description: capability.description,
      projects: projectsByCapability(capability.id).map((project) => ({
         name: project.name,
         href: project.caseStudy ?? project.url,
      })),
   })),
   toolsSummary: `Languages and tools, with ${proofCount} files that show them`,
   toolsNote: "Each link goes to a specific file in a public repository.",
   groups: [
      { id: "language", label: "Languages" },
      { id: "tool", label: "Tools and frameworks" },
      { id: "practice", label: "Practices" },
   ] as const,
   listedOnlyTitle: "Listed only",
   listedOnlyNote: "On my résumé, with no public file to link yet",
   newTab: "(opens in a new tab)",
};

export const closing = {
   title: "More of the record",
   links: [
      { label: "Résumé", href: "/resume", note: "The same record, also as a PDF" },
      { label: "Work", href: "/work", note: `All ${projects.length} projects` },
      { label: "Research", href: "/research", note: "Methods, preprint and data" },
   ],
   contactLabel: "Email",
   copyLabel: "Copy email",
   email: profile.email,
};
