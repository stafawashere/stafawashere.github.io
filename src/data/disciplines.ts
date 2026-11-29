import type { Discipline } from "./types";

export const systemsCore = {
   name: "Systems",
   approach: "Understand it, then build",
   summary:
      "The projects look unrelated until you see the habit behind them: work out what a system actually does before deciding what to change or build.",
};

export const disciplines: Discipline[] = [
   {
      id: "reverse-engineering",
      name: "Reverse engineering",
      field: "Security and protocols",
      approach:
         "I watch what a system really sends and accepts, and only then decide what it should trust.",
      projects: ["allusion", "disky", "webapp-re", "spicetify"],
   },
   {
      id: "perception",
      name: "Perception",
      field: "Computational research",
      approach:
         "I turn an idea about how seeing works into controls I can schedule and scores that are allowed to fail.",
      projects: ["psychedelic-vision-study"],
   },
   {
      id: "software-systems",
      name: "Software systems",
      field: "APIs and applications",
      approach:
         "I put the rules where they can't be skipped, like a stock change and its history in one transaction.",
      projects: ["distribution-network", "disky", "inspect-workflow", "ledger"],
   },
   {
      id: "product-engineering",
      name: "Product engineering",
      field: "Usability and performance",
      approach:
         "I build for the person using it, and measure before calling something faster or easier.",
      projects: [
         "distribution-network",
         "sujood",
         "taskbench",
         "spicetify",
         "trashy-apocalypse",
         "portfolio",
      ],
   },
];
