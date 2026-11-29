import type { Competency, CompetencyProof } from "./types";

const repositories: Record<string, { repository: string; branch: string }> = {
   "psychedelic-vision-study": { repository: "psychedelic-vision-study", branch: "main" },
   disky: { repository: "Disky", branch: "main" },
   "distribution-network": { repository: "dms", branch: "main" },
   shhhnyc: { repository: "shhhNYC", branch: "main" },
   "trashy-apocalypse": { repository: "trashy-apocalypse", branch: "main" },
   spicetify: { repository: "spicetify-release", branch: "main" },
   "inspect-workflow": { repository: "inspectworkflow", branch: "main" },
   "webapp-re": { repository: "webapp-re", branch: "main" },
   sujood: { repository: "sujood.online", branch: "main" },
   portfolio: { repository: "stafawashere.github.io", branch: "main" },
};

function proof(project: string, file: string, shows: string): CompetencyProof {
   const source = repositories[project];

   if (!source) {
      throw new Error(`No repository for ${project}`);
   }

   return {
      project,
      file,
      href: `https://github.com/stafawashere/${source.repository}/blob/${source.branch}/${file}`,
      shows,
   };
}

export const competencies: Competency[] = [
   {
      id: "python",
      name: "Python",
      group: "language",
      proofs: [
         proof("disky", "client.py", "Async WebSocket session, heartbeat loop and REST calls"),
         proof(
            "psychedelic-vision-study",
            "src/core/dose.py",
            "The dose schedule behind every frame",
         ),
         proof("inspect-workflow", "server.py", "A threaded HTTP server with server-sent events"),
         proof("trashy-apocalypse", "game.py", "The game window and scene setup"),
         proof(
            "shhhnyc",
            "api/app/scoring/composite.py",
            "The quiet score and its Gamma-Poisson complaint baseline",
         ),
         proof(
            "webapp-re",
            "plugin/scripts/cdp_capture.py",
            "Network capture over the DevTools protocol",
         ),
      ],
   },
   {
      id: "typescript",
      name: "TypeScript",
      group: "language",
      proofs: [
         proof(
            "distribution-network",
            "src/lib/services/inventory.service.ts",
            "Typed service layer",
         ),
         proof("portfolio", "src/data/projects.ts", "The typed content model behind this site"),
         proof(
            "shhhnyc",
            "web/components/Venue/ScoreBreakdown.tsx",
            "The quiet score card on a venue page",
         ),
      ],
   },
   {
      id: "javascript",
      name: "JavaScript",
      group: "language",
      proofs: [
         proof("spicetify", "extensions/arsked.js", "One shared core for twelve client extensions"),
         proof("sujood", "scripts/build.js", "Static build for seven languages"),
      ],
   },
   {
      id: "sql",
      name: "SQL",
      group: "language",
      proofs: [
         proof(
            "distribution-network",
            "prisma/migrations/20260325051945_init/migration.sql",
            "The initial PostgreSQL schema",
         ),
      ],
   },
   {
      id: "websockets",
      name: "WebSockets",
      group: "practice",
      proofs: [
         proof("disky", "client.py", "A raw Discord Gateway connection"),
         proof("webapp-re", "plugin/scripts/cdp_capture.py", "A DevTools protocol socket"),
      ],
   },
   {
      id: "rest-apis",
      name: "REST APIs",
      group: "practice",
      proofs: [
         proof("disky", "client.py", "Message, pin and reaction endpoints over plain HTTP"),
         proof(
            "distribution-network",
            "src/app/api/reseller/sales/route.ts",
            "Role-checked API routes",
         ),
         proof(
            "shhhnyc",
            "api/app/routes/venues.py",
            "Venue, score and hourly endpoints in FastAPI",
         ),
      ],
   },
   {
      id: "reverse-engineering",
      name: "Reverse engineering",
      group: "practice",
      proofs: [
         proof("webapp-re", "README.md", "Finding the private API behind a web app"),
         proof("spicetify", "README.md", "Fixing Spotify's changing layout from the outside"),
         proof(
            "disky",
            "utility.py",
            "Build number and client properties the official client sends",
         ),
      ],
   },
   {
      id: "statistical-modelling",
      name: "Statistical modelling",
      group: "practice",
      proofs: [
         proof(
            "shhhnyc",
            "api/scripts/fit_scoring_weights.py",
            "A non-negative least-squares weight fit, kept out of production",
         ),
      ],
   },
   {
      id: "pytorch",
      name: "PyTorch",
      group: "tool",
      proofs: [
         proof(
            "psychedelic-vision-study",
            "src/render/hooks.py",
            "Forward hooks that apply gain inside the U-Net",
         ),
      ],
   },
   {
      id: "stable-diffusion",
      name: "Stable Diffusion",
      group: "tool",
      proofs: [
         proof(
            "psychedelic-vision-study",
            "src/render/engine.py",
            "Latent blending and the denoising loop",
         ),
      ],
   },
   {
      id: "image-analysis",
      name: "Image analysis",
      group: "practice",
      proofs: [
         proof(
            "psychedelic-vision-study",
            "src/measure/metrics.py",
            "Spectral, symmetry and fine-detail scores",
         ),
      ],
   },
   {
      id: "nextjs",
      name: "Next.js and React",
      group: "tool",
      proofs: [
         proof(
            "distribution-network",
            "src/middleware.ts",
            "Role-based routing between two portals",
         ),
         proof(
            "shhhnyc",
            "web/components/Map/MapView.tsx",
            "The Mapbox map with its traffic and subway layers",
         ),
      ],
   },
   {
      id: "prisma",
      name: "Prisma",
      group: "tool",
      proofs: [
         proof(
            "distribution-network",
            "src/lib/services/inventory.service.ts",
            "Stock and its history in one transaction",
         ),
      ],
   },
   {
      id: "postgresql",
      name: "PostgreSQL",
      group: "tool",
      proofs: [
         proof("distribution-network", "prisma/schema.prisma", "The data model"),
         proof("shhhnyc", "api/app/models/venue.py", "PostGIS geography points for every venue"),
      ],
   },
   {
      id: "tailwind",
      name: "Tailwind CSS",
      group: "tool",
      proofs: [proof("distribution-network", "src/app/globals.css", "Styling for both portals")],
   },
   {
      id: "astro",
      name: "Astro",
      group: "tool",
      proofs: [proof("portfolio", "astro.config.mjs", "This site")],
   },
   {
      id: "devtools-protocol",
      name: "Chrome DevTools Protocol",
      group: "tool",
      proofs: [
         proof("spicetify", "tools/cdp.mjs", "Running code inside the live Spotify window"),
         proof("webapp-re", "plugin/scripts/cdp_capture.py", "Capturing raw request headers"),
      ],
   },
   {
      id: "shell",
      name: "Bash",
      group: "language",
      proofs: [
         proof("spicetify", "tools/autoheal.sh", "Re-applying the mods after Spotify updates"),
      ],
   },
   {
      id: "discord",
      name: "Discord API",
      group: "tool",
      proofs: [proof("disky", "objects.py", "57 Gateway event types")],
   },
   {
      id: "arcade",
      name: "Python Arcade",
      group: "tool",
      proofs: [proof("trashy-apocalypse", "scenes/gameplay.py", "The gameplay scene")],
   },
];

export function competenciesForProject(slug: string): Competency[] {
   return competencies.filter((competency) =>
      competency.proofs.some((entry) => entry.project === slug),
   );
}
