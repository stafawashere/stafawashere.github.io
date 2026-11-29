import { citation } from "./research/study";
import type { Contact, EvidenceFigure, HeadlineOption, LedgerEntry } from "./types";

export const profile = {
   name: "Mahfuj Mustafa",
   firstName: "Mahfuj",
   lastName: "Mustafa",
   location: "New York, NY",
   school: "HS of Arts and Technology, class of 2027",
   dualEnrollment: "BMCC dual enrollment",
   description:
      "Mahfuj Mustafa is a New York high school researcher and developer working on network protocols, game security and computational experiments on perception.",
   resumePath: "/resume.pdf",
   email: "contact@mahfujmustafa.dev",
   orcid: "0009-0002-1782-2580",
   site: "https://mahfujmustafa.dev",
   languagesSpoken: ["English", "Bengali (fluent)"],
};

export const headlineOptions: HeadlineOption[] = [
   {
      id: "take-apart",
      text: "I take systems apart to see how they work",
      isDefault: true,
   },
   {
      id: "understand-engineer",
      text: "Understanding systems. Engineering what comes next",
      isDefault: false,
   },
   {
      id: "why-it-works",
      text: "I want to know why things work, then build on that",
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
   headlineLines: ["I take systems apart", "to see how they work."],
   supporting:
      "I work on network protocols, game security and computational experiments on perception.",
   place: "New York",
   classYear: "Class of 2027",
   portraitAlt:
      "Portrait of Mahfuj Mustafa: curly dark hair, black rectangular glasses, black blazer over a white open-collar shirt.",
   primaryAction: { label: "Explore work", href: "/work" },
   secondaryAction: { label: "Résumé", href: "/resume" },
};

export interface LedgerFigure extends LedgerEntry {
   identifier?: { prefix: string; value: string; href: string };
   shortLabel: string;
   scope: string;
}

export const evidenceLedger: LedgerFigure[] = [
   {
      id: "E.01",
      shortLabel: "Published study",
      scope: "My own research",
      source: "Psychedelic Vision Study",
      value: "1 preprint",
      label: "Published study, my own research",
      claim: "published on Zenodo with its code and data, my own study.",
      attribution: "On Zenodo with its code and data.",
      identifier: { prefix: "DOI", value: citation.doi, href: citation.doiUrl },
      isTeamResult: false,
      href: "/research/psychedelic-model",
      contextLabel: "The study on this site",
   },
   {
      id: "E.02",
      shortLabel: "Combined team game visits",
      scope: "One of five developers",
      source: "Merge Box",
      value: "78M+",
      label: "Combined game visits, a team result",
      claim: "combined visits on the Roblox games I worked on as one of five developers.",
      attribution: "I was one of five developers on Merge Box.",
      isTeamResult: true,
      href: "/about#experience",
      contextLabel: "Merge Box in my experience",
   },
   {
      id: "E.03",
      shortLabel: "Freelance clients",
      scope: "My own work, since 2021",
      source: "Freelance",
      value: "100+",
      label: "Freelance clients, my own work",
      claim: "clients since 2021: APIs, Discord bots, marketplace tools and full games, maintained after launch.",
      attribution: "APIs, Discord bots, marketplace tools and full games, since 2021.",
      isTeamResult: false,
      href: "/about#experience",
      contextLabel: "Freelance work in my experience",
   },
   {
      id: "E.04",
      shortLabel: "Security findings",
      scope: "Reported and patched before publication",
      source: "Allusion",
      value: "6 of 6",
      label: "Security findings, my own research",
      claim: "security findings in Rivals, each with a server-side fix, all reported and patched before publication.",
      attribution:
         "All six reported and patched before publication. The Rivals developers made the patches.",
      isTeamResult: false,
      href: "/work/allusion",
      contextLabel: "Allusion case study",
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
