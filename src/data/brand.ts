export const markHeights = {
   header: 28,
   condensed: 24,
   footer: 24,
   minimum: 16,
   lockup: 44,
   specimen: 120,
} as const;

export const markLockupGap = 3 / 8;
export const markClearSpace = 1 / 2;

export const markCuts = [
   {
      cut: "micro",
      range: "16 to 24 px",
      use: "Favicons and the condensed header. Heavier traces and wider via holes.",
   },
   {
      cut: "standard",
      range: "25 to 95 px",
      use: "Header, footer and lockups. The flat vector drawn from the glass mark.",
   },
   {
      cut: "display",
      range: "96 px and up",
      use: "The original glass rendering, kept for large identity placements.",
   },
] as const;

export interface FaviconFile {
   href: string;
   sizes: number[];
   use: string;
}

export const faviconSet: FaviconFile[] = [
   { href: "/favicon.svg", sizes: [16, 32], use: "Browser tabs, light and dark aware" },
   { href: "/favicon.ico", sizes: [16, 32, 48], use: "Browser tabs and bookmarks" },
   { href: "/apple-touch-icon.png", sizes: [180], use: "iOS home screen, on ivory" },
   { href: "/icon-192.png", sizes: [192], use: "Web app manifest" },
   { href: "/icon-512.png", sizes: [512], use: "Web app manifest, install and splash" },
];

export const themeColors = {
   light: "#f8f6f4",
   dark: "#211c29",
};
