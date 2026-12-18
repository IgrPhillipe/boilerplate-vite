import vitest from "@vitest/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import playwright from "eslint-plugin-playwright";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

// Words a test title never uses (docs/testing.md, section 3).
const DISALLOWED_TITLE_WORDS = [
	"should",
	"works",
	"correctly",
	"properly",
	"test",
];

export default defineConfig([
	globalIgnores([
		"dist",
		"public",
		"test-artifacts",
		"src/routeTree.gen.ts",
		".claude/**",
		".cursor/**",
		".agents/**",
	]),
	{
		files: ["**/*.{ts,tsx}"],
		languageOptions: {
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		plugins: { "unused-imports": unusedImports },
		extends: [
			tseslint.configs.recommendedTypeChecked,
			reactHooks.configs.flat["recommended-latest"],
			reactRefresh.configs.vite,
		],
		rules: {
			"func-style": ["error", "expression", { allowArrowFunctions: true }],
			"unused-imports/no-unused-imports": "error",
		},
	},
	{
		files: ["src/components/ui/**/*.{ts,tsx}", "src/lib/utils.ts"],
		rules: {
			"func-style": "off",
			"react-refresh/only-export-components": "off",
		},
	},
	{
		files: ["src/**/*.spec.{ts,tsx}"],
		extends: [vitest.configs.recommended],
		rules: {
			"vitest/consistent-test-it": [
				"error",
				{ fn: "test", withinDescribe: "test" },
			],
			"vitest/valid-title": [
				"error",
				{ disallowedWords: DISALLOWED_TITLE_WORDS },
			],
			"vitest/prefer-lowercase-title": ["error", { ignore: ["describe"] }],
			"vitest/no-disabled-tests": "error",
			"vitest/no-conditional-in-test": "error",
			"vitest/no-conditional-tests": "error",
		},
	},
	{
		files: ["src/tests/e2e/**/*.e2e.ts"],
		extends: [playwright.configs["flat/recommended"]],
		rules: {
			"playwright/valid-title": [
				"error",
				{ disallowedWords: DISALLOWED_TITLE_WORDS },
			],
			"playwright/prefer-lowercase-title": [
				"error",
				{ ignore: ["test.describe"] },
			],
			"playwright/no-skipped-test": ["error", { allowConditional: true }],
			"playwright/require-annotation-reason": "error",
			"playwright/no-wait-for-timeout": "error",
			"playwright/expect-expect": "error",
			"playwright/no-conditional-in-test": "error",
		},
	},
]);
