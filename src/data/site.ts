import type { RouteInfo } from "./types";

export const siteName = "Mahfuj Mustafa";
export const siteUrl = "https://mahfujmustafa.dev";

export const routes: RouteInfo[] = [
   {
      path: "/",
      navLabel: "Index",
      title: "Mahfuj Mustafa",
      description:
         "Mahfuj Mustafa is a New York high school researcher and developer working on network protocols, game security and computational experiments on perception.",
   },
   {
      path: "/work",
      navLabel: "Work",
      title: "Work · Mahfuj Mustafa",
      description:
         "Eleven projects by Mahfuj Mustafa, from security research and a New York noise-data pipeline to a full-stack inventory app and a diffusion-model study.",
   },
   {
      path: "/work/allusion",
      title: "Allusion, a security case study · Mahfuj Mustafa",
      description:
         "Six places where a Roblox shooter trusted the player's machine, each reported with a server-side fix and patched before publication.",
   },
   {
      path: "/work/disky",
      title: "Disky, a protocol case study · Mahfuj Mustafa",
      description:
         "How Disky connects to Discord's Gateway over a raw WebSocket: identify, heartbeat, dispatch and reconnect, step by step from the real code.",
   },
   {
      path: "/work/distribution-network",
      title: "Distribution Network, a full-stack case study · Mahfuj Mustafa",
      description:
         "A distributor and reseller app where every stock change and its history are written in one database transaction.",
   },
   {
      path: "/research",
      navLabel: "Research",
      title: "Research · Mahfuj Mustafa",
      description:
         "Independent student research by Mahfuj Mustafa: methods, materials, a published preprint and the questions it leaves open.",
   },
   {
      path: "/research/psychedelic-model",
      title: "Can a forest road turn into organized geometry and come back? · Mahfuj Mustafa",
      description:
         "Mahfuj Mustafa tests whether brain-inspired changes to photo weight, caption guidance, gain, and feedback in Stable Diffusion 1.5 can produce organized geometry.",
   },
   {
      path: "/about",
      navLabel: "About",
      title: "About · Mahfuj Mustafa",
      description:
         "Mahfuj Mustafa's background, education, experience and the responsibilities outside of software.",
   },
   {
      path: "/resume",
      navLabel: "Resume",
      title: "Resume · Mahfuj Mustafa",
      description:
         "Resume of Mahfuj Mustafa: experience, research, selected projects, service, education and skills.",
   },
   {
      path: "/system",
      title: "Identity system · Mahfuj Mustafa",
      description:
         "The colors, type, logo and components behind mahfujmustafa.dev, with measured contrast.",
   },
   {
      path: "/404",
      title: "Page not found · Mahfuj Mustafa",
      description: "This page does not exist on mahfujmustafa.dev.",
   },
];

export const chromeCopy = {
   skipLink: "Skip to content",
   primaryNavLabel: "Primary",
   panelNavLabel: "Site",
   footerNavLabel: "Footer",
   resumeLabel: "Resume",
   contactLabel: "Contact",
   contactHref: "/#contact",
   menuFallbackLabel: "Site navigation",
   menuOpenLabel: "Open navigation",
   menuCloseLabel: "Close navigation",
   newTabSuffix: " (opens in a new tab)",
   copyFailed: "Copy failed, select the text instead",
   copiedSuffix: "copied to clipboard",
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
