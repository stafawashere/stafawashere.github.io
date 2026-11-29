import {
   chromeCopy,
   primaryDestinations,
   resumeDestination,
   type NavDestination,
} from "@/data/site";

export interface NavItem {
   label: string;
   href: string;
   match: (path: string) => boolean;
}

function normalise(path: string) {
   const withoutExtension = path.replace(/\.html$/, "").replace(/\/index$/, "/");
   const withoutTrailing = withoutExtension.length > 1 ? withoutExtension.replace(/\/$/, "") : "/";

   return withoutTrailing || "/";
}

function sectionMatcher(prefix: string) {
   return (path: string) => {
      const current = normalise(path);
      const isHome = prefix === "/";

      if (isHome) {
         return current === "/";
      }

      return current === prefix || current.startsWith(`${prefix}/`);
   };
}

function toNavItem(destination: NavDestination): NavItem {
   const section = destination.section;
   const match = section ? sectionMatcher(section) : () => false;

   return { label: destination.label, href: destination.href, match };
}

export const primaryNav: NavItem[] = primaryDestinations.map(toNavItem);

export const resumeNav: NavItem = toNavItem(resumeDestination);

export const footerNav: NavItem[] = [
   ...primaryNav.filter((item) => item.href !== chromeCopy.contactHref),
   resumeNav,
   {
      label: chromeCopy.identitySystemLabel,
      href: "/system",
      match: sectionMatcher("/system"),
   },
];

export function currentItem(items: NavItem[], path: string) {
   return items.find((item) => item.match(path));
}
