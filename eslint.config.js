import eslintComments from "@eslint-community/eslint-plugin-eslint-comments";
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

// No try and no fixed wait in a test body (docs/testing.md, sections 4 and 5).
const NO_TRY_IN_TEST = {
	selector:
		"CallExpression:matches([callee.name='test'], [callee.object.name='test'], [callee.callee.object.name='test']) TryStatement",
	message: "No try in a test body: assert on the outcome.",
};
const FIXED_WAIT = "Wait for an outcome, never a fixed time.";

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
		// A disable comment says why: `-- <reason>` (docs/testing.md, section 11).
		files: ["**/*.{ts,tsx}"],
		plugins: { "@eslint-community/eslint-comments": eslintComments },
		rules: {
			"@eslint-community/eslint-comments/require-description": "error",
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
			"no-restricted-syntax": ["error", NO_TRY_IN_TEST],
			"no-restricted-globals": [
				"error",
				{ name: "setTimeout", message: FIXED_WAIT },
				{ name: "setInterval", message: FIXED_WAIT },
			],
			"no-restricted-properties": [
				"error",
				...["window", "globalThis"].flatMap((object) =>
					["setTimeout", "setInterval"].map((property) => ({
						object,
						property,
						message: FIXED_WAIT,
					})),
				),
			],
			"no-restricted-imports": [
				"error",
				{ name: "node:timers/promises", message: FIXED_WAIT },
				{ name: "timers/promises", message: FIXED_WAIT },
			],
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
			"playwright/no-skipped-test": [
				"error",
				{ allowConditional: false, disallowFixme: true },
			],
			"playwright/require-annotation-reason": "error",
			"playwright/no-wait-for-timeout": "error",
			"playwright/expect-expect": "error",
			"playwright/no-conditional-in-test": "error",
			"no-restricted-syntax": ["error", NO_TRY_IN_TEST],
		},
	},
]);
