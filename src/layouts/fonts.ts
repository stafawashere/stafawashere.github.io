import interTightVariable from "@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2?url";
import serif400 from "@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url";
import serif400Italic from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2?url";
import mono400 from "@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2?url";

export type FontFaceKey = "sans" | "serif" | "serif-italic" | "mono";

export const fontFaces: {
   key: FontFaceKey;
   family: string;
   weight: string;
   style: string;
   url: string;
}[] = [
   {
      key: "sans",
      family: "Inter Tight",
      weight: "100 900",
      style: "normal",
      url: interTightVariable,
   },
   { key: "serif", family: "Instrument Serif", weight: "400", style: "normal", url: serif400 },
   {
      key: "serif-italic",
      family: "Instrument Serif",
      weight: "400",
      style: "italic",
      url: serif400Italic,
   },
   { key: "mono", family: "Geist Mono", weight: "400", style: "normal", url: mono400 },
];

// Every page draws the header in the sans, so it is always preloaded. A page can add the faces its
// first screen sets so they are requested before the inline CSS asks for them.
export const defaultPreloadFonts: FontFaceKey[] = ["sans"];
