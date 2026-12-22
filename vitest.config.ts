import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

import { TIME_ZONE } from "./src/tests/fixtures/clock.ts";

export default defineConfig({
	test: {
		// The rules run in the browser and read localStorage and window, so they
		// run in jsdom.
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
		},
	},
	resolve: {
		alias: {
			"@": resolve(import.meta.dirname, "src"),
		},
	},
});
