import { MOCK_FAILURES_KEY } from "@/mocks/failures";
import { expect, test } from "@/tests/e2e/app";
import { NOW, TIME_ZONE } from "@/tests/fixtures/clock";

test.describe("App fixture", () => {
	test("the page clock starts at NOW in TIME_ZONE and moves forward when a page loads", async ({
		page,
	}) => {
		await page.goto("/");
		const started = await page.evaluate(() => Date.now());

		const zone = await page.evaluate(
			() => Intl.DateTimeFormat().resolvedOptions().timeZone,
		);

		expect(started).toBeGreaterThanOrEqual(NOW.getTime());
		expect(started).toBeLessThan(NOW.getTime() + 30_000);
		expect(zone).toBe(TIME_ZONE);
		await expect
			.poll(() => page.evaluate(() => Date.now()))
			.toBeGreaterThan(started);
	});

	test("failWith answers the call with the error when the page asks for it", async ({
		app,
		page,
	}) => {
		await app.failWith({
			method: "get",
			path: "users",
			status: 503,
			message: "Down for maintenance",
		});
		await page.goto("/");
		await expect(page.getByRole("heading")).toBeVisible();

		const answer = await page.evaluate(async () => {
			const response = await fetch("/api/users");
			return {
				status: response.status,
				body: (await response.json()) as unknown,
			};
		});

		expect(answer).toEqual({
			status: 503,
			body: { statusCode: 503, message: "Down for maintenance" },
		});
	});

	test("the mock API still starts when the stored failures are malformed", async ({
		page,
	}) => {
		await page.addInitScript(
			([key, value]) => localStorage.setItem(key, value),
			[
				MOCK_FAILURES_KEY,
				JSON.stringify([null, 5, { method: "trace", path: "users" }]),
			],
		);
		await page.goto("/");
		await expect(page.getByRole("heading")).toBeVisible();

		const status = await page.evaluate(
			async () => (await fetch("/api/users")).status,
		);

		expect(status).toBe(200);
	});
});
