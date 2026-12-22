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

import { ApiResponseError } from "@/lib/apiResponse";
import { makeUserList } from "@/services/users/mocks/factories";
import { userHandlers } from "@/services/users/mocks/handlers";

import { getUsers } from "./requests";

// Node's fetch needs absolute URLs; the browser resolves the default "/api".
vi.mock("@/config", () => ({
	AppConfig: { API_URL: `${window.location.origin}/api` },
}));

const server = setupServer(...userHandlers);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Short, and first in a body that isn't JSON: the parser's message quotes only
// the start of the body.
const SECRET = "s3cr3t";

describe("getUsers", () => {
	test("returns the list when the answer matches the schema", async () => {
		const users = await getUsers();

		expect(users).toEqual(makeUserList());
	});

	test.each([
		{ body: "outside the schema", answer: JSON.stringify({ data: SECRET }) },
		{ body: "not JSON", answer: SECRET },
	])(
		"rejects without quoting the answer when it is $body",
		async ({ answer }) => {
			server.use(http.get("*/api/users", () => new HttpResponse(answer)));

			const error = await getUsers().catch((reason: Error) => reason);

			expect(error).toBeInstanceOf(ApiResponseError);
			expect(error).toMatchObject({ endpoint: "GET users" });
			expect(String((error as Error).stack)).not.toContain(SECRET);
			expect(JSON.stringify(error)).not.toContain(SECRET);
			expect(error).not.toHaveProperty("cause");
		},
	);

	test("rejects with the API's status when the API answers an error", async () => {
		server.use(
			http.get("*/api/users", () => new HttpResponse(null, { status: 404 })),
		);

		const reading = getUsers();

		await expect(reading).rejects.toMatchObject({ response: { status: 404 } });
	});
});
