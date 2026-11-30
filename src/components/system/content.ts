import { iconNames } from "@/components/primitives/icons";
import { studyCover } from "@/data/covers";

function channelLuminance(hex: string): number {
   const channels = [0, 2, 4].map(
      (offset) => parseInt(hex.slice(1 + offset, 3 + offset), 16) / 255,
   );
   const linear = channels.map((value) =>
      value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
   );

   return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
}

export function contrastRatio(foreground: string, background: string): string {
   const [lighter, darker] = [channelLuminance(foreground), channelLuminance(background)].sort(
      (first, second) => second - first,
   );

   return `${(((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05)).toFixed(2)}:1`;
}

export const systemPage = {
   title: "Design specification",
   heading: "Design specification",
   statement: "Tokens, states, accessibility rules and the contracts every component follows.",
   intro: "This is the working reference for mahfujmustafa.dev. Every color, size, material and movement on the site comes from what is documented here, and the components shown are the same ones the site uses.",
   revision: "Revision 3, November 2026",
   backLabel: "Back to the identity exhibit",
};

export const sectionHeads = {
   palette: {
      kicker: "Palette",
      title: "Ten pigments, each with one job",
      lede: "Pigments are raw values. Components never read them directly. They read the semantic tokens that each environment binds.",
   },
   environments: {
      kicker: "Environments",
      title: "Five grounds, each measured for contrast",
      lede: "Set data-env on a section and every semantic token rebinds. Each pair below was computed from tokens.css; text pairs clear 4.5:1 and graphic pairs clear 3:1 on all three surfaces.",
   },
   type: {
      kicker: "Typography",
      title: "Ten text roles on three typefaces",
      lede: "Sizes are fluid between 320 and 1440px and stop inside the V3 desktop range. The measured column reads the rendered size at the width you are viewing.",
   },
   materials: {
      kicker: "Materials",
      title: "Six surfaces, four depths, one light",
      lede: "Each material has fixed rules for texture, edges and shadow. Grain sits only on signature objects and dark exhibit grounds, never under body copy.",
   },
   geometry: {
      kicker: "Chamfer and seams",
      title: "One cut corner, kept for a few objects",
      lede: "A 45 degree cut, top right by default. It marks the primary action, the apertures that hold technical instruments and a few major seams between environments. Reading sections, secondary buttons and ordinary panels stay square, or soft in personal sections.",
   },
   graphics: {
      kicker: "Graphics vocabulary",
      title: "Circuit lines only where they show a connection",
      lede: "Every graphic is original SVG. A trace means this connects to that; a via means it ends or changes layer. Nothing is drawn for texture.",
   },
   composition: {
      kicker: "Composition",
      title: "Six layouts used in place of cards",
      lede: "Each section declares one pattern. A grid of equal cards is not one of them.",
   },
   motion: {
      kicker: "Motion",
      title: "Short motion that answers an action",
      lede: "Four motion classes plus link and page timing, on one easing family shared by every component. Press Run to see each duration side by side.",
   },
   components: {
      kicker: "Components",
      title: "Every component in every state",
      lede: "Hover, focus and pressed states are pinned here with data-state so they can be compared without a pointer. Switch the ground to see the same set on Obsidian.",
   },
};

export const systemChrome = {
   indexLabel: "On this page",
   accentSuffix: (environment: string) => ` text on the ${environment} ground`,
   benchToggleLabel: "Ground for the component sheet",
   benchGrounds: [
      { value: "editorial", label: "On Ivory" },
      { value: "research", label: "On Obsidian" },
   ],
};

export const sectionIndex = [
   { id: "palette", label: "Palette and contrast" },
   { id: "environments", label: "Environments" },
   { id: "type", label: "Typography" },
   { id: "mark", label: "Mark" },
   { id: "materials", label: "Materials" },
   { id: "geometry", label: "Chamfer and seams" },
   { id: "graphics", label: "Graphics vocabulary" },
   { id: "composition", label: "Composition" },
   { id: "motion", label: "Motion" },
   { id: "signal", label: "Signal routing" },
   { id: "components", label: "Components" },
];

