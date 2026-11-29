export const ledgerCopy = {
   kicker: "Selected figures",
};

export const researchCopy = {
   kicker: "Research 01 · Computational perception",
   title: "The forest road dissolves, then comes back",
   framesLabel: "Three recorded frames from seed 0",
   checksLabel: "Checks",
   studyAction: "Open the full study",
   paperAction: "Read the preprint",
   sourceAction: "Source and data",
};

export type SpreadLayout = "panoramic" | "split" | "compact";

export interface SelectedSpread {
   slug: string;
   layout: SpreadLayout;
   dek: string;
}

export const workCopy = {
   kicker: "Selected work",
   title: "Four projects, from security research to a city map",
   archiveAction: (count: number) => `All ${count} projects`,
   caseStudyAction: "Read the case study",
   sourceAction: "Source on GitHub",
   // Read by the project covers in src/data/covers.ts.
   allusionDiagram: {
      client: "Player's machine",
      server: "Game server",
      boundary: "Trust boundary",
   },
   distributionDiagram: {
      transactionLabel: "Inside one transaction",
   },
   spreads: [
      {
         slug: "allusion",
         layout: "panoramic",
         dek: "Six places where Rivals, a competitive Roblox shooter, let the player's machine decide what the server should have checked.",
      },
      {
         slug: "distribution-network",
         layout: "split",
         dek: "A distributor manages products, stock and sales, and each reseller gets a portal that only shows its own.",
      },
      {
         slug: "shhhnyc",
         layout: "compact",
         dek: "A map that estimates how loud New York cafes and workspaces are at a given hour.",
      },
      {
         slug: "webapp-re",
         layout: "compact",
         dek: "A Claude Code plugin that finds the private API behind a web app you are signed into.",
      },
   ] satisfies SelectedSpread[],
};

export const chronologyCopy = {
   kicker: "Experience",
   title: "From freelance work to published research",
   roles: ["freelance", "merge-box", "allusion", "research"],
   presentLabel: "now",
   aboutAction: "The full story on About",
   aboutHref: "/about#experience",
   resumeAction: "Every role on the résumé",
   resumeHref: "/resume",
};

export const outsideCopy = {
   kicker: "Beyond engineering",
   title: "Outside of code",
   lede: "Away from code, I help my family at home and help plan the weekly gatherings of my youth chapter, MUNA Manhattan Youth, where I mentor younger members.",
   action: "More about me",
   actionHref: "/about",
};

export const contactCopy = {
   kicker: "Contact",
   title: "Write to me",
   lede: "Email is the fastest way to reach me, for work, research or anything on this site.",
   channelLabel: "Direct line",
   copyLabel: "Copy address",
   copiedLabel: "Copied",
   writeLabel: "Write an email",
   secondaryLabel: "Also on",
};
