export type SiteContact = "live" | "none";

export interface WorkflowStage {
   index: string;
   name: string;
   does: string;
   contact: SiteContact;
}

export const webappReWorkflow = {
   source: "README.md and plugin/skills/*/SKILL.md",
   stages: [
      {
         index: "01",
         name: "reverse",
         does: "Finds and verifies the request behind one goal",
         contact: "live",
      },
      {
         index: "02",
         name: "scope",
         does: "Walks the site read-only and lists what it can do",
         contact: "live",
      },
      {
         index: "03",
         name: "plan",
         does: "Designs the commands, schemas and build order",
         contact: "none",
      },
      {
         index: "04",
         name: "engineer",
         does: "Builds the program and plugin, checks each command live",
         contact: "live",
      },
      {
         index: "05",
         name: "optimize",
         does: "Audits, then applies only the findings you accept",
         contact: "live",
      },
      {
         index: "06",
         name: "integrate-menu",
         does: "Gives the site plugin a self-syncing menu",
         contact: "none",
      },
      {
         index: "07",
         name: "upgrade",
         does: "Reruns only the stages an older build is missing",
         contact: "live",
      },
   ] satisfies WorkflowStage[],
   site: "The signed-in site",
   reads: "Reads, paced",
   writes: "Data-changing calls",
   gate: "Wait here for your approval, one call at a time",
   noRequests: "No requests to the site",
   pacing: "One request at a time, at least 3\u00a0s apart. A 429 stops the whole client.",
   terms: "Use it on accounts you own, and read the site's terms first.",
};

export interface ScorePart {
   key: string;
   name: string;
   production: number;
   fitted: number;
}

export const shhhnycModel = {
   weightsFile: "api/app/scoring/scoring_weights.json",
   fitScript: "api/scripts/fit_scoring_weights.py",
   baselineFile: "api/app/scoring/composite.py",
   baselineJob: "api/app/jobs/tasks.py",
   baseline: {
      radiusMeters: 300,
      windowDays: 60,
      priorWeeks: 4,
      formula: "(n_weeks × observed + 4 × borough prior) / (n_weeks + 4)",
   },
   fit: {
      method: "Non-negative least squares against the DEP noise level",
      venues: 21,
      r2: 0.2826,
      spearman: 0.5518,
   },
   parts: [
      { key: "s", name: "Venue", production: 1, fitted: 0 },
      { key: "t", name: "Time of day", production: 1, fitted: 0 },
      { key: "r", name: "Live disruptions", production: 1, fitted: 4.686 },
      { key: "tp", name: "Street traffic", production: 1, fitted: 0 },
   ] satisfies ScorePart[],
   sources: [
      "NYC Open Data",
      "NY State Open Data",
      "MTA GTFS and GTFS-realtime",
      "TomTom",
      "BestTime",
      "Google Places",
      "OpenWeather",
   ],
};
