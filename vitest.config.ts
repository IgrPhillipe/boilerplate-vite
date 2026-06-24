import { resolve } from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./vitest.setup.ts"],
		include: ["src/tests/unit/**/*.{test,spec}.{ts,tsx}"],
		exclude: ["node_modules"],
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
			"@": resolve(__dirname, "src"),
			"@styles": resolve(__dirname, "src/styles"),
			"@services": resolve(__dirname, "src/services"),
			"@config": resolve(__dirname, "src/config"),
			"@lib": resolve(__dirname, "src/lib"),
			"@hooks": resolve(__dirname, "src/hooks"),
			"@components": resolve(__dirname, "src/components"),
			"@features": resolve(__dirname, "src/features"),
			"@routes": resolve(__dirname, "src/routes"),
			"@assets": resolve(__dirname, "src/assets"),
			"@providers": resolve(__dirname, "src/providers"),
		},
	},
});
