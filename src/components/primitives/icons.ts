export const iconPaths = {
   "arrow-up-right": "M7 17 17 7M9 7h8v8",
   "arrow-right": "M4 12h15M13 6l6 6-6 6",
   "arrow-down": "M12 4v15M6 13l6 6 6-6",
   copy: "M9 9h11v11H9zM15 9V4H4v11h5",
   check: "M4.5 12.5 9.5 17.5 19.5 6.5",
   mail: "M3.5 6h17v12h-17zM3.5 6l8.5 7 8.5-7",
   github:
      "M9 19.5c-3.5 1-3.5-1.8-5-2.2M15 21.5v-3.3a2.9 2.9 0 0 0-.8-2.2c2.7-.3 5.5-1.3 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.5 3.3 5.5 3.6 5.5 3.6a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4.1 10c0 4.7 2.8 5.7 5.5 6a2.9 2.9 0 0 0-.8 2.2v3.3",
   linkedin:
      "M4 9.5h3.5V20H4zM5.75 4.5v.01M11 20V9.5h3.3V11c.7-1.1 1.9-1.8 3.4-1.8 2.3 0 3.3 1.5 3.3 4V20",
   orcid: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM8.75 10.5V16.5M8.75 7.5v.01M11.5 10.5v6h2.2a3 3 0 0 0 0-6z",
   download: "M12 4v11M7 10.5l5 5 5-5M4.5 19.5h15",
   external: "M13.5 4.5h6v6M19.5 4.5 11 13M17 13.5V19.5H4.5V7H10.5",
   menu: "M3.5 8h17M3.5 16h17",
   close: "M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5",
   play: "M7.5 4.5v15l12-7.5z",
   pause: "M8 5v14M16 5v14",
   plus: "M12 5v14M5 12h14",
   minus: "M5 12h14",
   grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
   list: "M4 6.5h16M4 12h16M4 17.5h16",
} as const;

export type IconName = keyof typeof iconPaths;

export const iconNames = Object.keys(iconPaths) as IconName[];
