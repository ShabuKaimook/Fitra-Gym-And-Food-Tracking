import js from "@eslint/js"
import globals from "globals"
import reactHooks from "eslint-plugin-react-hooks"
import reactRefresh from "eslint-plugin-react-refresh"
import tseslint from "typescript-eslint"
import { defineConfig, globalIgnores } from "eslint/config"
import eslintConfigPrettier from "eslint-config-prettier/flat"

export default defineConfig([
  globalIgnores(["dist", "dev-dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Arrow functions only (ai-docs/frontend-overview.md §6)
      "func-style": ["error", "expression"],
      // func-style skips `export default function`, so catch it here
      "no-restricted-syntax": [
        "error",
        {
          selector: "ExportDefaultDeclaration > FunctionDeclaration",
          message: "Use an arrow function, then `export default Name`.",
        },
      ],
    },
  },
  {
    // shadcn-generated (`bunx shadcn add`): kept as generated so later updates diff cleanly.
    files: ["src/components/ui/**"],
    rules: { "func-style": "off", "react-refresh/only-export-components": "off" },
  },
  // Last: turns off ESLint's formatting rules so they don't fight Prettier.
  eslintConfigPrettier,
])
