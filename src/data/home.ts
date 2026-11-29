export const ledgerCopy = {
   kicker: "Selected evidence",
   note: "Each figure links to where it comes from.",
   teamLabel: "Team result",
   ownLabel: "My own work",
};

export const mapCopy = {
   kicker: "The Systems Map",
   title: "Four fields, one habit.",
   instruction: "Choose a field to see the work that came out of it.",
   projectsHeading: "Projects",
   researchNote: "Research",
};

export const researchCopy = {
   kicker: "Research 01 · Computational perception",
   outcomeLabel: "What happened",
   framesLabel: "The recorded frames",
   arcLabel: "Dose and pixel error across the 40-frame arc, seed 0",
   doseLegend: "Dose",
   rmseLegend: "Pixel error against frame 00",
   studyAction: "Open the full study",
   paperAction: "Read the preprint",
   sourceAction: "Source and data",
};

export const workCopy = {
   kicker: "Selected work",
   title: "Four projects, each shown the way it works.",
   archivePrefix: (count: number) => `${count} more in the archive:`,
   archiveAction: "See the full archive",
   caseStudyAction: "Case study",
   sourceSuffix: ", source on GitHub",
   sheetLabels: { team: "Team", role: "My part", stack: "Stack" },
   allusionDiagram: {
      client: "Player's machine",
      server: "Game server",
      boundary: "Trust boundary",
      caption: "Each finding moved a decision from the client to the server.",
   },
   distributionDiagram: {
      caption: "One stock movement, in the order the code runs it.",
      transactionLabel: "Inside one transaction",
   },
   shhhnycDiagram: {
      baselineLabel: "Complaint baseline, in weeks of evidence",
      observedLabel: "Own 311 complaints, 60 days within 300 m",
      priorLabel: "Borough prior",
      sharesLabel: "Share of the score each part carries",
      partLabel: "Score part",
      productionLabel: "In production",
      fittedLabel: "Fitted on 21 venues",
      caption:
         "From the repo's scoring_weights.json. On 21 venues the fit put all the weight on the live part, so production kept equal weights.",
   },
   webappReDiagram: {
      stagesLabel: "The seven stages",
      caption:
         "Five stages reach the signed-in site. Reads go through, paced. A call that would change data waits at the gate for your approval.",
   },
};

export const chronologyCopy = {
   kicker: "Experience",
   title: "Overlapping, not one after another.",
   lede: "The bars show when each role ran. The text beside them is what I did and who I did it with.",
   presentLabel: "now",
   relatedLabel: "Related",
};

export const personCopy = {
   kicker: "Beyond engineering",
   title: "More than the things I build.",
   lede: "Most of my week is not code. These are the responsibilities that shape how I work.",
   educationLabel: "School",
   action: "More about me",
   actionHref: "/about",
};

export const contactCopy = {
   kicker: "Contact",
   title: "Write to me.",
   lede: "Email is the fastest way to reach me, for work, research or anything on this site.",
   copyLabel: "Copy address",
   copiedLabel: "Copied",
   writeLabel: "Write an email",
   secondaryLabel: "Elsewhere",
};
