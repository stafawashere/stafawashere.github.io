import { competencies } from "../data/competencies";
import { education } from "../data/education";
import { contacts, hero, profile } from "../data/profile";
import { projectBySlug, projects } from "../data/projects";
import { citation } from "../data/research/study";
import { routeInfo, siteName, siteUrl } from "../data/site";
import { absoluteUrl, ogImageFor } from "./seo";

type Node = Record<string, unknown>;

export interface Crumb {
   label: string;
   href?: string | undefined;
}

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

const personRef = { "@id": personId };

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
      name: route.title,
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
      givenName: profile.firstName,
      familyName: profile.lastName,
      url: siteUrl,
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

export function breadcrumbNode(items: Crumb[]): Node {
   return {
      "@type": "BreadcrumbList",
      itemListElement: items.map((item, index) => {
         const element: Node = {
            "@type": "ListItem",
            position: index + 1,
            name: item.label,
         };

         if (item.href) {
            element["item"] = absoluteUrl(item.href);
         }

         return element;
      }),
   };
}

export function homeStructuredData(): Node {
   return graph(websiteNode(), personNode(), webPage("WebPage", "/", { about: personRef }));
}

export function aboutStructuredData(): Node {
   return graph(
      websiteNode(),
      personNode(),
      webPage("ProfilePage", "/about", {
         mainEntity: personRef,
         breadcrumb: breadcrumbNode([{ label: "Index", href: "/" }, { label: "About" }]),
      }),
   );
}

export function resumeStructuredData(crumbs: Crumb[]): Node {
   return graph(
      websiteNode(),
      personNode(),
      webPage("ProfilePage", "/resume", {
         mainEntity: personRef,
         breadcrumb: breadcrumbNode(crumbs),
      }),
   );
}

export function workStructuredData(): Node {
   return graph(
      websiteNode(),
      webPage("CollectionPage", "/work", {
         author: personRef,
         breadcrumb: breadcrumbNode([{ label: "Index", href: "/" }, { label: "Work" }]),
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

function articleNode(): Node {
   const paper = {
      "@type": "ScholarlyArticle",
      "@id": `${absoluteUrl("/research/psychedelic-model")}#article`,
      headline: citation.title,
      name: citation.title,
      author: personRef,
      datePublished: citation.datePublished,
      version: citation.version,
      publisher: { "@type": "Organization", name: citation.publisher },
      identifier: {
         "@type": "PropertyValue",
         propertyID: "DOI",
         value: citation.doi,
         url: citation.doiUrl,
      },
      sameAs: [citation.doiUrl, citation.recordUrl],
      license: citation.paperLicense.url,
      url: absoluteUrl("/research/psychedelic-model"),
      isBasedOn: {
         "@type": "SoftwareSourceCode",
         name: citation.software.title,
         codeRepository: citation.software.url,
         license: "https://opensource.org/license/mit",
         programmingLanguage: "Python",
      },
   };
   const image = pageImage("/research/psychedelic-model");

   return image ? { ...paper, image } : paper;
}

export function researchStructuredData(): Node {
   return graph(
      websiteNode(),
      webPage("CollectionPage", "/research", {
         author: personRef,
         hasPart: { "@id": `${absoluteUrl("/research/psychedelic-model")}#article` },
         breadcrumb: breadcrumbNode([{ label: "Index", href: "/" }, { label: "Research" }]),
      }),
      articleNode(),
   );
}

export function studyStructuredData(): Node {
   const route = routeInfo("/research/psychedelic-model");

   return graph(
      websiteNode(),
      webPage("WebPage", "/research/psychedelic-model", {
         mainEntity: { "@id": `${absoluteUrl("/research/psychedelic-model")}#article` },
         breadcrumb: breadcrumbNode([
            { label: "Index", href: "/" },
            { label: "Research", href: "/research" },
            { label: route.title.split(" · ")[0] ?? route.title },
         ]),
      }),
      articleNode(),
   );
}

export function caseStudyStructuredData(slug: string): Node {
   const project = projectBySlug(slug);
   const path = project.caseStudy ?? project.url;
   const route = routeInfo(path);
   const source = project.links.find((link) => link.kind === "source");
   const image = pageImage(path);
   const code: Node = {
      "@type": "SoftwareSourceCode",
      name: project.name,
      description: project.summary,
      programmingLanguage: project.stack,
      author: personRef,
   };

   if (source) {
      code["codeRepository"] = source.href;
   }

   const article: Node = {
      "@type": "TechArticle",
      "@id": `${absoluteUrl(path)}#article`,
      headline: route.title.split(" · ")[0] ?? route.title,
      description: route.description,
      author: personRef,
      url: absoluteUrl(path),
      about: code,
      keywords: project.discipline,
   };

   if (image) {
      article["image"] = image;
   }

   return graph(
      websiteNode(),
      webPage("WebPage", path, {
         mainEntity: { "@id": `${absoluteUrl(path)}#article` },
         breadcrumb: breadcrumbNode([
            { label: "Index", href: "/" },
            { label: "Work", href: "/work" },
            { label: project.name },
         ]),
      }),
      article,
   );
}
