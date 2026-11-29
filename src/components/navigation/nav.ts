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

      return current === prefix || current.startsWith(`${prefix}/`);
   };
}

export const primaryNav: NavItem[] = [
   { label: "Index", href: "/", match: (path) => normalise(path) === "/" },
   { label: "Work", href: "/work", match: sectionMatcher("/work") },
   { label: "Research", href: "/research", match: sectionMatcher("/research") },
   { label: "About", href: "/about", match: sectionMatcher("/about") },
];

export const resumeNav: NavItem = {
   label: "Resume",
   href: "/resume",
   match: sectionMatcher("/resume"),
};

export const footerNav: NavItem[] = [
   ...primaryNav,
   resumeNav,
   { label: "Identity system", href: "/system", match: sectionMatcher("/system") },
];

export function currentItem(items: NavItem[], path: string) {
   return items.find((item) => item.match(path));
}
