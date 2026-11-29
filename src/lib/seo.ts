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
] as const;

export const legacyAnchors: Record<string, string> = {
   research: "/research/psychedelic-model",
   security: "/work/allusion",
   projects: "/work",
   experience: "/about#experience",
   education: "/about#education",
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

export function fullTitle(title: string | undefined): string {
   if (!title) {
      return siteName;
   }

   const suffix = ` · ${siteName}`;
   const alreadyBranded = title === siteName || title.endsWith(suffix);

   return alreadyBranded ? title : `${title}${suffix}`;
}

export const indexableRoutes = routes.filter((route) => route.path !== "/404");
