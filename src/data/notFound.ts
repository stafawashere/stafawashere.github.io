import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { navItems } from "@/data/site";

const descriptions: Record<string, string> = {
   "/": "Who I am, a few projects and how to reach me.",
   "/work": `All ${projects.length} projects, with code and write-ups.`,
   "/research": "My perception study, its preprint and the data behind it.",
   "/about": "How I think, what I do and what I do outside of code.",
};

export const notFound = {
   status: "404",
   statusLabel: "Page not found",
   title: "This trace ends here",
   lede: "There is no page at this address. The link may point to the old version of the site, or the address has a typo.",
   routesLabel: "Pages that exist",
   destinations: navItems
      .filter((item) => item.href in descriptions)
      .map((item) => ({
         label: item.label,
         href: item.href,
         description: descriptions[item.href] ?? "",
      })),
   contact: `If you expected something here, tell me at ${profile.email}.`,
   email: profile.email,
};
