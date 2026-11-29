import { userHandlers } from "@services/users/mocks/handlers";
import { deleteUser, getUsers, updateUser } from "@services/users/requests";
import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	it,
	vi,
} from "vitest";

// Node's fetch needs absolute URLs; the browser resolves the default "/api".
vi.mock("@/config", () => ({
	AppConfig: { API_URL: `${window.location.origin}/api` },
}));

const server = setupServer(...userHandlers);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("users requests", () => {
	it("reads the { data, total } page that boilerplate-nest returns", async () => {
		const page = await getUsers();

		expect(page.total).toBe(2);
		expect(page.data.map((user) => user.email)).toEqual([
			"alice@example.com",
			"bob@example.com",
		]);
	});

	it("sends page, limit and search as query parameters", async () => {
		let query = "";
		server.use(
			http.get("*/api/users", ({ request }) => {
				query = new URL(request.url).search;
				return HttpResponse.json({ data: [], total: 0 });
			}),
		);

		await getUsers({ page: 2, limit: 5, search: "ada" });

		expect(query).toBe("?page=2&limit=5&search=ada");
	});

	it("updates a user with PUT", async () => {
		const user = await updateUser({ id: "user-9", data: { name: "Ada" } });

		expect(user.id).toBe("user-9");
	});

	it("deletes a user that answers 204 No Content", async () => {
		await expect(deleteUser("user-1")).resolves.toBeUndefined();
	});
});
