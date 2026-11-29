import type { Contact, EvidenceFigure, HeadlineOption, LedgerEntry, Strand } from "./types";

export const profile = {
   name: "Mahfuj Mustafa",
   firstName: "Mahfuj",
   lastName: "Mustafa",
   location: "New York, NY",
   school: "HS of Arts and Technology, class of 2027",
   dualEnrollment: "BMCC dual enrollment",
   tagline:
      "High school researcher and developer. I take systems apart to see how they work, in game security, real-time APIs and computational experiments on perception.",
   description:
      "Mahfuj Mustafa is a New York high school researcher and developer working on game security, real-time APIs and computational experiments on perception.",
   resumePath: "/resume.pdf",
   motto: "reverse it · ship it · break it · fix it",
   email: "contact@mahfujmustafa.dev",
   orcid: "0009-0002-1782-2580",
   site: "https://mahfujmustafa.dev",
   languagesSpoken: ["English", "Bengali (fluent)"],
};

export const headlineOptions: HeadlineOption[] = [
   {
      id: "take-apart",
      text: "I take systems apart to see how they work.",
      isDefault: true,
   },
   {
      id: "understand-engineer",
      text: "Understanding systems. Engineering what comes next.",
      isDefault: false,
   },
   {
      id: "why-it-works",
      text: "I want to know why things work, then build on that.",
      isDefault: false,
   },
];

function defaultHeadline(): HeadlineOption {
   const match = headlineOptions.find((option) => option.isDefault);

   if (!match) {
      throw new Error("No default headline");
   }

   return match;
}

export const hero = {
   kicker: "Student researcher and developer",
   headline: defaultHeadline().text,
   supporting:
      "High school researcher and developer in New York, class of 2027, working on network protocols, game security and computational experiments on perception.",
   place: "New York",
   classYear: "Class of 2027",
   primaryAction: { label: "Explore work", href: "/work" },
   secondaryAction: { label: "Resume", href: "/resume" },
   portraitAlt: "Mahfuj Mustafa",
};

export const strands: Strand[] = [
   {
      code: "R",
      label: "Research",
      title: "Brain-inspired controls in Stable Diffusion",
      summary: "One forest road, three seeds, 40 frames per run",
      href: "#research",
   },
   {
      code: "S",
      label: "Security",
      title: "Allusion · LinkNYC",
      summary: "Six exploits found, reported, patched",
      href: "#security",
   },
   {
      code: "B",
      label: "Build",
      title: "Merge Box · Disky · dev tools",
      summary: "Live games, libraries, full-stack apps",
      href: "#projects",
   },
];

export const evidenceLedger: LedgerEntry[] = [
   {
      id: "E.01",
      source: "Merge Box",
      value: "78M+",
      label: "Combined game visits",
      claim: "combined visits on the Roblox games I worked on as one of five developers.",
      attribution: "Team result. I was one of five developers.",
      isTeamResult: true,
      href: "/about#experience",
      contextLabel: "Merge Box in my experience",
   },
   {
      id: "E.02",
      source: "Freelance",
      value: "100+",
      label: "Freelance clients",
      claim: "clients since 2021: APIs, Discord bots, marketplace tools and full games, maintained after launch.",
      attribution: "My own client work, since 2021.",
      isTeamResult: false,
      href: "/about#experience",
      contextLabel: "Freelance work in my experience",
   },
   {
      id: "E.03",
      source: "Allusion",
      value: "6 / 6",
      label: "Reported security findings patched",
      claim: "exploits in Rivals reported with a server-side fix, and patched before I published.",
      attribution: "My own research. The Rivals developers made the patches.",
      isTeamResult: false,
      href: "/work/allusion",
      contextLabel: "Allusion case study",
   },
   {
      id: "E.04",
      source: "LinkNYC",
      value: "1,700+",
      label: "Public Wi-Fi kiosks in scope",
      claim: "public Wi-Fi kiosks in scope for our six-week team security project.",
      attribution: "Scope of a six-week team project, not a system I secured alone.",
      isTeamResult: true,
      href: "/about#experience",
      contextLabel: "LinkNYC team project in my experience",
   },
];

export const evidence: EvidenceFigure[] = evidenceLedger.map(({ id, source, value, claim }) => ({
   id,
   source,
   value,
   claim,
}));

export const contacts: Contact[] = [
   {
      label: "Email",
      value: "contact@mahfujmustafa.dev",
      href: "mailto:contact@mahfujmustafa.dev",
      glyph: "mail",
      isPreferred: true,
   },
   {
      label: "GitHub",
      value: "github.com/stafawashere",
      href: "https://github.com/stafawashere",
      glyph: "github",
   },
   {
      label: "LinkedIn",
      value: "in/mahfujm527",
      href: "https://www.linkedin.com/in/mahfujm527/",
      glyph: "linkedin",
   },
   {
      label: "ORCID",
      value: "0009-0002-1782-2580",
      href: "https://orcid.org/0009-0002-1782-2580",
      glyph: "orcid",
   },
];
