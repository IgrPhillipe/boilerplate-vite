import { test as base, expect } from "@playwright/test";

import { NOW } from "@/tests/fixtures/clock";

const isLocal = (url: URL) =>
	url.hostname === "localhost" || url.hostname === "127.0.0.1";

/**
 * The fixture every journey goes through: it fixes the clock, aborts requests
 * to any host but the dev server, and fails the test on a console error.
 */
export const test = base.extend<{ app: void }>({
	app: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on("console", (message) => {
				if (message.type() === "error") errors.push(message.text());
			});
			page.on("pageerror", (error) => errors.push(error.message));
			await page.clock.setFixedTime(NOW);
			await page.route(
				(url) => !isLocal(url),
				(route) => route.abort("blockedbyclient"),
			);

			await use();

			expect(errors, "console errors").toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };
