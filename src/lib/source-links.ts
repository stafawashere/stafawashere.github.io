import { allusion } from "../data/security";

const unlinkedSources = new Set(allusion.linkSource ? [] : ["allusion"]);

export function sourceIsLinkable(projectSlug: string): boolean {
   return !unlinkedSources.has(projectSlug);
}
