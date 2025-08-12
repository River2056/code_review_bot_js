import { defineConfig } from "eslint/config";
import tseslint from "@typescript-eslint/parser";

export default defineConfig([
  {
    files: ["**/*.ts", ["modules/*", "**/*.ts"]],
    rules: {
      "no-unused-vars": "warn",
      semi: "error",
      indent: ["error", 2, { SwitchCase: 1 }],
    },
    languageOptions: {
      parser: tseslint,
    },
  },
]);