export const pigments = [
   {
      name: "Ivory Ceramic",
      token: "--ivory-ceramic",
      hex: "#F8F6F4",
      role: "The default canvas: home, About, the résumé and every reading page.",
   },
   {
      name: "Lunar Porcelain",
      token: "--lunar-porcelain",
      hex: "#F0EDF4",
      role: "Cooler professional surfaces, used on the Distribution Network case study.",
   },
   {
      name: "Lavender Mineral",
      token: "--lavender-mineral",
      hex: "#E1D9EC",
      role: "Inset wells and selective technical grounds. Never a page fill.",
   },
   {
      name: "Brushed Alloy",
      token: "--brushed-alloy",
      hex: "#B9AEC8",
      role: "Construction lines, edges and idle signal.",
   },
   {
      name: "Amethyst Graphite",
      token: "--amethyst-graphite",
      hex: "#30283E",
      role: "Primary ink and feature surfaces.",
   },
   {
      name: "Deep Obsidian",
      token: "--deep-obsidian",
      hex: "#211C29",
      role: "Immersive exhibits: the research viewer and project instruments.",
   },
   {
      name: "Ultraviolet",
      token: "--ultraviolet",
      hex: "#6847BC",
      role: "The functional accent: links and the primary action.",
   },
   {
      name: "Ion Violet",
      token: "--ion-violet",
      hex: "#C6B4FF",
      role: "Signals on dark surfaces only.",
   },
   {
      name: "Plum",
      token: "--plum",
      hex: "#7A5F7C",
      role: "Signal and selection on Rose Mineral. Graphics, not text.",
   },
   {
      name: "Rose Mineral",
      token: "--rose-mineral",
      hex: "#EADDE2",
      role: "Human sections: the About opening and life outside work.",
   },
];

const pigmentHex = (name: string) => pigments.find((pigment) => pigment.name === name)?.hex ?? "";
const amethystDeep = "#553A9F";

export const paletteNotes = [
   `Ultraviolet measures ${contrastRatio(pigmentHex("Ultraviolet"), pigmentHex("Ivory Ceramic"))} on Ivory Ceramic and ${contrastRatio(pigmentHex("Ultraviolet"), pigmentHex("Lavender Mineral"))} on Lavender Mineral, so it stays the link color on every light ground. On Rose Mineral links use a deeper amethyst (${amethystDeep}, ${contrastRatio(amethystDeep, pigmentHex("Rose Mineral"))}).`,
   `Ion Violet is ${contrastRatio(pigmentHex("Ion Violet"), pigmentHex("Ivory Ceramic"))} on Ivory, so it never appears on a light ground. On Deep Obsidian it measures ${contrastRatio(pigmentHex("Ion Violet"), pigmentHex("Deep Obsidian"))}.`,
   `Brushed Alloy is ${contrastRatio(pigmentHex("Brushed Alloy"), pigmentHex("Ivory Ceramic"))} on Ivory. It draws construction and idle traces, never text or a boundary a control depends on.`,
   `Plum measures ${contrastRatio(pigmentHex("Plum"), pigmentHex("Rose Mineral"))} on Rose Mineral and stays a graphic and selection color there. Body text in the human environment uses a plum-leaning ink.`,
];

export const environments = [
   {
      id: "editorial",
      name: "Editorial",
      ground: "Ivory Ceramic",
      use: "Home, reading, the professional record.",
   },
   {
      id: "engineering",
      name: "Engineering",
      ground: "Lunar Porcelain",
      use: "The archive, diagrams and system explanations, with Lavender Mineral wells.",
   },
   {
      id: "research",
      name: "Research",
      ground: "Deep Obsidian",
      use: "Experimental figures and interactive analysis.",
   },
   {
      id: "human",
      name: "Human",
      ground: "Rose Mineral",
      use: "Personal narrative, service, values.",
   },
   {
      id: "project",
      name: "Project",
      ground: "Deep Obsidian, with the work's own colors",
      use: "Screenshots, game art and frames keep their own color. The frame around them stays neutral and dark.",
   },
] as const;

