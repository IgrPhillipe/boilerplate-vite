import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

import { TIME_ZONE } from "./src/tests/fixtures/clock.ts";

// Modules on the sensitive list (docs/testing.md, section 2). Each keeps 90%
// line and branch coverage, file by file; add the path of every new sensitive module here.
const SENSITIVE_MODULES = [
	"src/config/config.ts",
	"src/lib/http.ts",
	"src/services/users/requests.ts",
	"src/features/shared/utils/storage/storedValue.ts",
	"src/features/shared/utils/parser/*.ts",
	"src/features/shared/utils/formatters/{centsToNumber,toBRL}.ts",
	"src/features/shared/utils/formatters/{toDate,toDateTime,toTime}.ts",
	"src/features/shared/utils/regex/{brlRegexp,cnjRegexp,cpfRegexp,cnpjRegexp,dateRegexp}.ts",
	"src/features/shared/schemas/primitives.ts",
];

const SENSITIVE_THRESHOLD = { lines: 90, branches: 90, perFile: true };

export default defineConfig({
	test: {
		// The rules run in the browser and read localStorage and window, so they
		// run in jsdom. Components aren't tested (docs/testing.md, section 2).
		environment: "jsdom",
		include: ["src/**/*.spec.{ts,tsx}"],
		exclude: ["node_modules"],
		// Only Date is faked, starting at NOW (src/tests/setup-clock.ts).
		setupFiles: ["./src/tests/setup-clock.ts"],
		env: { TZ: TIME_ZONE },
		globals: false,
		retry: 0,
		coverage: {
			provider: "v8",
			reportsDirectory: "./test-artifacts/coverage",
			include: ["src/**/*.{ts,tsx}"],
			exclude: [
				"src/routeTree.gen.ts",
				"src/main.tsx",
				"src/**/*.d.ts",
				"src/routes/**",
				"src/**/*.spec.{ts,tsx}",
				"src/tests/**",
			],
			thresholds: Object.fromEntries(
				SENSITIVE_MODULES.map((glob) => [glob, SENSITIVE_THRESHOLD]),
			),
		},
	},
	resolve: {
		alias: {
			"@": resolve(import.meta.dirname, "src"),
			"@styles": resolve(import.meta.dirname, "src/styles"),
			"@services": resolve(import.meta.dirname, "src/services"),
			"@config": resolve(import.meta.dirname, "src/config"),
			"@lib": resolve(import.meta.dirname, "src/lib"),
			"@hooks": resolve(import.meta.dirname, "src/hooks"),
			"@components": resolve(import.meta.dirname, "src/components"),
			"@features": resolve(import.meta.dirname, "src/features"),
			"@routes": resolve(import.meta.dirname, "src/routes"),
			"@assets": resolve(import.meta.dirname, "src/assets"),
			"@providers": resolve(import.meta.dirname, "src/providers"),
		},
	},
});
