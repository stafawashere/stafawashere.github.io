import { defineConfig } from "astro/config";

export default defineConfig({
   site: "https://mahfujmustafa.dev",
   trailingSlash: "never",
   scopedStyleStrategy: "class",
   build: {
      format: "file",
   },
   image: {
      layout: "constrained",
   },
});
