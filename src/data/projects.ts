import peakFrame from "@/assets/research/seed-0/13.webp";
import distributionShot from "@/assets/images/projects/distribution-network.webp";
import inspectShot from "@/assets/images/projects/inspect-workflow.webp";
import spicetifyShot from "@/assets/images/projects/spicetify.webp";
import trashyShot from "@/assets/images/projects/trashy-apocalypse.webp";
import webappReBanner from "@/assets/images/projects/webapp-re.webp";
import type { Capability, CapabilityInfo, LegacyProjectEntry, Project, Tier } from "./types";

export const RESEARCH_PATH = "/research/psychedelic-model";

const github = (repository: string) => `https://github.com/stafawashere/${repository}`;

export const capabilities: CapabilityInfo[] = [
   {
      id: "research",
      label: "Research",
      description: "Experiments with a question, fixed thresholds and published results.",
   },
   {
      id: "security",
      label: "Security",
      description: "Finding where a system trusts the wrong side, and reporting the fix.",
   },
   {
      id: "systems",
      label: "Systems",
      description: "Protocols, data integrity and the parts other code depends on.",
   },
   {
      id: "products",
      label: "Products",
      description: "Things people use directly: apps, games and sites.",
   },
   {
      id: "tooling",
      label: "Tooling",
      description: "Tools I built for my own workflow and published.",
   },
];

