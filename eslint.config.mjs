import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";

import { baseRules } from "./standards/eslint.base.mjs";
import { playwrightRules } from "./standards/eslint.e2e.mjs";
import { vitestRules } from "./standards/eslint.tests.mjs";

export default defineConfig([
	globalIgnores(["dist", "public", "test-artifacts", "src/routeTree.gen.ts"]),
	...baseRules({ tsconfigRootDir: import.meta.dirname }),
	{
		files: ["**/*.{ts,tsx}"],
		extends: [
			reactHooks.configs.flat["recommended-latest"],
			reactRefresh.configs.vite,
		],
	},
	{
		// shadcn writes these files: its imports are generated code.
		files: ["src/components/ui/**/*.{ts,tsx}"],
		rules: { "no-restricted-imports": "off", "no-restricted-syntax": "off" },
	},
	{
		files: ["src/components/ui/**/*.{ts,tsx}", "src/lib/utils.ts"],
		rules: {
			"func-style": "off",
			"react-refresh/only-export-components": "off",
		},
	},
	...vitestRules(["src/**/*.spec.{ts,tsx}"]),
	...playwrightRules(["src/tests/e2e/**/*.e2e.ts"]),
	{
		// Over the limit of docs/testing.md before it existed. This list only
		// shrinks: take a file out when it is rewritten, and never add one.
		files: [
			"src/features/shared/schemas/primitives.spec.ts",
			"src/services/users/requests.spec.ts",
		],
		rules: { "max-lines": "off" },
	},
]);
