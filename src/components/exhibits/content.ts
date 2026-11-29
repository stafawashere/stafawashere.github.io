export const archivePage = {
   title: "Work",
   kicker: "Engineering archive",
   heading: "Selected work.",
   lede: "Research, security, systems, products and the tools I built along the way. Each exhibit is made from the project itself: its screenshots, its recorded frames or the order its code runs in.",
   allLabel: "All",
   filterLabel: "Filter by capability",
   viewLabel: "View",
   views: [
      { value: "exhibition", label: "Exhibition" },
      { value: "index", label: "Technical index" },
   ],
   resultLabel: (count: number, total: number) =>
      count === total ? `Showing all ${total} projects` : `Showing ${count} of ${total} projects`,
   indexCaption: "Every project with its discipline, my role, stack, period and links.",
   indexColumns: {
      project: "Project",
      discipline: "Discipline",
      role: "Role",
      stack: "Stack",
      period: "Period",
      links: "Links",
   },
   teamLabel: "Team",
};

export const exhibitLabels = {
   research: {
      caption:
         "Measured pixel error for all 40 recorded frames of seed 0, with seeds 1 and 2 in grey, and the recorded frames at baseline, peak and return.",
      plotLabel: "Pixel error against frame 00",
      threshold: "Return threshold",
      pinned: ["Baseline", "Peak", "Return"],
   },
   allusion: {
      caption: "The six findings as claims the client made. Each decision now sits on the server.",
      client: "Client",
      server: "Server",
      boundary: "Trust boundary",
      claimsLabel: "What the client claimed",
      decidedBy: "Now decided by the server",
   },
   disky: {
      caption:
         "The Gateway connection in the order Disky's client.py runs it, IDENTIFY before HELLO included.",
      client: "Disky",
      gateway: "Gateway",
      sequenceLabel: "The connection as Disky runs it",
      local: "local",
      opcode: "op",
   },
   distribution: {
      caption:
         "Recent stock movements from the admin dashboard (seeded sample data) beside the steps of one stock change.",
      crop: "Recent stock movements on the admin dashboard, seeded sample data",
      outside: "Checked first",
      inside: "One transaction",
   },
   trashy: {
      caption: "The level map at native pixel scale, with two details enlarged.",
      sheet: "Production sheet",
      level: "Level map",
      details: ["Drain", "Valve"],
      engine: "Engine",
      period: "Period",
   },
   spicetify: {
      caption: "The album-coloured theme the extensions apply, beside what changed in the code.",
      before: "Before",
      after: "After",
      merged: "one file on a shared core",
      separate: "separate scripts",
      core: "One CPU core",
   },
   inspect: {
      caption: "Two crops of one screenshot: the list of agent runs and the transcript it opens.",
      runs: "Agent runs",
      transcript: "Transcript",
   },
   webappRe: {
      caption: "The plugin's stages on one line, and the gate that data-changing calls wait at.",
   },
   sujood: {
      caption: "The eight positions of salah in order, as the site draws them.",
      sequence: "The positions in order",
   },
   taskbench: {
      caption: "From a committed task file to a shell command, one click in the sidebar.",
      file: "Task file",
      sidebar: "Explorer sidebar",
      run: "Shell",
   },
   ledger: {
      caption: "The bot's record book: what it tracks, and the files that hold its commands.",
      columns: ["Balance", "Who owes what", "Stock left"],
      history: "History",
   },
   portfolio: {
      caption: "Parts of this site's identity system, rendered from its live tokens.",
      palette: "Pigments",
      type: "Families",
      chamfer: "Chamfer",
      specimen: "Aa",
      families: [
         { name: "Inter Tight", token: "sans" },
         { name: "Instrument Serif", token: "serif" },
         { name: "Geist Mono", token: "mono" },
      ],
   },
};
