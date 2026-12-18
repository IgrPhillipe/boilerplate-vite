import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	test,
	vi,
} from "vitest";

import { userHandlers } from "./mocks/handlers";
import {
	createUser,
	deleteUser,
	getUser,
	getUsers,
	updateUser,
} from "./requests";

// Node's fetch needs absolute URLs; the browser resolves the default "/api".
vi.mock("@/config", () => ({
	AppConfig: { API_URL: `${window.location.origin}/api` },
}));

const server = setupServer(...userHandlers);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const recordQuery = () => {
	const recorded = { query: "" };
	server.use(
		http.get("*/api/users", ({ request }) => {
			recorded.query = new URL(request.url).search;
			return HttpResponse.json({ data: [], total: 0 });
		}),
	);
	return recorded;
};

describe("users requests", () => {
	test("getUsers sends page, limit and search as query parameters", async () => {
		const recorded = recordQuery();

		await getUsers({ page: 2, limit: 5, search: "ada" });

		expect(recorded.query).toBe("?page=2&limit=5&search=ada");
	});

	test("getUser reads the user at its own path", async () => {
		const id = "user-7";

		const user = await getUser(id);

		expect(user.id).toBe("user-7");
	});

	test("createUser sends a POST and returns the created user", async () => {
		const input = { email: "new@example.com", password: "fake-password" };

		const user = await createUser(input);

		expect(user).toHaveProperty("id");
	});

	test("updateUser sends a PUT to the user's path and returns the saved user", async () => {
		const input = { id: "user-9", data: { name: "Ada" } };

		const user = await updateUser(input);

		expect(user.id).toBe("user-9");
	});

	test("deleteUser resolves when the API answers 204 No Content", async () => {
		const id = "user-1";

		const deletion = deleteUser(id);

		await expect(deletion).resolves.toBeUndefined();
	});
});
