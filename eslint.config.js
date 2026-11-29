import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { includeIgnoreFile } from "eslint/config";
import astro from "eslint-plugin-astro";
import globals from "globals";
import tseslint from "typescript-eslint";

const gitignorePath = fileURLToPath(new URL(".gitignore", import.meta.url));

export default [
   includeIgnoreFile(gitignorePath, "Files ignored by git"),
   js.configs.recommended,
   ...tseslint.configs.recommended,
   ...astro.configs.recommended,
   {
      languageOptions: {
         globals: { ...globals.browser, ...globals.node },
      },
   },
];
