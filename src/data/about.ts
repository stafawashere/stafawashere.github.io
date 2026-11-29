import { competencies } from "@/data/competencies";
import { education } from "@/data/education";
import { experience } from "@/data/experience";
import { headlineOptions, hero, profile } from "@/data/profile";
import { projectBySlug, projects } from "@/data/projects";
import { citation, outcomes, scoreboardSection } from "@/data/research/study";
import { findings } from "@/data/security";
import { family, linkNyc, muna } from "@/data/service";
import type { ExperienceEntry, HeadlineOption } from "@/data/types";
import type { ImageMetadata } from "astro";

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

const school = education.find((record) => record.id === "hsat");
const college = education.find((record) => record.id === "bmcc");

if (!school || !college) {
   throw new Error("Education records missing");
}

const findingCount = findings.length;
const eventTypes = evidenceValue("disky", "Gateway event types parsed");
const returned = outcomes.find((outcome) => outcome.id === "returned");
const failed = outcomes.find((outcome) => outcome.id === "geometry");
const freelance = entry("freelance");
const mergeBox = entry("merge-box");
const research = entry("research");
const allusion = entry("allusion");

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

if (!returned || !failed) {
   throw new Error("Study outcomes missing");
}

export const opening = {
   kicker: "About",
   headline: headline("why-it-works").text.replace(/\.$/, ""),
   standfirst: `I’m ${profile.firstName}, a high school student in ${hero.place}, ${hero.classYear.toLowerCase()}. I build software and run small experiments.`,
   facts: [
      { label: "Based in", value: profile.location },
      { label: "School", value: school.name },
      { label: "College courses", value: `${college.shortName}, ${college.program ?? ""}`.trim() },
      { label: "Languages", value: profile.languagesSpoken.join(", ") },
   ],
   portraitAlt: `Portrait of ${profile.name}: curly dark hair, black rectangular glasses, black blazer over a white open-collar shirt.`,
   chapters: [
      { href: "#approach", index: "01", label: "How I approach problems" },
      { href: "#service", index: "02", label: "Outside of software" },
      { href: "#experience", index: "03", label: "How I got here" },
      { href: "#education", index: "04", label: "Education" },
      { href: "#skills", index: "05", label: "Skills, with proof" },
   ],
   chaptersLabel: "On this page",
};

export const approach = {
   index: "01",
   kicker: "Curiosity",
   title: "How I approach problems",
   paragraphs: [
      "Each project below started with a question about how something worked. Who decides whether a shot landed, the player’s machine or the server? What is a Discord library doing underneath? What does an image model do when you turn down what it expects to see?",
      `For Allusion I studied Rivals, a competitive Roblox shooter, from the client side and found ${spelled(findingCount)} places where the server trusted the player’s machine. I wrote a server-side fix for each one, and all ${spelled(findingCount)} were reported and patched before publication.`,
      `Disky started because I wanted to see what goes over the wire. I wrote a Discord client that talks to the Gateway over a raw WebSocket and to the REST API over plain HTTP, with no wrapper library. It parses ${eventTypes} event types. It does not resume a dropped session yet, and the case study says so.`,
   ],
};

export const perception = {
   kicker: "From software to perception",
   paragraphs: [
      "The research came out of the same habit. I’m interested in how sensory evidence, expectation and feedback shape what we see, and a diffusion model is a system where I can change those things directly and measure what happens.",
      `I gave a frozen Stable Diffusion 1.5 model one forest-road photo and asked whether brain-inspired controls could turn it into organized geometry and then bring the road back. I fixed the pass and fail thresholds before the runs. ${returned.text.split(".")[0]}. ${failed.text} In the end ${lowerFirst(scoreboardSection.title)}. The paper reports every check, including the misses.`,
      `I published it as a preprint on ${citation.publisher} in ${monthYear(citation.datePublished)}, with the code, frames and measurements.`,
   ],
   link: { label: "Read the study", href: projectBySlug("psychedelic-vision-study").url },
};

export const journey = {
   index: "03",
   kicker: "Development",
   title: "How I got here",
   paragraphs: [
      `I started freelancing in ${freelance.start}, building ${lowerFirst(freelance.summary)}`,
      `In ${monthYear(mergeBox.start)} I joined ${mergeBox.org.replace(" · ", " on ")} as ${lowerFirst(mergeBox.summary)} The visit count belongs to the whole team.`,
      `From ${allusion.start.slice(0, 4)} my time moved toward security and research. I did Allusion, my own security research on Rivals, then joined a ${spelled(linkNyc.weeks)}-week student team challenge on LinkNYC’s public Wi-Fi. Since ${monthYear(research.start)} I have been running the perception study.`,
   ],
   timelineLabel: "Roles and projects, oldest first",
   legendSolo: "Solid bar: solo work",
   legendTeam: "Outline: team work",
   presentLabel: "now",
   hoursLabel: (hours: number, isOngoing: boolean) =>
      isOngoing
         ? `About ${hours}\u00a0hours a week`
         : `About ${hours}\u00a0hours a week while it ran`,
};

export const educationCopy = {
   index: "04",
   kicker: "Academic record",
   title: "Education",
   recordLabels: {
      period: "Period",
      program: "Program",
      results: "Courses and results",
   },
};

export const serviceCopy = {
   index: "02",
   kicker: "Responsibility",
   title: "Outside of software",
   lede: "What I do alongside school and software, each with its own dates and hours.",
   entries: [
      {
         id: "muna",
         heading: muna.title,
         org: muna.role,
         period: muna.period,
         body: muna.summary,
         note: `About ${muna.hoursPerWeek}\u00a0hours a week`,
      },
      {
         id: "family",
         heading: family.title,
         org: family.role,
         period: family.period,
         body: family.summary,
         note: `About ${family.hoursPerWeek}\u00a0hours a week`,
      },
   ],
};

const proofCount = competencies.reduce((total, competency) => total + competency.proofs.length, 0);

export const skillsCopy = {
   index: "05",
   kicker: "Evidence",
   title: "Skills, with proof",
   lede: `Choose a skill to see where I used it. Each of the ${proofCount} links goes to a specific file in a public repository.`,
   groups: [
      { id: "language", label: "Languages" },
      { id: "tool", label: "Tools and frameworks" },
      { id: "practice", label: "Practices" },
   ] as const,
   pickerLabel: "Skills",
   proofHeading: "Where it shows",
   fileLabel: "File",
   tableSummary: "All skills and proof files as a table",
   tableHeaders: ["Skill", "Project", "File", "What it shows"],
   noProofTitle: "Listed only",
   noProof: "On my resume, with no public file to link yet",
   newTab: "(opens in a new tab)",
};

export const closing = {
   title: "More of the record",
   links: [
      { label: "Resume", href: "/resume", note: "The same record, also as a PDF" },
      { label: "Work", href: "/work", note: `All ${projects.length} projects` },
      { label: "Research", href: "/research", note: "Methods, preprint and data" },
   ],
   contactLabel: "Email",
   copyLabel: "Copy email",
   email: profile.email,
};

export interface PhotoSlot {
   id: string;
   placement: string;
   wants: string;
   photo?: { src: ImageMetadata; alt: string; caption: string } | undefined;
}

export const photoSlots: PhotoSlot[] = [
   {
      id: "workspace",
      placement: "approach",
      wants: "A documentary photo of the desk or machine where the projects get built, natural light.",
   },
   {
      id: "presentation",
      placement: "service",
      wants: "The LinkNYC team presentation, only with the team's permission.",
   },
   {
      id: "community",
      placement: "service",
      wants: "A chapter event or the renovated space, only with the chapter's permission and no identifiable minors.",
   },
];
