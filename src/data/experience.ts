import { linkNyc } from "./service";
import type { ChronologyLane, ExperienceEntry, Role, WeeklyLoad } from "./types";

export { family, linkNyc, muna } from "./service";
export { schools, skills } from "./education";

export const lanes: ChronologyLane[] = [
   { id: "freelance", label: "Freelance" },
   { id: "merge-box", label: "Merge Box" },
   { id: "allusion", label: "Allusion" },
   { id: "linknyc", label: "LinkNYC" },
   { id: "research", label: "Research" },
];

export const experience: ExperienceEntry[] = [
   {
      id: "freelance",
      lane: "freelance",
      title: "Freelance Programmer",
      org: "Self-employed",
      period: "2021–Aug 2026",
      start: "2021",
      end: "2026-08",
      hoursPerWeek: 6,
      summary:
         "REST APIs, custom Discord bots, marketplace tools and full Roblox games for more than 100 clients. I scoped each job and maintained it after launch.",
      contributions: [
         "Built REST APIs, custom Discord bots, marketplace tools and full Roblox games",
         "Worked with more than 100 clients",
         "Scoped each job and maintained it after launch",
      ],
      teamScope: "Solo, one client at a time",
      isTeamWork: false,
      related: [],
      href: "/about#experience",
   },
   {
      id: "merge-box",
      lane: "merge-box",
      title: "Programmer, Live Operations",
      org: "Merge Box · Roblox",
      period: "Feb 2024–Aug 2026",
      start: "2024-02",
      end: "2026-08",
      hoursPerWeek: 15,
      summary:
         "One of five developers on games with more than 78 million combined visits. I ran the weekly live update: debugging, patching exploits, adding gameplay mechanics and checking server performance.",
      contributions: [
         "Ran the weekly live update",
         "Debugged and patched exploits",
         "Added gameplay mechanics",
         "Checked server performance",
      ],
      teamScope: "One of five developers. The 78M+ visits belong to the whole team's games.",
      isTeamWork: true,
      related: [],
      href: "/about#experience",
   },
   {
      id: "allusion",
      lane: "allusion",
      title: "Security Researcher",
      org: "Allusion",
      period: "Jul 2025–Mar 2026",
      start: "2025-07",
      end: "2026-03",
      hoursPerWeek: 10,
      summary:
         "Client-side research on Rivals, a competitive Roblox shooter. Six findings, each reported to the developers with a server-side fix, all patched before I published.",
      contributions: [
         "Examined the anti-cheat, combat and rendering code from the client side",
         "Wrote a server-side fix for each of six findings",
         "Reported every finding to the Rivals developers before publishing",
      ],
      teamScope: "Solo",
      isTeamWork: false,
      related: ["allusion"],
      href: "/work/allusion",
   },
   {
      id: "linknyc",
      lane: "linknyc",
      title: "Security Analyst",
      org: "NYC DOE Workplace Challenge with LinkNYC",
      period: linkNyc.period,
      start: "2026-03",
      end: "2026-04",
      summary: linkNyc.summary,
      contributions: [
         "Ranked threats P0 to P3",
         "Built a five-layer defense benchmarked against NIST, ISO 27001, IEC 62443 and OWASP IoT",
         "Wrote incident-response playbooks",
         "Presented to an industry stakeholder",
      ],
      teamScope: "Team project. Every item here was done together.",
      isTeamWork: true,
      related: [],
      href: "/about#experience",
   },
   {
      id: "research",
      lane: "research",
      title: "Independent Researcher",
      org: "Psychedelic Vision Study",
      period: "Jun 2026–present",
      start: "2026-06",
      end: null,
      hoursPerWeek: 10,
      summary:
         "Experiments on how a frozen Stable Diffusion 1.5 model responds to brain-inspired controls, published as a preprint with the code, frames and measurements.",
      contributions: [
         "Set the question, controls and pass/fail thresholds before the runs",
         "Ran three seeds of 40 frames and reported every check, including the four that missed",
         "Published the preprint on Zenodo with the code and recorded data",
      ],
      teamScope: "Solo, with AI tools for coding, research assistance and drafting",
      isTeamWork: false,
      related: ["psychedelic-vision-study"],
      href: "/research/psychedelic-model",
   },
];

export function experienceByLane(lane: string): ExperienceEntry[] {
   return experience.filter((entry) => entry.lane === lane);
}

const legacyRoleOrder: { id: string; shortName: string; highlight?: boolean }[] = [
   { id: "merge-box", shortName: "Merge Box", highlight: true },
   { id: "freelance", shortName: "Freelance" },
];

export const roles: Role[] = legacyRoleOrder.map(({ id, shortName, highlight }) => {
   const entry = experience.find((candidate) => candidate.id === id);

   if (!entry?.end) {
      throw new Error(`Missing finished experience entry ${id}`);
   }

   const role: Role = {
      title: entry.title,
      org: entry.org,
      shortName,
      period: entry.period,
      start: entry.start,
      end: entry.end,
      summary: entry.summary,
   };

   if (entry.hoursPerWeek !== undefined) {
      role.hoursPerWeek = entry.hoursPerWeek;
   }

   if (highlight) {
      role.highlight = true;
   }

   return role;
});

export const HOURS_SCALE_MAX = 15;

export const weeklyHours: WeeklyLoad[] = [
   { label: "Merge Box live ops", when: "2024–26", hours: 15, tone: "work" },
   { label: "Family responsibilities", when: "ongoing", hours: 15, tone: "care" },
   { label: "Perception research", when: "2026–", hours: 10, tone: "work" },
   { label: "Allusion", when: "2025–26", hours: 10, tone: "work" },
   { label: "Freelance", when: "2021–26", hours: 6, tone: "work" },
   { label: "MUNA youth chapter", when: "2022–", hours: 4, tone: "care" },
];
