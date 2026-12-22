import { expect, test } from "@/tests/e2e/app";

const FORM = "/src/tests/harness/index.html?path=/form";

test.describe("Forms", () => {
	test("a form shows each field error and sends nothing", async ({ page }) => {
		await page.goto(FORM);

		await page.getByLabel("Name").fill("   ");
		await page.getByLabel("Age").fill("12");
		await page.getByRole("button", { name: "Send" }).click();

		await expect(page.getByText("Name is required")).toBeVisible();
		await expect(page.getByText("Must be 18 or older")).toBeVisible();
		await expect(page.locator("output")).toBeEmpty();
	});

	test("a valid form sends what the schema parsed, not what was typed", async ({
		page,
	}) => {
		await page.goto(FORM);

		await page.getByLabel("Name").fill("  Ada  ");
		await page.getByLabel("Age").fill("36");
		await page.getByRole("button", { name: "Send" }).click();

		await expect(page.locator("output")).toHaveText('{"name":"Ada","age":36}');
	});
});
