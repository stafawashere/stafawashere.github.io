import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { navItems } from "@/data/site";

const descriptions: Record<string, string> = {
   "/": "Who I am, a few projects and how to reach me.",
   "/work": `All ${projects.length} projects, with code and write-ups.`,
   "/research": "My perception study, its preprint and the data behind it.",
   "/about": "How I got into this, what I do outside of code, and school.",
   "/resume": "My resume, with links to the work behind each line, also as a PDF.",
};

export const notFound = {
   status: "404",
   statusLabel: "Page not found",
   title: "This page isn’t here",
   lede: "The link may point to the old version of the site, or the address has a typo. Everything that exists is one of these:",
   destinations: navItems.map((item) => ({
      label: item.label,
      href: item.href,
      description: descriptions[item.href] ?? "",
   })),
   contact: `If you expected something here, tell me at ${profile.email}.`,
   email: profile.email,
};
