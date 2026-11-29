import { profile } from "@/data/profile";
import { navItems, routeInfo } from "@/data/site";

export const notFound = {
   status: "404",
   statusLabel: "Page not found",
   title: "This page isn’t here.",
   lede: "The link may point to the old version of the site, or the address has a typo. Everything that exists is one of these:",
   destinations: navItems.map((item) => ({
      label: item.label,
      href: item.href,
      description: routeInfo(item.href).description,
   })),
   contact: `If you expected something here, tell me at ${profile.email}.`,
   email: profile.email,
};
