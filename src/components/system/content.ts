export const systemPage = {
   title: "Identity system",
   heading: "Lunar / Human",
   statement: "The colors, type, logo and components this site is built from.",
   intro: "This page is the working reference for mahfujmustafa.dev. Every color, size, material and movement on the site comes from what is documented here, and the components shown are the same ones the site uses.",
   description:
      "The Lunar / Human identity system behind mahfujmustafa.dev: palette and measured contrast, environments, type, the glass M mark, materials, graphics, composition and motion.",
   revision: "Revision 2, November 2026",
};

export const sectionHeads = {
   palette: {
      kicker: "Palette",
      title: "Ten pigments, each with one job.",
      lede: "Pigments are raw values. Components never read them directly. They read the semantic tokens that each environment binds.",
   },
   environments: {
      kicker: "Environments",
      title: "Five grounds, each measured for contrast.",
      lede: "Set data-env on a section and every semantic token rebinds. Each pair below was computed from tokens.css; text pairs clear 4.5:1 and graphic pairs clear 3:1 on all three surfaces.",
   },
   type: {
      kicker: "Typography",
      title: "Nine text roles on three typefaces.",
      lede: "Sizes are fluid between 320 and 1440px and stop at the proposal's desktop range. The measured column reads the rendered size at the width you are viewing.",
   },
   materials: {
      kicker: "Materials",
      title: "Five surfaces with fixed rules.",
      lede: "Five materials with fixed rules for texture, edges and shadow. Texture is generated, light and never under body copy.",
   },
   geometry: {
      kicker: "Chamfer and seams",
      title: "One cut corner in three sizes.",
      lede: "A 45 degree cut, top right by default. A seam is the same cut at section scale: the next material rises with a chamfered step on a grid column, lit along its top edge.",
   },
   graphics: {
      kicker: "Graphics vocabulary",
      title: "Circuit lines only where they show a connection.",
      lede: "Every graphic is original SVG. A trace means this connects to that; a via means it ends or changes layer. Nothing is drawn for texture.",
   },
   composition: {
      kicker: "Composition",
      title: "Six layouts used in place of cards.",
      lede: "Each section declares one pattern. A grid of equal cards is not one of them.",
   },
   motion: {
      kicker: "Motion",
      title: "Short motion that answers an action.",
      lede: "Six durations and one easing family, shared by every component. Press Run to see each duration side by side.",
   },
   components: {
      kicker: "Components",
      title: "Every component in every state.",
      lede: "Hover, focus and pressed states are pinned here with data-state so they can be compared without a pointer. Switch the ground to see the same set on Obsidian.",
   },
};

