import { expect, test } from "@/tests/e2e/app";

const ROUTES = [{ path: "/", heading: "boilerplate-vite" }];

test.describe("Routes", () => {
	for (const { path, heading } of ROUTES) {
		test(`${path} opens with its heading and no console error`, async ({
			page,
		}) => {
			await page.goto(path);

			await expect(page.getByRole("heading", { name: heading })).toBeVisible();
		});
	}
});
