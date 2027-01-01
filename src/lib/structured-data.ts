import { competencies } from "../data/competencies";
import { education } from "../data/education";
import { contacts, hero, profile } from "../data/profile";
import { projectBySlug, projects } from "../data/projects";
import { citation } from "../data/research/study";
import { routeInfo, siteName, siteUrl } from "../data/site";
import { trailFor, type Crumb } from "./breadcrumbs";
import { absoluteUrl, ogImageFor, pageName } from "./seo";
import { sourceIsLinkable } from "./source-links";

type Node = Record<string, unknown>;

export type { Crumb };

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;
const studyPath = "/research/psychedelic-model";
const studyArticleId = `${absoluteUrl(studyPath)}#article`;

const personRef = { "@id": personId };

const languageByStackItem: Record<string, string> = {
   Python: "Python",
   TypeScript: "TypeScript",
   JavaScript: "JavaScript",
   PostgreSQL: "SQL",
   Bash: "Bash",
   HTML: "HTML",
   CSS: "CSS",
   "Lua (Roblox)": "Lua",
};

export function programmingLanguages(stack: string[]): string[] {
   const languages = stack
      .map((item) => languageByStackItem[item])
      .filter((language) => language !== undefined);

   return [...new Set(languages)];
}

function graph(...nodes: Node[]): Node {
   return { "@context": "https://schema.org", "@graph": nodes };
}

function pageImage(path: string): string | undefined {
   const image = ogImageFor(path);

   return image ? absoluteUrl(image) : undefined;
}

function webPage(type: string, path: string, extra: Node = {}): Node {
   const route = routeInfo(path);
   const image = pageImage(path);
   const page: Node = {
      "@type": type,
      "@id": `${absoluteUrl(path)}#page`,
      url: absoluteUrl(path),
      name: pageName(route.title),
      description: route.description,
      isPartOf: { "@id": websiteId },
      inLanguage: "en",
      ...extra,
   };

   if (image) {
      page["primaryImageOfPage"] = { "@type": "ImageObject", url: image, width: 1200, height: 630 };
   }

   return page;
}

export function personNode(): Node {
   const [city, region] = profile.location.split(",").map((part) => part.trim());
   const sameAs = contacts
      .filter((contact) => contact.href.startsWith("https://"))
      .map((contact) => contact.href);

   return {
      "@type": "Person",
      "@id": personId,
      name: profile.name,
      alternateName: profile.handle,
      givenName: profile.firstName,
      familyName: profile.lastName,
      url: siteUrl,
      image: absoluteUrl(profile.portraitPath),
      email: profile.email,
      jobTitle: hero.kicker,
      description: profile.description,
      address: { "@type": "PostalAddress", addressLocality: city, addressRegion: region },
      affiliation: education.map((school) => ({
         "@type": "EducationalOrganization",
         name: school.name,
      })),
      knowsAbout: competencies.map((competency) => competency.name),
      knowsLanguage: profile.languagesSpoken.map((language) => language.replace(/ \(.*\)$/, "")),
      identifier: {
         "@type": "PropertyValue",
         propertyID: "ORCID",
         value: profile.orcid,
      },
      sameAs,
   };
}

export function websiteNode(): Node {
   return {
      "@type": "WebSite",
      "@id": websiteId,
      url: siteUrl,
      name: siteName,
      description: profile.description,
      inLanguage: "en",
      author: personRef,
      publisher: personRef,
   };
}

export function breadcrumbNode(items: Crumb[], path: string): Node {
   return {
      "@type": "BreadcrumbList",
      "@id": `${absoluteUrl(path)}#breadcrumb`,
      itemListElement: items.map((item, index) => {
         const isLast = index === items.length - 1;
         const href = item.href ?? (isLast ? path : undefined);
         const element: Node = {
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
         };

         if (href) {
            element["item"] = absoluteUrl(href);
         }

         return element;
      }),
   };
}

function pageWithTrail(type: string, path: string, crumbs: Crumb[], extra: Node = {}): Node[] {
   const trail = breadcrumbNode(crumbs, path);
   const page = webPage(type, path, { breadcrumb: { "@id": trail["@id"] }, ...extra });

   return [page, trail];
}

