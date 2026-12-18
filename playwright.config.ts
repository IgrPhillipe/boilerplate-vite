import { defineConfig, devices } from "@playwright/test";

import { LOCALE, TIME_ZONE } from "./src/tests/fixtures/clock.ts";

export default defineConfig({
	testDir: "./src/tests/e2e",
	tsconfig: "./tsconfig.e2e.json",
	testMatch: "*.e2e.ts",
	fullyParallel: true,
	forbidOnly: true,
	retries: 0,
	outputDir: "./test-artifacts/playwright/results",
	reporter: [["html", { outputFolder: "./test-artifacts/playwright/report" }]],
	use: {
		baseURL: "http://localhost:5173",
		locale: LOCALE,
		timezoneId: TIME_ZONE,
		trace: "retain-on-failure",
	},
	projects: [
		{ name: "chromium", use: { ...devices["Desktop Chrome"] } },
		// { name: "firefox", use: { ...devices["Desktop Firefox"] } },
		// { name: "webkit", use: { ...devices["Desktop Safari"] } },
	],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:5173",
		reuseExistingServer: !process.env.CI,
	},
});