export const projects: Project[] = [
   {
      id: "PRJ-01",
      slug: "psychedelic-vision-study",
      name: "Psychedelic Vision Study",
      tier: "flagship",
      capabilities: ["research"],
      discipline: "Computational research",
      kind: "ML research",
      summary:
         "I changed how a frozen Stable Diffusion 1.5 model weighs a forest-road photo, its caption and its own previous frame, then measured whether organized geometry appeared and whether the road came back.",
      role: "Designed the question, the five controls and the pass/fail thresholds, wrote the implementation and the measurements, ran every experiment and wrote the paper. I used AI tools for coding, research assistance and drafting, as the paper states.",
      period: "Jun 2026–present",
      start: "2026-06",
      stack: ["Python", "PyTorch", "Stable Diffusion 1.5", "diffusers", "NumPy"],
      evidence: [
         { label: "Recorded runs", value: "3 seeds, 40 frames each" },
         { label: "Return test", value: "Passed at all 3 seeds" },
         { label: "Mean final pixel error", value: "0.0277" },
         { label: "Pre-set checks passed", value: "2 of 6" },
         { label: "Preprint", value: "Zenodo, Nov 2026" },
      ],
      links: [
         { label: "Interactive study", href: RESEARCH_PATH, kind: "case-study" },
         { label: "Preprint", href: "https://doi.org/10.5281/zenodo.24592604", kind: "paper" },
         { label: "Source and data", href: github("psychedelic-vision-study"), kind: "source" },
      ],
      url: RESEARCH_PATH,
      caseStudy: RESEARCH_PATH,
      image: {
         src: peakFrame,
         alt: "Seed 0 at frame 13, the dose peak: the forest road has turned into repeating dark patches.",
      },
      concept:
         "Flagship research exhibit: the question first, the real recorded frames at baseline, peak and return, then the finding (proposal sections 13 and 23).",
   },
   {
      id: "PRJ-02",
      slug: "allusion",
      name: "Allusion",
      tier: "flagship",
      capabilities: ["security", "research"],
      discipline: "Security",
      kind: "Security research",
      summary:
         "Client-side security research on Rivals, a competitive Roblox shooter, that found six places where the server trusted the player's machine.",
      role: "Did the research alone, wrote a server-side fix for each finding and reported all six to the Rivals developers.",
      period: "Jul 2025–Mar 2026",
      start: "2025-07",
      stack: ["Lua (Roblox)"],
      evidence: [
         { label: "Findings reported", value: "6" },
         { label: "Patched before publication", value: "6 of 6" },
         { label: "Time", value: "About 10 hrs/week" },
      ],
      links: [{ label: "Case study", href: "/work/allusion", kind: "case-study" }],
      url: "/work/allusion",
      caseStudy: "/work/allusion",
      concept:
         "Where trust breaks: the page itself draws the client and server on either side of a trust boundary, and each finding moves a decision across it (proposal section 19).",
   },
   {
      id: "PRJ-03",
      slug: "distribution-network",
      name: "Distribution Network",
      tier: "selected",
      capabilities: ["products", "systems"],
      discipline: "Full-stack",
      kind: "Full-stack app",
      summary:
         "A web app where a distributor manages products, stock and sales, and each reseller gets a portal that only shows their own stock and sales.",
      role: "Built the app end to end: schema, services, API routes, both portals and the deployment.",
      period: "Mar–Apr 2026",
      start: "2026-03",
      stack: [
         "Next.js 16",
         "React 19",
         "TypeScript",
         "Prisma 7",
         "PostgreSQL",
         "NextAuth v5",
         "Tailwind CSS 4",
      ],
      evidence: [
         { label: "Portals", value: "2, distributor and reseller" },
         { label: "Stock movement types", value: "IN, OUT, ADJUSTMENT" },
         { label: "Database migrations", value: "6" },
      ],
      links: [
         { label: "Case study", href: "/work/distribution-network", kind: "case-study" },
         { label: "Source", href: github("dms"), kind: "source" },
         { label: "Live (login required)", href: "https://dms.mahfujmustafa.dev", kind: "live" },
      ],
      url: "/work/distribution-network",
      caseStudy: "/work/distribution-network",
      image: {
         src: distributionShot,
         alt: "Distribution Network admin dashboard with seeded sample data: revenue, profit, product and reseller counts, low stock alerts, top products and resellers, recent sales and recent stock movements.",
      },
      concept: "A transaction integrity and system architecture exhibit (proposal section 14).",
   },
   {
      id: "PRJ-04",
      slug: "shhhnyc",
      name: "shhhNYC",
      tier: "selected",
      capabilities: ["systems", "research"],
      discipline: "Civic data",
      kind: "Data pipeline and map",
      summary:
         "A map of New York cafes and workspaces that estimates how loud each one is at a given hour from 311 complaints, transit and traffic feeds, foot-traffic forecasts and review text.",
      role: "Wrote the backend, the scoring model, the scheduled data jobs and the map front end.",
      period: "Apr 2026",
      start: "2026-04",
      stack: [
         "Python",
         "FastAPI",
         "SQLAlchemy and GeoAlchemy2",
         "PostgreSQL with PostGIS",
         "Alembic",
         "Celery and Redis",
         "httpx",
         "gtfs-realtime-bindings",
         "sentence-transformers",
         "Next.js 16",
         "React 19",
         "TypeScript",
         "Mapbox GL",
      ],
      evidence: [
         { label: "Complaint baseline", value: "Gamma-Poisson, borough prior worth 4 weeks" },
         { label: "Weight fit on 21 venues", value: "R² 0.28, so equal weights stayed" },
         { label: "External data sources", value: "7, on scheduled jobs" },
      ],
      links: [{ label: "Source", href: github("shhhNYC"), kind: "source" }],
      url: github("shhhNYC"),
      concept:
         "A block-level map of venue quiet scores beside one venue's four score parts, with the weight fit that collapsed onto the live term shown as the note on what did not work.",
   },
   {
      id: "PRJ-05",
      slug: "webapp-re",
      name: "webapp-re",
      tier: "selected",
      capabilities: ["tooling", "systems"],
      discipline: "Reverse engineering",
      kind: "Claude Code plugin",
      summary:
         "A Claude Code plugin that finds the private HTTP API behind a web app you are signed into and turns it into a small automation program and plugin. It is for accounts you own, and a site's terms come first.",
      role: "Designed and wrote the plugin and its seven stages, the tests and the worked Citymapper example.",
      period: "Oct 2026",
      start: "2026-10",
      stack: ["Python", "uv", "websockets", "Chrome DevTools Protocol", "Claude Code plugins"],
      evidence: [
         { label: "Stages", value: "7, from reverse to upgrade" },
         { label: "Data-changing calls", value: "Wait for the user's approval" },
         { label: "Pacing", value: "One at a time, at least 3 s apart, stops on a 429" },
         { label: "Tagged versions", value: "v2.0.0 to v2.2.0" },
      ],
      links: [{ label: "Source", href: github("webapp-re"), kind: "source" }],
      url: github("webapp-re"),
      image: {
         src: webappReBanner,
         alt: "The webapp-re banner: a slash mark beside the project name.",
      },
      concept: "A structured workflow and approval-boundary diagram (proposal section 14).",
   },
   {
      id: "PRJ-06",
      slug: "disky",
      name: "Disky",
      tier: "supporting",
      capabilities: ["systems", "tooling"],
      discipline: "Network protocols",
      kind: "Protocol study",
      summary:
         "A study of what the official Discord client sends over the Gateway, written as a small Python client that signs in as a user account. I wrote it to learn the protocol, and it is not meant to be run on a real account.",
      role: "Wrote the client, including the connection, heartbeat, reconnect handling and event parser.",
      period: "May 2024",
      start: "2024-05",
      stack: [
         "Python",
         "websockets",
         "requests",
         "asyncio",
         "beautifulsoup4",
         "colorama",
         "emoji",
         "zlib",
      ],
      evidence: [
         { label: "Gateway event types parsed", value: "57" },
         { label: "Gateway opcodes named in code", value: "6, plus dispatch" },
         { label: "Wrapper libraries used", value: "None" },
      ],
      links: [
         { label: "Case study", href: "/work/disky", kind: "case-study" },
         { label: "Source", href: github("Disky"), kind: "source" },
      ],
      url: "/work/disky",
      caseStudy: "/work/disky",
      concept: "An interactive protocol exchange instrument (proposal section 14).",
   },
   {
      id: "PRJ-07",
      slug: "trashy-apocalypse",
      name: "Trashy Apocalypse",
      tier: "supporting",
      capabilities: ["products"],
      discipline: "Game development",
      kind: "Game, team lead",
      summary:
         "A top-down zombie survival shooter made with Python's Arcade library, our school's entry at its annual arts event.",
      role: "Led the coding for the team: the scene system, combat, zombie spawning, audio and saved high scores.",
      team: "AP Computer Science Principles class team",
      period: "May–Jun 2026",
      start: "2026-05",
      stack: ["Python", "Arcade 3.3.3", "Pillow"],
      evidence: [
         { label: "Team", value: "AP CSP class team" },
         { label: "My part", value: "Led the coding" },
         { label: "Shown at", value: "School arts event" },
      ],
      links: [{ label: "Source", href: github("trashy-apocalypse"), kind: "source" }],
      url: github("trashy-apocalypse"),
      image: {
         src: trashyShot,
         alt: "Trashy Apocalypse level map: a top-down pixel-art wasteland with stone walls, pipes, crates and green sludge pouring from drains.",
      },
      concept: "A game-development production sheet with real artwork (proposal section 14).",
   },
   {
      id: "PRJ-08",
      slug: "spicetify",
      name: "Spicetify Extensions",
      tier: "supporting",
      capabilities: ["tooling", "products"],
      discipline: "Performance",
      kind: "Client mods",
      summary:
         "Extensions for the Spotify desktop app that I merged from twelve separate scripts into one file on a shared core, plus scripts that keep them applied after Spotify updates.",
      role: "Wrote the extensions, the shared core, the installer and the auto-repair script.",
      period: "Oct–Nov 2026",
      start: "2026-10",
      stack: ["JavaScript", "Bash", "Node.js", "Chrome DevTools Protocol"],
      evidence: [
         { label: "Extensions merged", value: "12 into one shared core" },
         { label: "Idle cost patched", value: "About 8% of a core" },
      ],
      links: [{ label: "Source", href: github("spicetify-release"), kind: "source" }],
      url: github("spicetify-release"),
      image: {
         src: spicetifyShot,
         alt: "Spotify desktop with the extensions: album-colored theme, a large cover and a library grid.",
      },
      concept: "A performance laboratory with before and after comparisons (proposal section 14).",
   },
   {
      id: "PRJ-09",
      slug: "inspect-workflow",
      name: "Inspect Workflow",
      tier: "supporting",
      capabilities: ["tooling"],
      discipline: "Developer tooling",
      kind: "Developer tool",
      summary:
         "A local viewer that reads Claude Code transcript logs as a conversation and follows runs while they are still being written.",
      role: "Wrote the server and the page.",
      period: "Aug 2026",
      start: "2026-08",
      stack: ["Python", "HTML", "JavaScript", "Server-sent events"],
      evidence: [
         { label: "Dependencies", value: "None beyond the Python standard library" },
         { label: "Live updates", value: "Rescans every second, pushed over SSE" },
      ],
      links: [{ label: "Source", href: github("inspectworkflow"), kind: "source" }],
      url: github("inspectworkflow"),
      image: {
         src: inspectShot,
         alt: "Inspect Workflow showing a Claude Code transcript as a readable conversation with a sidebar of agent runs.",
      },
      concept: "A live-transcript-inspired software exhibit (proposal section 14).",
   },
   {
      id: "PRJ-10",
      slug: "sujood",
      name: "Sujood",
      tier: "supporting",
      capabilities: ["products"],
      discipline: "Reference site",
      kind: "Reference site",
      summary:
         "A one-page guide to the positions of salah, with what to say in each one and audio to listen along.",
      role: "Built and maintain the site.",
      period: "Aug–Oct 2026",
      start: "2026-08",
      stack: ["JavaScript", "HTML", "CSS", "Node.js build script", "Service worker"],
      evidence: [
         { label: "Positions", value: "8, in order" },
         { label: "Languages", value: "7" },
         { label: "Works offline", value: "After the first visit" },
      ],
      links: [
         { label: "sujood.online", href: "https://sujood.online", kind: "live" },
         { label: "Source", href: github("sujood.online"), kind: "source" },
      ],
      url: "https://sujood.online",
      concept:
         "A quieter editorial treatment respecting the reference site's purpose (proposal section 14).",
   },
   {
      id: "PRJ-11",
      slug: "portfolio",
      name: "mahfujmustafa.dev",
      tier: "supporting",
      capabilities: ["products"],
      discipline: "Design system",
      kind: "This site",
      summary: "This site, with its own identity system documented at /system.",
      role: "Designed and built it.",
      period: "Jun 2026",
      start: "2026-06",
      stack: ["Astro", "TypeScript", "CSS"],
      evidence: [{ label: "Identity system", value: "Documented at /system" }],
      links: [
         { label: "Identity system", href: "/system", kind: "case-study" },
         { label: "Source", href: github("stafawashere.github.io"), kind: "source" },
      ],
      url: "/system",
      concept: "An industrial design specification and brand artifact (proposal section 14).",
   },
];

export function projectBySlug(slug: string): Project {
   const match = projects.find((project) => project.slug === slug);

   if (!match) {
      throw new Error(`Unknown project slug ${slug}`);
   }

   return match;
}

export function projectsByTier(tier: Tier): Project[] {
   return projects.filter((project) => project.tier === tier);
}

export function projectsByCapability(capability: Capability): Project[] {
   return projects.filter((project) => project.capabilities.includes(capability));
}

export function primaryCapability(project: Project): Capability {
   const [primary] = project.capabilities;

   if (!primary) {
      throw new Error(`${project.name} has no capability`);
   }

   return primary;
}

export const projectIndex: LegacyProjectEntry[] = projects.map((project) => ({
   ...project,
   tech: project.stack.slice(0, 4).join(" · "),
   date: project.period,
}));

export function projectById(id: string): LegacyProjectEntry {
   const match = projectIndex.find((project) => project.id === id);

   if (!match) {
      throw new Error(`Unknown project id ${id}`);
   }

   return match;
}
