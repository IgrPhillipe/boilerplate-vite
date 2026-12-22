import { test as base, expect } from "@playwright/test";

import { NOW } from "@/tests/fixtures/clock";

/**
 * The fixture every journey goes through: it starts the page clock at NOW
 * (ticking from there, like Vitest's: a frozen Date breaks code that measures
 * elapsed time) and fails the test on a console error. The time zone, the
 * locale and the blocked network come from playwright.config.ts.
 */
export const test = base.extend<{ app: undefined }>({
	app: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on("console", (message) => {
				if (message.type() === "error") errors.push(message.text());
			});
			page.on("pageerror", (error) => errors.push(error.message));
			await page.clock.setSystemTime(NOW);

			await use(undefined);

			expect(errors, "console errors").toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };
