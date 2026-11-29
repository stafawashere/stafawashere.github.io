import { routeInfo } from "../data/site";
import { normalisePath, pageName } from "./seo";

export interface Crumb {
   label: string;
   href?: string | undefined;
}

function ancestorPaths(path: string): string[] {
   const segments = path.split("/").filter(Boolean);

   return segments.map((_, index) => `/${segments.slice(0, index).join("/")}`);
}

export function trailFor(pathname: string, currentLabel?: string): Crumb[] {
   const path = normalisePath(pathname);
   const ancestors = ancestorPaths(path).map((ancestor) => {
      const route = routeInfo(ancestor);

      return { label: route.navLabel ?? pageName(route.title), href: route.path };
   });
   const current = routeInfo(path);

   return [...ancestors, { label: currentLabel ?? current.navLabel ?? pageName(current.title) }];
}
