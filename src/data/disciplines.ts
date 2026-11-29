import type { Discipline } from "./types";

export const systemsCore = {
   name: "Systems",
   mapLabel: "Where each project sits",
   summary:
      "Most of my projects start the same way: I find out what a system does before I change it or build on it.",
};

export const disciplines: Discipline[] = [
   {
      id: "reverse-engineering",
      name: "Reverse engineering",
      field: "Security and protocols",
      approach:
         "I watch what a system really sends and accepts, and only then decide what it should trust.",
      projects: ["allusion", "webapp-re", "disky", "spicetify"],
   },
   {
      id: "perception",
      name: "Perception",
      field: "Computational research",
      approach:
         "I turn ideas about how we see into settings on an image model, and set pass and fail scores before I run it.",
      projects: ["psychedelic-vision-study"],
   },
   {
      id: "software-systems",
      name: "Software systems",
      field: "APIs and applications",
      approach:
         "I put the rules where they can't be skipped, like a stock change and its history in one transaction.",
      projects: ["distribution-network", "shhhnyc", "disky", "inspect-workflow"],
   },
   {
      id: "product-engineering",
      name: "Product engineering",
      field: "Usability and performance",
      approach:
         "I measure before I call something faster, like a version check in Spicetify's own wrapper that cost about 8% of a core while Spotify sat idle. My autoheal script patches it on every run.",
      projects: ["distribution-network", "sujood", "spicetify", "trashy-apocalypse", "portfolio"],
   },
];
