import type { RouteInfo } from "./types";

export const siteName = "Mahfuj Mustafa";
export const siteUrl = "https://mahfujmustafa.dev";
export const homeTitle = "Mahfuj Mustafa · Student researcher and developer, New York";

export const routes: RouteInfo[] = [
   {
      path: "/",
      navLabel: "Home",
      title: "Mahfuj Mustafa",
      description:
         "Mahfuj Mustafa is a New York high school researcher and developer working on network protocols, game security and computational experiments on perception.",
      ogImageAlt:
         "Card with the name Mahfuj Mustafa, the line I take systems apart to see how they work, and his portrait.",
   },
   {
      path: "/work",
      navLabel: "Work",
      title: "Work · Mahfuj Mustafa",
      description:
         "Eleven projects by Mahfuj Mustafa, from security research and a New York noise-data pipeline to a full-stack inventory app and a diffusion-model study.",
      ogImageAlt: "Card titled Work, with the eleven projects listed beside their disciplines.",
   },
   {
      path: "/work/allusion",
      title: "Allusion, a Roblox game security case study · Mahfuj Mustafa",
      description:
         "Mahfuj Mustafa found six places where Rivals, a Roblox shooter, trusted the player's machine. All six were reported and patched before publication.",
      datePublished: "2026-11-29",
      ogImageAlt:
         "Card titled Where trust breaks, with the six Allusion findings split between the client and the server.",
   },
   {
      path: "/work/disky",
      title: "Disky, a network protocol case study · Mahfuj Mustafa",
      description:
         "How Disky, a Python client by Mahfuj Mustafa, connects to Discord's Gateway over a raw WebSocket: identify, heartbeat, dispatch and reconnect.",
      datePublished: "2026-11-29",
      ogImageAlt:
         "Card titled How Disky talks to Discord's Gateway, with the Gateway opcodes Disky handles and their direction.",
   },
   {
      path: "/work/distribution-network",
      title: "Distribution Network, a full-stack case study · Mahfuj Mustafa",
      description:
         "A distributor and reseller app by Mahfuj Mustafa, where every stock change and its history are written in one database transaction.",
      datePublished: "2026-11-29",
      ogImageAlt:
         "Card for the Distribution Network case study, with a screenshot of the distributor dashboard.",
   },
   {
      path: "/research",
      navLabel: "Research",
      title: "Research · Mahfuj Mustafa",
      description:
         "Independent student research by Mahfuj Mustafa: methods, materials, a published preprint and the questions it leaves open.",
      ogImageAlt:
         "Card titled Research, with the preprint title, its DOI and the questions the research asks.",
   },
   {
      path: "/research/psychedelic-model",
      title: "Can a forest road turn into organized geometry and come back? · Mahfuj Mustafa",
      description:
         "Mahfuj Mustafa tests whether brain-inspired changes to photo weight, caption guidance, gain, and feedback in Stable Diffusion 1.5 can produce organized geometry.",
      ogImageAlt:
         "Card with the study question and three frames from seed 0: the photo, the dose peak and the last frame.",
   },
   {
      path: "/about",
      navLabel: "About",
      title: "About · Mahfuj Mustafa",
      description:
         "About Mahfuj Mustafa, a student researcher and developer in New York: how he thinks, what he has built, his experience and his work outside software.",
      ogImageAlt:
         "Card with a portrait and the line I want to know why things work, then build on that.",
   },
   {
      path: "/resume",
      navLabel: "Résumé",
      title: "Resume · Mahfuj Mustafa",
      description:
         "Resume of Mahfuj Mustafa: experience, research, selected projects, service, education and skills.",
      ogImageAlt: "Card titled Resume, with an outline of the resume page beside it.",
   },
   {
      path: "/system",
      title: "Identity system · Mahfuj Mustafa",
      description:
         "The mark, pigments, type, materials and signature interactions behind mahfujmustafa.dev.",
      ogImageAlt: "Card titled Identity system, with the ten pigment swatches and their names.",
   },
   {
      path: "/system/reference",
      navLabel: "Specification",
      title: "Design specification · Mahfuj Mustafa",
      description:
         "The full design specification for mahfujmustafa.dev: tokens, measured contrast, materials, motion and every component state.",
      ogImageAlt: "Card titled Design specification, with the ten pigment values listed as tokens.",
   },
   {
      path: "/404",
      title: "Page not found · Mahfuj Mustafa",
      description: "This page does not exist on mahfujmustafa.dev.",
      ogImageAlt:
         "Card reading 404 Page not found, This trace ends here, with links to Home, Work, Research and About.",
   },
];

export const chromeCopy = {
   skipLink: "Skip to content",
   primaryNavLabel: "Primary",
   panelNavLabel: "Site",
   footerNavLabel: "Footer",
   homeLinkSuffix: "home",
   resumeLabel: "Résumé",
   resumePdfLabel: "Download PDF",
   contactLabel: "Contact",
   contactHref: "/#contact",
   identitySystemLabel: "Identity system",
   menuFallbackLabel: "Site navigation",
   menuOpenLabel: "Open navigation",
   menuCloseLabel: "Close navigation",
   newTabSuffix: " (opens in a new tab)",
   copyFailed: "Copy failed, select the text instead",
   copyFailedShort: "Not copied",
   copiedSuffix: "copied to clipboard",
};

export interface NavDestination {
   label: string;
   href: string;
   section?: string;
}

export const primaryDestinations: NavDestination[] = [
   { label: "Home", href: "/", section: "/" },
   { label: "Work", href: "/work", section: "/work" },
   { label: "Research", href: "/research", section: "/research" },
   { label: "About", href: "/about", section: "/about" },
   { label: chromeCopy.contactLabel, href: chromeCopy.contactHref },
];

export const resumeDestination: NavDestination = {
   label: chromeCopy.resumeLabel,
   href: "/resume",
   section: "/resume",
};

export const navItems = routes
   .filter((route) => route.navLabel !== undefined)
   .map((route) => ({ label: route.navLabel ?? "", href: route.path }));

export function routeInfo(path: string): RouteInfo {
   const match = routes.find((route) => route.path === path);

   if (!match) {
      throw new Error(`No route info for ${path}`);
   }

   return match;
}