export const typeRoles = [
   {
      role: "Signature",
      className: "t-signature",
      family: "Inter Tight 600",
      target: "120 to 136",
      sample: "Lunar. Human.",
   },
   {
      role: "Statement",
      className: "t-statement",
      family: "Instrument Serif 400",
      target: "64 to 88",
      sample: "The boundary is dimensional, not empirical.",
   },
   {
      role: "Headline",
      className: "t-headline",
      family: "Inter Tight 600",
      target: "64 to 80",
      sample: "Systems taken apart to see how they work",
   },
   {
      role: "Section",
      className: "t-section",
      family: "Inter Tight 600",
      target: "42 to 56",
      sample: "Where trust breaks",
   },
   {
      role: "Project",
      className: "t-project",
      family: "Inter Tight 600",
      target: "28 to 36",
      sample: "Disky, a Discord gateway client",
   },
   {
      role: "Introduction",
      className: "t-intro",
      family: "Instrument Serif 400",
      target: "22 to 28",
      sample:
         "A high school researcher and developer in New York, working on security, protocols and perception.",
   },
   {
      role: "Body",
      className: "t-body",
      family: "Inter Tight 400",
      target: "17 to 19",
      sample:
         "Reading text sits at 62 characters a line with generous leading, so a long case study can be read rather than scanned.",
   },
   {
      role: "Secondary",
      className: "t-secondary",
      family: "Inter Tight 400",
      target: "14 to 15",
      sample: "Metadata, captions and supporting lines.",
   },
   {
      role: "Data",
      className: "t-data",
      family: "Geist Mono 400",
      target: "12 to 13",
      sample: "--dur-connected 300ms · 6.06:1 on Ivory",
   },
   {
      role: "Annotation",
      className: "t-annotation",
      family: "Geist Mono 400",
      target: "11 to 13",
      sample: "Fig. 2, contrast measured on Ivory",
   },
];

export const typeRules = [
   "Mono is for measured values, figure numbers, dates, code and protocol opcodes. Never decoration.",
   "Fewer small labels rather than smaller ones. A label exists only when it names something the reader needs.",
   "Headlines balance their lines; paragraphs use pretty wrapping. Numbers that change use tabular figures.",
   "The name has its own treatment: tracking -0.028em and a line height of 1, so the j of Mahfuj clears the f of Mustafa, with the period in the accent of the environment.",
];

export const markSection = {
   kicker: "Mark",
   title: "One M at three optical sizes",
   lede: "The site's icon is the original M: one circuit trace drawn as the letter, ending in a via at each foot. It is drawn three ways, so it stays clear at 16 pixels and keeps its glass at display size.",
   cutsTitle: "Optical sizes",
   groundsTitle: "Grounds",
   sizesTitle: "Sizes in use",
   faviconTitle: "Favicon set",
   lockupTitle: "With the name",
   clearSpaceCaption:
      "Clear space is half the mark's height on every side. The name is the one element allowed closer, at a third of the height.",
   artworkCaption: "Source artwork",
   pixelUnit: "px",
};

export const markGrounds = [
   { name: "Ivory Ceramic", env: "editorial", cut: "display" },
   { name: "Lunar Porcelain", env: "engineering", cut: "display" },
   { name: "Rose Mineral", env: "human", cut: "display" },
   { name: "Deep Obsidian", env: "research", cut: "standard" },
] as const;

export const markGroundNote =
   "The glass is drawn for light grounds. On Deep Obsidian its pale rim reads as a glow, so dark grounds carry the vector cut in Ion Violet, as the footer does.";

export const markSizeLabels = {
   header: "Header",
   condensed: "Condensed header",
   footer: "Footer",
   minimum: "Smallest use",
};

export const markRules = [
   {
      label: "Meaning",
      value: "An M drawn as a single routed trace with a via at each end, the same trace and via vocabulary the site uses for real connections between parts.",
   },
   {
      label: "Proportion",
      value: "The mark is wider than it is tall. It is always sized by height with the width following, and never squeezed into a square box.",
   },
   {
      label: "Resolution",
      value: "The micro and standard cuts are inline SVG and take the ink of their ground. The glass rendering is served as WebP at 1x, 2x and 3x the placed width.",
   },
   {
      label: "Alignment",
      value: "Beside the name the mark is centered on the name's lowercase letters rather than its line box, so the trace and the letters share a midline.",
   },
   {
      label: "Favicons",
      value: "Every favicon is the micro cut, exported from the same geometry as the header mark. The SVG favicon switches to Ion Violet in dark mode.",
   },
];

