import { HttpResponse, http as mswHttp } from "msw";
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

import { http } from "./http";

// Node's fetch needs absolute URLs; the browser resolves the default "/api".
vi.mock("@/config", () => ({
	AppConfig: { API_URL: `${window.location.origin}/api` },
}));

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

/** Answers every `method /api/thing` with `status` and counts the requests. */
const answerWith = (method: "get" | "post", status: number) => {
	const calls = { count: 0 };
	server.use(
		mswHttp[method]("*/api/thing", () => {
			calls.count += 1;
			return new HttpResponse(null, { status });
		}),
	);
	return calls;
};

describe("http retry policy", () => {
	test("a GET is sent 3 times when the API keeps answering 503", async () => {
		const calls = answerWith("get", 503);

		const reading = http.get("thing");

		await expect(reading).rejects.toMatchObject({ response: { status: 503 } });
		expect(calls.count).toBe(3);
	});

	test("a POST is sent once when the API answers 503", async () => {
		const calls = answerWith("post", 503);

		const creating = http.post("thing", { json: {} });

		await expect(creating).rejects.toMatchObject({ response: { status: 503 } });
		expect(calls.count).toBe(1);
	});

	test("a GET is sent once when the API answers 404", async () => {
		const calls = answerWith("get", 404);

		const reading = http.get("thing");

		await expect(reading).rejects.toMatchObject({ response: { status: 404 } });
		expect(calls.count).toBe(1);
	});
});