export const systemChrome = {
   indexLabel: "On this page",
   accentSuffix: (environment: string) => ` text on the ${environment} ground`,
   benchToggleLabel: "Ground for the component sheet",
   benchGrounds: [
      { value: "editorial", label: "On Porcelain" },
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
   { name: "Porcelain", token: "--porcelain", hex: "#F5F2F7", role: "Primary reading surface." },
   {
      name: "Lunar Ceramic",
      token: "--ceramic",
      hex: "#EAE5F0",
      role: "Inset panels, quiet identity surfaces.",
   },
   {
      name: "Lavender Alloy",
      token: "--alloy",
      hex: "#D2CADF",
      role: "Engineering ground, technical panels.",
   },
   {
      name: "Titanium",
      token: "--titanium",
      hex: "#B9AEC8",
      role: "Edges, connector pads, idle traces.",
   },
   {
      name: "Graphite",
      token: "--graphite",
      hex: "#292432",
      role: "Ink on light grounds, dark exhibits.",
   },
   {
      name: "Obsidian Violet",
      token: "--obsidian",
      hex: "#211C2A",
      role: "Research ground, immersive figures.",
   },
   {
      name: "Amethyst",
      token: "--amethyst",
      hex: "#6950AD",
      role: "The only interaction color on light grounds.",
   },
   {
      name: "Ion Lavender",
      token: "--ion",
      hex: "#C4AEFF",
      role: "The only signal color on dark grounds.",
   },
   {
      name: "Smoked Plum",
      token: "--plum",
      hex: "#78677E",
      role: "Human accent. Graphics only on Blush, 4.04:1.",
   },
   {
      name: "Blush",
      token: "--blush",
      hex: "#EEDFE6",
      role: "Human ground, derived warm from Porcelain.",
   },
];

export const paletteNotes = [
   "Amethyst on Lavender Alloy measures 3.95:1, under the 4.5:1 text minimum, so links in the engineering environment use Amethyst Deep (#553D97, 5.30:1).",
   "Structural rules were raised until they cleared 3:1 on every surface they sit on, so table heads and outlined buttons remain visible as UI boundaries.",
   "Smoked Plum stays a graphic accent. Text in the human environment uses a plum-leaning ink (#66566B, 5.25:1).",
];

export const environments = [
   {
      id: "editorial",
      name: "Editorial",
      ground: "Porcelain",
      use: "Biography, reading, the professional record.",
   },
   {
      id: "engineering",
      name: "Engineering",
      ground: "Lavender Alloy",
      use: "Diagrams, architecture, system explanations.",
   },
   {
      id: "research",
      name: "Research",
      ground: "Obsidian Violet",
      use: "Experimental figures and interactive analysis.",
   },
   {
      id: "human",
      name: "Human",
      ground: "Blush",
      use: "Personal narrative, service, values.",
   },
   {
      id: "project",
      name: "Project",
      ground: "Native colors of the work",
      use: "Screenshots, game art and frames keep their own color. The frame around them stays neutral and dark.",
   },
] as const;

export const typeRoles = [
   {
      role: "Signature",
      className: "t-signature",
      family: "Inter Tight 600",
      target: "112 to 136",
      sample: "Lunar. Human.",
   },
   {
      role: "Headline",
      className: "t-headline",
      family: "Inter Tight 600",
      target: "52 to 76",
      sample: "Systems taken apart to see how they work",
   },
   {
      role: "Statement",
      className: "t-statement",
      family: "Instrument Serif 400",
      target: "38 to 56",
      sample: "The boundary is dimensional, not empirical.",
   },
   {
      role: "Introduction",
      className: "t-intro",
      family: "Instrument Serif 400",
      target: "26 to 34",
      sample:
         "A high school researcher and developer in New York, working on security, protocols and perception.",
   },
   {
      role: "Project",
      className: "t-project",
      family: "Inter Tight 600",
      target: "28 to 40",
      sample: "Disky, a Discord gateway client",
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
      target: "14 to 16",
      sample: "Metadata, captions and supporting lines.",
   },
   {
      role: "Data",
      className: "t-data",
      family: "Geist Mono 400",
      target: "12 to 14",
      sample: "--dur-signal 340ms · 4.66:1 on Alloy",
   },
   {
      role: "Annotation",
      className: "t-annotation",
      family: "Geist Mono 400",
      target: "11 to 12",
      sample: "Fig. 2, contrast measured on Porcelain",
   },
];

export const typeRules = [
   "Mono is for measured values, figure numbers, dates, code and protocol opcodes. Never decoration.",
   "Fewer small labels rather than smaller ones. 12px is the floor, 11px only for figure annotations.",
   "Headlines balance their lines; paragraphs use pretty wrapping. Numbers that change use tabular figures.",
   "The name has its own treatment: tracking -0.047em, leading 0.88, the stem of the M set flush to the grid edge and the period in the accent of the environment.",
];

export const markSection = {
   kicker: "Mark",
   title: "The glass M",
   lede: "The site's icon is the original M: one circuit trace drawn as the letter, ending in a via at each foot, rendered as soft amethyst glass. It is finished artwork. It is placed and scaled, never redrawn, recolored or filtered.",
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
   { name: "Porcelain", env: "editorial", fits: true },
   { name: "Lavender Alloy", env: "engineering", fits: true },
   { name: "Blush", env: "human", fits: true },
   { name: "Obsidian Violet", env: "research", fits: false },
] as const;

export const markGroundNote =
   "The glass is drawn for light grounds. On Obsidian its pale rim reads as a glow, so dark sections carry the name without the mark.";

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
      value: "The artwork is wider than it is tall. It is always sized by height with the width following, and never squeezed into a square box.",
   },
   {
      label: "Resolution",
      value: "Served as WebP at 1x, 2x and 3x the placed width so the glass edge stays clean on high density screens.",
   },
   {
      label: "Alignment",
      value: "Beside the name the mark is centered on the name's lowercase letters rather than its line box, so the trace and the letters share a midline.",
   },
   {
      label: "Below the smallest size",
      value: "The favicon takes over. Every favicon file is cut from the same artwork, not a separate drawing.",
   },
];

export const materialSpecs = [
   {
      name: "Porcelain",
      className: "material-porcelain",
      rule: "Large grounds only. Fine grain at 3% or less, never under body copy. No shadow of its own.",
   },
   {
      name: "Ceramic",
      className: "material-ceramic",
      rule: "One step darker than the ground, hairline edge. For inset panels and quiet asides.",
   },
   {
      name: "Graphite",
      className: "material-graphite",
      rule: "Matte, no grain. Traces sit under it at low contrast; contacts sit on top in Titanium.",
   },
   {
      name: "Titanium",
      className: "material-titanium",
      rule: "Directional brushed face. Small physical parts only: pads, connector edges, the resume button edge.",
   },
   {
      name: "Amethyst glass",
      className: "material-glass",
      rule: "Translucent tint over a real image or diagram to mark the selected part. No blur.",
   },
];

export const lightRules = [
   "One virtual light, top left, at 35 degrees.",
   "Raised: 1px highlight on the top and left edges, a short soft shadow down and to the right.",
   "Engraved: the reverse. Shadow inside the top left edge, highlight outside the bottom right.",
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
      use: "Titanium pads along an edge that something plugs into: contact, resume.",
   },
   {
      name: "Registration marks",
      use: "Corner marks that tie a figure to its caption or reference.",
   },
   {
      name: "Icons",
      use: "Nineteen glyphs on a 24px grid, 1.5px stroke, square caps, mitred joins.",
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
   { token: "--dur-press", ms: 120, use: "Button press" },
   { token: "--dur-link", ms: 160, use: "Link and color change" },
   { token: "--dur-state", ms: 260, use: "Component state" },
   { token: "--dur-signal", ms: 340, use: "Connector signal" },
   { token: "--dur-layout", ms: 380, use: "Layout and reflow" },
   { token: "--dur-page", ms: 240, use: "Page transition" },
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
   lede: "A trace lights only when someone asks a question of it: hovering, focusing or selecting its source. The signal crosses once in 340ms and stays lit while the source is held.",
   idle: "Idle connection",
   active: "Active signal",
   source: "Source",
   destination: "Destination",
};