export const materialSpecs = [
   {
      name: "Porcelain",
      className: "material-porcelain",
      rule: "Lunar Porcelain for the archive and raised cards. No grain under body copy.",
   },
   {
      name: "Ceramic",
      className: "material-ceramic",
      rule: "Ivory with a hairline edge, for quiet panels on the default canvas.",
   },
   {
      name: "Mineral",
      className: "material-mineral",
      rule: "Lavender Mineral, for inset wells and technical grounds. Never a page fill.",
   },
   {
      name: "Graphite laminate",
      className: "material-graphite",
      rule: "Amethyst Graphite with its own dark token scope. Traces sit under it; signals are Ion Violet.",
   },
   {
      name: "Anodized alloy",
      className: "material-alloy",
      rule: "A brushed linear face for construction edges and the contact connector. Small parts only.",
   },
   {
      name: "Amethyst glass",
      className: "material-glass",
      rule: "A translucent tint over a real image or diagram to mark the selected part. No blur.",
   },
];

export const depthLevels = [
   { name: "Engraved", className: "depth-engraved", use: "Wells, tracks and recessed controls." },
   { name: "Flat", className: "depth-flat", use: "Reading surfaces. Most of the site." },
   { name: "Raised", className: "depth-raised", use: "Panels and cards that sit on the ground." },
   {
      name: "Floating",
      className: "depth-floating",
      use: "The few objects that sit above the page.",
   },
];

export const lightRules = [
   "One light, from the top left.",
   "Raised: a highlight on the top and left edges and one soft contact shadow below.",
   "Floating: raised, plus a long ambient shadow.",
   "Engraved: the reverse. Shade inside the top left edge, a highlight on the bottom right.",
   "Nothing glows. A lit trace is a color change, not a blur.",
];

export const edgeChoice =
   "Three edge languages were compared: machined (one light, highlight and short shadow, 45 degree chamfer), drafted (outline only, dashed for engraved) and layered plates (offset solid shadows). Machined was kept because it is the only one that states the single light source and still reads with every effect removed. Drafted looked like a wireframe, plates read as a trend rather than a material.";

export const graphicsVocabulary = [
   { name: "Trace", use: "A relationship between two parts. Routed at 0, 45 and 90 degrees only." },
   {
      name: "Bus",
      use: "Several parallel traces at a 6px pitch when a relationship carries more than one thing.",
   },
   { name: "Via", use: "Where a trace ends or changes layer. Filled when its signal is active." },
   {
      name: "Connector edge",
      use: "Alloy pads along an edge that something plugs into, like the contact connector.",
   },
   {
      name: "Registration marks",
      use: "Corner marks that tie a figure to its caption or reference.",
   },
   {
      name: "Icons",
      use: `${iconNames.length} glyphs on a 24px grid, 1.5px stroke, square caps, mitred joins.`,
   },
];

export const compositionPatterns = [
   {
      id: "split",
      name: "Editorial split",
      className: "comp-split",
      rule: "7/5 or 58/42. Text and one object, baseline aligned. Two columns from 720px.",
   },
   {
      id: "exhibit",
      name: "Full-bleed exhibit",
      className: "comp-exhibit",
      rule: "One object edge to edge, its caption outside it on the content grid.",
   },
   {
      id: "spread",
      name: "Technical spread",
      className: "comp-spread",
      rule: "Diagram in the center six columns, notes in the margins pointing at real parts.",
   },
   {
      id: "collection",
      name: "Asymmetric collection",
      className: "comp-collection",
      rule: "Unequal tiles. The first carries the flagship at seven columns and two rows.",
   },
   {
      id: "narrative",
      name: "Quiet narrative",
      className: "comp-narrative",
      rule: "One 62ch column, serif lead, almost no ornament.",
   },
   {
      id: "ledger",
      name: "Data ledger",
      className: "comp-ledger",
      rule: "Rows on a hairline. Figure left, claim right, link at the row end.",
   },
];

