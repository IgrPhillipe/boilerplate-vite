import { defineConfig, devices } from "@playwright/test";

import { API_URL } from "./src/tests/fixtures/api.ts";
import { LOCALE, TIME_ZONE } from "./src/tests/fixtures/clock.ts";

// The runner's own Node process, next to the browser's `timezoneId` below.
process.env.TZ = TIME_ZONE;

// The only hosts a journey reaches: the dev server.
const ALLOWED_HOSTS = ["localhost"];

export default defineConfig({
	testDir: "./src/tests/e2e",
	tsconfig: "./tsconfig.e2e.json",
	// Flat <area>.e2e.ts files only: a nested file is not picked up. The glob is
	// relative to this file; "*.e2e.ts" alone also matches nested files.
	testMatch: "src/tests/e2e/*.e2e.ts",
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
		// No real network: every host but the allowed ones fails to resolve, so a
		// request elsewhere logs a console error the app fixture fails on. Unlike
		// page.route, this also covers the requests MSW's service worker sends on.
		launchOptions: {
			args: [
				`--host-resolver-rules=MAP * ~NOTFOUND, ${ALLOWED_HOSTS.map((host) => `EXCLUDE ${host}`).join(", ")}`,
			],
		},
	},
	projects: [
		{ name: "chromium", use: { ...devices["Desktop Chrome"] } },
		// { name: "firefox", use: { ...devices["Desktop Firefox"] } },
		// { name: "webkit", use: { ...devices["Desktop Safari"] } },
	],
	webServer: {
		command: "pnpm dev",
		url: "http://localhost:5173",
		// A dev server already running has the developer's .env, not this `env`.
		reuseExistingServer: false,
		// Journeys use the mock API: a developer's .env can't point them at a real one.
		env: { VITE_API_URL: API_URL, VITE_ENABLE_MOCKS: "on", TZ: TIME_ZONE },
	},
});
