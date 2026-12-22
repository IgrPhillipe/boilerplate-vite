import { expect, test } from "@/tests/e2e/app";

const HARNESS = "/src/tests/harness/index.html";

/** React's report of the harness error, which is how a developer sees it. */
const HARNESS_ERROR = /harness failure with a secret-token/;

test.describe("Not found", () => {
	test("an unknown address shows the not-found screen, with a way home", async ({
		page,
	}) => {
		await page.goto("/does-not-exist");

		const heading = page.getByRole("heading", { name: "Page not found" });
		await expect(heading).toBeFocused();
		await page.getByRole("link", { name: "Go to home" }).click();

		await expect(
			page.getByRole("heading", { name: "boilerplate-vite" }),
		).toBeVisible();
	});

	test("a second unknown address takes the focus again", async ({ page }) => {
		await page.goto("/does-not-exist");
		const heading = page.getByRole("heading", { name: "Page not found" });
		await expect(heading).toBeFocused();
		await heading.blur();
		await expect(heading).not.toBeFocused();

		await page.evaluate(() => history.pushState({}, "", "/neither-does-this"));

		await expect(heading).toBeFocused();
	});
});

test.describe("Route errors", () => {
	for (const source of ["loader", "query"]) {
		test(`a failing ${source} shows the error screen, and trying again recovers`, async ({
			app,
			page,
		}) => {
			app.expectError(HARNESS_ERROR);
			await page.goto(`${HARNESS}?path=/${source}`);
			const heading = page.getByRole("heading", {
				name: "Something went wrong",
			});
			await expect(heading).toBeFocused();
			await expect(page.locator("body")).not.toContainText("secret-token");

			await page.evaluate(() => localStorage.setItem("harness-fixed", "yes"));
			await page.getByRole("button", { name: "Try again" }).click();

			await expect(page.getByRole("heading", { name: "Loaded" })).toBeVisible();
		});
	}

	test("the error screen has a way home", async ({ app, page }) => {
		app.expectError(HARNESS_ERROR);
		await page.goto(`${HARNESS}?path=/loader`);

		await page.getByRole("link", { name: "Go to home" }).click();

		await expect(
			page.getByRole("heading", { name: "Harness home" }),
		).toBeVisible();
	});
});
