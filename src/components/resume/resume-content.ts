import { profile } from "@/data/profile";
import { siteUrl } from "@/data/site";

export const resumeCopy = {
   kicker: "Resume",
   lede: "The same record as the PDF, with links to the work behind each line.",
   download: {
      label: "Download PDF",
      href: profile.resumePath,
      filename: "Mahfuj-Mustafa-Resume.pdf",
   },
   print: "Print",
   evidenceLabel: "Evidence",
   contactsLabel: "Contact",
   crumbs: [{ label: "Index", href: "/" }, { label: "Resume" }],
};

export function displayUrl(href: string): string {
   const absolute = href.startsWith("/") ? `${siteUrl}${href}` : href;

   return absolute
      .replace(/^https?:\/\//, "")
      .replace(/^mailto:/, "")
      .replace(/^www\./, "")
      .replace(/\/$/, "");
}

export function plainPeriod(period: string): string {
   return period.split(" · ")[0] ?? period;
}
