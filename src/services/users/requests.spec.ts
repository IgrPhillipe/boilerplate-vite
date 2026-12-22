import { HTTPError } from "ky";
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
import { queryClient } from "@/lib/queryClient";
import { makeUser, makeUserList } from "@/services/users/mocks/factories";
import { userHandlers } from "@/services/users/mocks/handlers";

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

type SentRequest = {
	method: string;
	path: string;
	query: string;
	body: unknown;
};

/** Answers `method path` with `response` and records the request it gets. */
const recordRequest = (
	method: "get" | "post" | "put" | "delete",
	path: string,
	response: Response = HttpResponse.json(makeUser()),
) => {
	const sent: SentRequest = {
		method: "",
		path: "",
		query: "",
		body: undefined,
	};
	server.use(
		http[method](path, async ({ request }) => {
			const url = new URL(request.url);
			sent.method = request.method;
			sent.path = url.pathname;
			sent.query = url.search;
			const text = await request.text();
			sent.body = text ? JSON.parse(text) : undefined;
			return response.clone();
		}),
	);
	return sent;
};

describe("getUsers", () => {
	test("sends page, limit and search as query parameters when given params", async () => {
		const sent = recordRequest(
			"get",
			"*/api/users",
			HttpResponse.json(makeUserList()),
		);

		await getUsers({ page: 2, limit: 5, search: "ada" });

		expect(sent.query).toBe("?page=2&limit=5&search=ada");
	});

	test("sends no query when called without params", async () => {
		const sent = recordRequest(
			"get",
			"*/api/users",
			HttpResponse.json(makeUserList()),
		);

		await getUsers();

		expect(sent.query).toBe("");
	});
});

describe("an email z.email() refuses", () => {
	test.each(["josé@example.com", "a!b@example.com"])(
		"the list loads when a user has the email %s",
		async (email) => {
			const list = { data: [makeUser(), makeUser({ email })], total: 2 };
			recordRequest("get", "*/api/users", HttpResponse.json(list));

			const users = await getUsers();

			expect(users).toEqual(list);
		},
	);
});

describe("getUser", () => {
	test("reads the user with a GET at its own path", async () => {
		const sent = recordRequest("get", "*/api/users/:id");

		await getUser("user-7");

		expect(sent).toMatchObject({ method: "GET", path: "/api/users/user-7" });
	});

	test("rejects with the API's status when the user doesn't exist", async () => {
		recordRequest(
			"get",
			"*/api/users/:id",
			new HttpResponse(null, { status: 404 }),
		);

		const reading = getUser("missing");

		await expect(reading).rejects.toMatchObject({ response: { status: 404 } });
	});
});

describe("createUser", () => {
	test("sends the input as the JSON body of a POST to /users", async () => {
		const sent = recordRequest("post", "*/api/users");
		const input = { email: "new@example.com", password: "fake-password" };

		await createUser(input);

		expect(sent).toEqual({
			method: "POST",
			path: "/api/users",
			query: "",
			body: input,
		});
	});
});

describe("updateUser", () => {
	test("sends the data without the id as the body of a PUT to the user's path", async () => {
		const sent = recordRequest("put", "*/api/users/:id");

		await updateUser({ id: "user-9", data: { name: "Ada" } });

		expect(sent).toEqual({
			method: "PUT",
			path: "/api/users/user-9",
			query: "",
			body: { name: "Ada" },
		});
	});
});

describe("deleteUser", () => {
	test("sends a DELETE to the user's path and resolves when the API answers 204", async () => {
		const sent = recordRequest(
			"delete",
			"*/api/users/:id",
			new HttpResponse(null, { status: 204 }),
		);

		const deletion = deleteUser("user-1");

		await expect(deletion).resolves.toBeUndefined();
		expect(sent).toMatchObject({ method: "DELETE", path: "/api/users/user-1" });
	});
});

// Short, and first in a body that isn't JSON: the parser's message quotes only
// the start of the body.
const SECRET = "s3cr3t";

/** All an error holds, as text. */
const everythingOn = (error: unknown) => {
	const { message, stack, cause } = error as Error;
	return [message, stack, String(cause), JSON.stringify(error)].join("\n");
};

describe("an answer outside the schema", () => {
	test.each([
		{
			call: "getUsers",
			method: "get",
			path: "*/api/users",
			send: () => getUsers({ search: "ada" }),
			endpoint: "GET users",
		},
		{
			call: "getUser",
			method: "get",
			path: "*/api/users/:id",
			send: () => getUser("user-7"),
			endpoint: "GET users/user-7",
		},
		{
			call: "createUser",
			method: "post",
			path: "*/api/users",
			send: () => createUser({ email: "a@example.com", password: "fake" }),
			endpoint: "POST users",
		},
		{
			call: "updateUser",
			method: "put",
			path: "*/api/users/:id",
			send: () => updateUser({ id: "user-7", data: { name: "Ada" } }),
			endpoint: "PUT users/user-7",
		},
	] as const)(
		"$call rejects with an ApiResponseError that names $endpoint and not the data",
		async ({ method, path, send, endpoint }) => {
			recordRequest(method, path, HttpResponse.json({ email: SECRET }));

			const error = await send().catch((reason: unknown) => reason);

			expect(error).toBeInstanceOf(ApiResponseError);
			expect(error).not.toBeInstanceOf(HTTPError);
			expect(error).toMatchObject({ endpoint });
			expect(everythingOn(error)).not.toContain(SECRET);
		},
	);

	test.each([
		{ body: "not JSON", response: new HttpResponse(SECRET) },
		{ body: "empty", response: new HttpResponse(null, { status: 200 }) },
	])(
		"getUser rejects with an ApiResponseError when the body is $body",
		async ({ response }) => {
			recordRequest("get", "*/api/users/:id", response);

			const error = await getUser("user-7").catch((reason: unknown) => reason);

			expect(error).toBeInstanceOf(ApiResponseError);
			expect(everythingOn(error)).not.toContain(SECRET);
		},
	);

	test("the request is sent once", async () => {
		let calls = 0;
		server.use(
			http.get("*/api/users", () => {
				calls += 1;
				return HttpResponse.json({ data: "nope" });
			}),
		);

		await queryClient
			.fetchQuery({ queryKey: ["users"], queryFn: () => getUsers() })
			.catch(() => undefined);

		expect(calls).toBe(1);
	});
});