export function homeStructuredData(): Node {
   return graph(
      websiteNode(),
      personNode(),
      webPage("ProfilePage", "/", { mainEntity: personRef }),
   );
}

export function aboutStructuredData(crumbs: Crumb[] = trailFor("/about")): Node {
   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("ProfilePage", "/about", crumbs, { mainEntity: personRef }),
   );
}

export function resumeStructuredData(crumbs: Crumb[] = trailFor("/resume")): Node {
   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("ProfilePage", "/resume", crumbs, { mainEntity: personRef }),
   );
}

export function systemStructuredData(path = "/system", crumbs: Crumb[] = trailFor(path)): Node {
   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("WebPage", path, crumbs, { author: personRef, about: personRef }),
   );
}

export function workStructuredData(crumbs: Crumb[] = trailFor("/work")): Node {
   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("CollectionPage", "/work", crumbs, {
         author: personRef,
         mainEntity: {
            "@type": "ItemList",
            numberOfItems: projects.length,
            itemListElement: projects.map((project, index) => ({
               "@type": "ListItem",
               position: index + 1,
               name: project.name,
               url: absoluteUrl(project.url),
            })),
         },
      }),
   );
}

function articleNode(isOnStudyPage: boolean): Node {
   const paper: Node = {
      "@type": "ScholarlyArticle",
      "@id": studyArticleId,
      headline: citation.title,
      name: citation.title,
      author: personRef,
      datePublished: citation.datePublished,
      version: citation.version,
      inLanguage: "en",
      keywords: citation.keywords,
      publisher: { "@type": "Organization", name: citation.publisher },
      identifier: {
         "@type": "PropertyValue",
         propertyID: "DOI",
         value: citation.doi,
         url: citation.doiUrl,
      },
      sameAs: [citation.doiUrl, citation.recordUrl],
      license: citation.paperLicense.url,
      url: absoluteUrl(studyPath),
      isBasedOn: {
         "@type": "SoftwareSourceCode",
         name: citation.software.title,
         codeRepository: citation.software.url,
         license: "https://opensource.org/license/mit",
         programmingLanguage: "Python",
      },
   };
   if (isOnStudyPage) {
      paper["mainEntityOfPage"] = { "@id": `${absoluteUrl(studyPath)}#page` };
   }

   const image = pageImage(studyPath);

   if (image) {
      paper["image"] = image;
   }

   return paper;
}

export function researchStructuredData(crumbs: Crumb[] = trailFor("/research")): Node {
   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("CollectionPage", "/research", crumbs, {
         author: personRef,
         hasPart: { "@id": studyArticleId },
      }),
      articleNode(false),
   );
}

export function studyStructuredData(crumbs: Crumb[] = trailFor(studyPath)): Node {
   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("WebPage", studyPath, crumbs, { mainEntity: { "@id": studyArticleId } }),
      articleNode(true),
   );
}

export function caseStudyStructuredData(slug: string, crumbs?: Crumb[]): Node {
   const project = projectBySlug(slug);
   const path = project.caseStudy ?? project.url;
   const route = routeInfo(path);
   const trail = crumbs ?? trailFor(path, project.name);
   const source = sourceIsLinkable(project.slug)
      ? project.links.find((link) => link.kind === "source")
      : undefined;
   const image = pageImage(path);
   const articleId = `${absoluteUrl(path)}#article`;
   const code: Node = {
      "@type": source ? "SoftwareSourceCode" : "CreativeWork",
      name: project.name,
      description: project.summary,
      author: personRef,
   };

   if (source) {
      code["codeRepository"] = source.href;
      code["programmingLanguage"] = programmingLanguages(project.stack);
   }

   const article: Node = {
      "@type": "TechArticle",
      "@id": articleId,
      headline: pageName(route.title),
      description: route.description,
      author: personRef,
      inLanguage: "en",
      url: absoluteUrl(path),
      mainEntityOfPage: { "@id": `${absoluteUrl(path)}#page` },
      about: code,
      keywords: project.discipline,
   };

   if (image) {
      article["image"] = image;
   }

   if (route.datePublished) {
      article["datePublished"] = route.datePublished;
   }

   return graph(
      websiteNode(),
      personNode(),
      ...pageWithTrail("WebPage", path, trail, { mainEntity: { "@id": articleId } }),
      article,
   );
}
