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

import { userHandlers } from "@/services/users/mocks/handlers";
import { getUser, getUsers } from "@/services/users/requests";

import { apiUrl, isApiRequest } from "./apiUrl";
import { failureHandlers } from "./failureHandlers";

vi.mock("@/config", () => ({
	AppConfig: { API_URL: "https://api.example.test:8443/v1/" },
}));

const server = setupServer(...userHandlers);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("mocks under an absolute API URL", () => {
	test("the handlers answer the requests sent there", async () => {
		const list = await getUsers();
		const user = await getUser("user-7");

		expect(list.total).toBe(2);
		expect(user.id).toBe("user-7");
	});

	test("a forced failure answers the request sent there", async () => {
		server.use(
			...failureHandlers([
				{ method: "get", path: "users/:id", status: 404, message: "Gone" },
			]),
		);

		const reading = getUser("user-7");

		await expect(reading).rejects.toMatchObject({ response: { status: 404 } });
	});

	test("a path is joined with one slash", () => {
		expect(apiUrl("users")).toBe("https://api.example.test:8443/v1/users");
	});

	test.each([
		{ url: "https://api.example.test:8443/v1/things", api: true },
		{ url: "https://api.example.test:8443/other", api: false },
		{ url: `${window.location.origin}/api/users`, api: false },
	])("says $api when asked whether $url is an API request", ({ url, api }) => {
		expect(isApiRequest(url)).toBe(api);
	});
});
