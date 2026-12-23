import { expect, test } from "@/tests/e2e/app";

test.describe("App", () => {
	test("the home page opens with its heading", async ({ page }) => {
		await page.goto("/");

		await expect(
			page.getByRole("heading", { name: "boilerplate-vite" }),
		).toBeVisible();
	});

	test("an unknown address shows the not-found screen, with a way home", async ({
		page,
	}) => {
		await page.goto("/does-not-exist");
		await expect(
			page.getByRole("heading", { name: "Page not found" }),
		).toBeVisible();

		await page.getByRole("link", { name: "Go to home" }).click();

		await expect(
			page.getByRole("heading", { name: "boilerplate-vite" }),
		).toBeVisible();
	});
});
