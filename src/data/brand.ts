export const markHeights = {
   header: 36,
   condensed: 28,
   footer: 28,
   minimum: 24,
   lockup: 56,
   specimen: 120,
} as const;

export const markLockupGap = 1 / 3;
export const markClearSpace = 1 / 2;

export interface FaviconFile {
   href: string;
   sizes: number[];
   use: string;
}

export const faviconSet: FaviconFile[] = [
   { href: "/favicon.ico", sizes: [16, 32, 48], use: "Browser tabs and bookmarks" },
   { href: "/apple-touch-icon.png", sizes: [180], use: "iOS home screen, on porcelain" },
   { href: "/icon-192.png", sizes: [192], use: "Web app manifest" },
   { href: "/icon-512.png", sizes: [512], use: "Web app manifest, install and splash" },
];

export const themeColors = {
   light: "#f5f2f7",
   dark: "#211c2a",
};
