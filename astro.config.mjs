import { defineConfig } from "astro/config";

export default defineConfig({
   site: "https://mahfujmustafa.dev",
   trailingSlash: "never",
   scopedStyleStrategy: "class",
   build: {
      format: "file",
      inlineStylesheets: "always",
   },
   image: {
      layout: "constrained",
   },
});
