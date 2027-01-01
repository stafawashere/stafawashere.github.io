import { routes, siteName, siteUrl } from "../data/site";
import type { RouteInfo } from "../data/types";

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const ogRoutes = [
   "/",
   "/work",
   "/work/allusion",
   "/work/disky",
   "/work/distribution-network",
   "/research",
   "/research/psychedelic-model",
   "/about",
   "/resume",
   "/system",
   "/system/reference",
   "/404",
] as const;

export const legacyAnchors: Record<string, string> = {
   research: "/research/psychedelic-model",
   security: "/work/allusion",
   projects: "/work",
   experience: "/about#experience",
   education: "/about#education",
};

export const movedPages: Record<string, string> = {
   "/projects/allusion": "/work/allusion",
   "/projects/psychedelic-model": "/research/psychedelic-model",
};

export function normalisePath(pathname: string): string {
   const withoutExtension = pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
   const isRoot = withoutExtension === "" || withoutExtension === "/";

   return isRoot ? "/" : withoutExtension.replace(/\/$/, "");
}

export function findRoute(pathname: string): RouteInfo | undefined {
   const path = normalisePath(pathname);

   return routes.find((route) => route.path === path);
}

export function absoluteUrl(path: string): string {
   return new URL(path, siteUrl).href;
}

export function ogImageName(path: string): string {
   return path === "/" ? "home" : path.slice(1).replaceAll("/", "-");
}

export function ogImageFor(pathname: string): string | undefined {
   const path = normalisePath(pathname);
   const hasImage = (ogRoutes as readonly string[]).includes(path);

   return hasImage ? `/og/${ogImageName(path)}.png` : undefined;
}

export function ogImageAltFor(pathname: string, fallback: string): string {
   return findRoute(pathname)?.ogImageAlt ?? fallback;
}

const titleSuffix = ` · ${siteName}`;

export function pageName(title: string): string {
   let name = title.trim();

   while (name.endsWith(titleSuffix)) {
      name = name.slice(0, -titleSuffix.length).trimEnd();
   }

   return name;
}

export function fullTitle(title: string | undefined): string {
   const name = title ? pageName(title) : "";
   const isSiteName = name === "" || name === siteName;

   return isSiteName ? siteName : `${name}${titleSuffix}`;
}

export const indexableRoutes = routes.filter((route) => route.path !== "/404");

// GitHub Pages cannot send a 301. Google treats an instant meta refresh as one:
// https://developers.google.com/search/docs/crawling-indexing/301-redirects
export function redirectPage(target: string): string {
   const title = fullTitle(findRoute(target)?.title);

   return `<!doctype html>
<html lang="en">
   <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <meta http-equiv="refresh" content="0; url=${target}">
      <link rel="canonical" href="${absoluteUrl(target)}">
   </head>
   <body>
      <p>This page moved to <a href="${target}">${absoluteUrl(target)}</a></p>
   </body>
</html>
`;
}
