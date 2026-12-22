import { test as base, type ConsoleMessage, expect } from "@playwright/test";

import {
	failureUrl,
	MOCK_FAILURES_KEY,
	type MockFailure,
} from "@/mocks/failures";
import { API_URL } from "@/tests/fixtures/api";
import { NOW } from "@/tests/fixtures/clock";

export type App = {
	/**
	 * Makes the mock API answer a call with an error from the next page load on
	 * (the dev-only hook in src/mocks/browser.ts). Its failed response doesn't
	 * fail the test: the journey checks what the user sees for it.
	 */
	failWith: (failure: MockFailure) => Promise<void>;
	/**
	 * Declares a console error the journey provokes on purpose: one that matches
	 * doesn't fail the test, and the test fails if none does.
	 */
	expectError: (pattern: RegExp) => void;
};

/**
 * The browser logs "Failed to load resource" for every response with an error
 * status. These are the ones a journey expects and checks on screen instead,
 * by status and URL. Any other status or URL, a 5xx or a missing asset, still
 * fails. None yet; an app adds one per error its journeys provoke:
 * `{ status: "401", url: /\/api\/auth\/login$/ }`.
 */
const EXPECTED_RESPONSES: { status: string; url: RegExp }[] = [];

const responseStatus = (message: ConsoleMessage) =>
	/^Failed to load resource: the server responded with a status of (\d{3})/.exec(
		message.text(),
	)?.[1];

const isExpectedResponse = (message: ConsoleMessage) =>
	EXPECTED_RESPONSES.some(
		(expected) =>
			expected.status === responseStatus(message) &&
			expected.url.test(message.location().url),
	);

/**
 * The fixture every journey goes through: it starts the page clock at NOW
 * (ticking from there, like Vitest's: a frozen Date breaks code that measures
 * elapsed time) and fails the test on a console error. The time zone, the
 * locale and the blocked network come from playwright.config.ts.
 */
export const test = base.extend<{ app: App }>({
	app: [
		async ({ page }, use) => {
			const errors: string[] = [];
			const failures: MockFailure[] = [];
			const declared: { pattern: RegExp; seen: boolean }[] = [];
			// A forced failure's response, in the console of the page.
			const isForcedFailure = (message: ConsoleMessage) =>
				failures.some((failure) =>
					failureUrl(failure, { apiUrl: API_URL }).test(message.location().url),
				);
			page.on("console", (message) => {
				if (message.type() !== "error") return;
				if (isExpectedResponse(message) || isForcedFailure(message)) return;
				const expected = declared.find(({ pattern }) =>
					pattern.test(message.text()),
				);
				if (expected) {
					expected.seen = true;
					return;
				}
				errors.push(message.text());
			});
			page.on("pageerror", (error) => errors.push(error.message));
			await page.clock.setSystemTime(NOW);

			await use({
				expectError: (pattern) => {
					declared.push({ pattern, seen: false });
				},
				failWith: async (failure) => {
					failures.push(failure);
					await page.addInitScript(
						([key, value]) => localStorage.setItem(key, value),
						[MOCK_FAILURES_KEY, JSON.stringify(failures)],
					);
				},
			});

			expect(errors, "console errors").toEqual([]);
			expect(
				declared.filter(({ seen }) => !seen).map(({ pattern }) => pattern),
				"declared console errors that never showed",
			).toEqual([]);
		},
		{ auto: true },
	],
});

export { expect };