export const motionTokens = [
   { token: "--dur-immediate", ms: 110, use: "Immediate response: a press or a toggle" },
   { token: "--dur-link", ms: 140, use: "Link and color change" },
   { token: "--dur-state", ms: 200, use: "State transition: a component changing state" },
   { token: "--dur-connected", ms: 300, use: "Connected response: a signal crossing a trace" },
   {
      token: "--dur-spatial",
      ms: 360,
      use: "Spatial transition: height, layout and view transitions",
   },
   { token: "--dur-page", ms: 280, use: "Page cross-fade" },
];

export const easingTokens = [
   {
      token: "--ease-out",
      value: "cubic-bezier(0.22, 0.8, 0.24, 1)",
      use: "Anything answering an input",
   },
   {
      token: "--ease-in-out",
      value: "cubic-bezier(0.62, 0, 0.24, 1)",
      use: "Height and page changes",
   },
   {
      token: "--ease-signal",
      value: "cubic-bezier(0.3, 0.6, 0.12, 1)",
      use: "A signal travelling a trace",
   },
];

export const motionRules = [
   "Motion answers an action. Nothing loops and nothing waits for scroll.",
   "Content is visible on load. There are no entrance sequences.",
   "Every state has a reduced-motion version that is a finished static design.",
   "Pages cross-fade with native view transitions; the header and the route indicator hold still.",
];

export const signalCopy = {
   title: "Signal routing",
   lede: "A trace lights only when someone asks a question of it: hovering, focusing or selecting its source. The signal crosses once in 300ms and stays lit while the source is held.",
   idle: "Idle connection",
   active: "Active signal",
   source: "Source",
   destination: "Destination",
};

export const geometryUses = [
   {
      token: "--chamfer-s, 8px",
      sample: "Primary action",
      use: "The solid and ink buttons, once per view.",
   },
   {
      token: "--chamfer-m, 14px",
      sample: "Aperture",
      use: "Apertures that hold a technical instrument.",
   },
   {
      token: "--chamfer-l, 24px",
      sample: "Seam",
      use: "A few major seams, where one environment rises into the next on a grid column.",
   },
];

export const geometryNotes = [
   "Secondary buttons, ordinary panels and reading sections stay square, with a 3px control radius at most.",
   "Personal sections use soft geometry instead: a 14px radius and no cut.",
   "Figures never take a chamfer. Research figures use registration marks.",
];

const pigmentNamed = (name: string) => {
   const match = pigments.find((pigment) => pigment.name === name);

   if (!match) {
      throw new Error(`Unknown pigment ${name}`);
   }

   return match;
};

export const exhibitPage = {
   kicker: "Identity system",
   heading: "Lunar / Human",
   statement: "The mark, colors, type and materials this site is made from.",
   intro: "This page shows the identity as a set of objects. The tokens, measured contrast, motion timing and every component state are in the design specification.",
   referenceLabel: "Read the design specification",
   referenceHref: "/system/reference",
   closingNote:
      "The tokens, measured contrast, motion timing and every component state are in the design specification.",
   indexLabel: "Exhibit",
};

export const exhibitSections = {
   mark: {
      kicker: "01 Mark",
      title: "One M at three optical sizes",
      lede: "The same letter, redrawn for the size it is seen at. Small cuts carry heavier traces, and the large one is the original glass rendering.",
      darkCaption:
         "Micro and standard on Deep Obsidian. The vector cuts take the ink of their ground.",
   },
   pigments: {
      kicker: "02 Pigments",
      title: "Mostly ground and ink, a little signal",
      lede: "Four light grounds, one ink and one dark ground, three signal colors for links, actions and selection, and one alloy for construction lines.",
   },
   type: {
      kicker: "03 Type",
      title: "Three typefaces, one voice each",
   },
   materials: {
      kicker: "04 Materials",
      title: "Four material studies, one light",
      lede: "Each study is an object lit from the top left, with its edge, its finish and the shadow it casts. The surfaces on the site take their rules from these.",
   },
   portrait: {
      kicker: "05 Portrait",
      title: "One photograph, assembled in three steps",
      lede: "There is one cleared portrait. Each page sets its own crop, scale and ground around it.",
   },
   interactions: {
      kicker: "06 Interactions",
      title: "Three things that answer you",
      lede: "Motion on this site only answers an action. With motion reduced, the state still changes.",
   },
};

export const pigmentGroups = [
   {
      label: "Light grounds",
      pigments: ["Ivory Ceramic", "Lunar Porcelain", "Rose Mineral", "Lavender Mineral"].map(
         pigmentNamed,
      ),
   },
   {
      label: "Ink and dark ground",
      pigments: ["Amethyst Graphite", "Deep Obsidian"].map(pigmentNamed),
   },
   { label: "Signal", pigments: ["Ultraviolet", "Ion Violet", "Plum"].map(pigmentNamed) },
   { label: "Construction", pigments: ["Brushed Alloy"].map(pigmentNamed) },
];

export const typeSpecimens = [
   {
      family: "Inter Tight",
      weight: "600",
      voice: "Names, headings and the interface.",
      sample: "name",
   },
   {
      family: "Instrument Serif",
      weight: "400 italic",
      voice: "Statements and the personal voice.",
      sample: "serif",
   },
   {
      family: "Geist Mono",
      weight: "400",
      voice: "Values, tokens, file names and data.",
      sample: "mono",
   },
] as const;

export const monoSample = `--ultraviolet ${pigmentNamed("Ultraviolet").hex} · ${contrastRatio(pigmentNamed("Ultraviolet").hex, pigmentNamed("Ivory Ceramic").hex)} on Ivory`;

export const exhibitMaterials = [
   {
      study: "porcelain",
      name: "Porcelain",
      rule: "Glazed Lunar Porcelain with a rounded edge and a pressed well.",
      usedOn: "The ground of the Distribution Network showcase and its transaction exhibit.",
   },
   {
      study: "alloy",
      name: "Anodized alloy",
      rule: "Brushed one way, with a bevelled rim and one specular band.",
      usedOn: "The socket and contact pads of the contact block on the home page.",
   },
   {
      study: "graphite",
      name: "Graphite laminate",
      rule: "Layered Amethyst Graphite with fine grain and engraved traces.",
      usedOn: "The email panel of the contact block on the home page, and the footer.",
   },
   {
      study: "glass",
      name: "Amethyst glass",
      rule: "A clear violet pane with a lit edge over a real figure. No blur.",
      usedOn: `No figure on the site uses it. Here it lies over the slices around ${studyCover.peakLabel.toLowerCase()}, the peak of seed ${studyCover.seed}.`,
   },
] as const;

export const portraitSteps = [
   {
      step: "01",
      name: "Cutout",
      caption: "The published cutout. Crops and grounds change; the face is never altered.",
   },
   {
      step: "02",
      name: "Field",
      caption:
         "A recessed Lavender Mineral field with grain and a fade from the top left. Its top and left lips sit in shade.",
   },
   {
      step: "03",
      name: "Assembly",
      caption:
         "The cutout stands in the field, its shoulder on the ground and its shadow cast down and to the right. This is the Home hero.",
   },
];

export const portraitSecondCrop = {
   name: "Second crop",
   caption: "About sets the head and collar in an arched window on the rose ground.",
};

export const interactionCopy = {
   signal: {
      name: "Signal",
      caption:
         "Hover, focus or press the source. The trace lights in 300ms and stays lit while the source is held.",
      sourceLabel: "Source",
      destinationLabel: "Destination",
      toggleLabel: "Toggle the connection",
   },
   press: {
      name: "Primary action",
      caption:
         "The solid plate carries one cut corner. Pressed, it darkens and takes an inset shade.",
      sample: "Press me",
   },
   copy: {
      name: "Copy",
      caption: "Copy confirms in place, then returns to its label.",
      label: "Copy email",
   },
};
