import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

import { TIME_ZONE } from "./src/tests/fixtures/clock.ts";

export default defineConfig({
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./vitest.setup.ts"],
		include: ["src/**/*.spec.{ts,tsx}"],
		exclude: ["node_modules"],
		env: { TZ: TIME_ZONE },
		coverage: {
			provider: "v8",
			reportsDirectory: "./test-artifacts/coverage",
			include: ["src/**/*.{ts,tsx}"],
			exclude: [
				"src/routeTree.gen.ts",
				"src/main.tsx",
				"src/**/*.d.ts",
				"src/routes/**",
			],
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
