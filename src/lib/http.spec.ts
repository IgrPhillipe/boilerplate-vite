import { delay, HttpResponse, http as mock } from "msw";
import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	test,
	vi,
} from "vitest";

import { queryClient } from "@/lib/queryClient";
import { gapsOf, settle } from "@/tests/fixtures/retry";

import { http } from "./http";

// Node's fetch needs absolute URLs; the browser resolves the default "/api".
vi.mock("@/config", () => ({
	AppConfig: { API_URL: `${window.location.origin}/api` },
}));

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
beforeEach(() => {
	vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
});
afterEach(() => {
	server.resetHandlers();
	queryClient.clear();
});
afterAll(() => server.close());

/** Answers every call to `thing` with `response` and records when each came. */
const answer = (response: () => Response | Promise<Response>) => {
	const calls: number[] = [];
	server.use(
		mock.all("*/api/thing", () => {
			calls.push(Date.now());
			return response();
		}),
	);
	return calls;
};

const failure = (status: number, headers: Record<string, string> = {}) =>
	answer(() => new HttpResponse(null, { status, headers }));

describe("http", () => {
	test.each([408, 429, 500, 502, 503, 504])(
		"a GET is sent 3 times when the API keeps answering %i",
		async (status) => {
			const calls = failure(status);

			const { error } = await settle(http.get("thing").json());

			expect(error).toMatchObject({ response: { status } });
			expect(calls).toHaveLength(3);
		},
	);

	test.each([400, 401, 403, 404, 409, 413, 422, 501])(
		"a GET is sent once when the API answers %i",
		async (status) => {
			const calls = failure(status);

			await settle(http.get("thing").json());

			expect(calls).toHaveLength(1);
		},
	);

	test("a GET answered 413 is sent once even when it has a Retry-After", async () => {
		const calls = failure(413, { "Retry-After": "1" });

		await settle(http.get("thing").json());

		expect(calls).toHaveLength(1);
	});

	test.each(["post", "put", "delete"] as const)(
		"a %s is sent once when the API answers any retriable status",
		async (method) => {
			const calls = failure(503, { "Retry-After": "1" });

			await settle(http[method]("thing").json());

			expect(calls).toHaveLength(1);
		},
	);

	test.each(["post", "put", "delete"] as const)(
		"a %s is sent once when the network fails",
		async (method) => {
			const calls = answer(() => HttpResponse.error());

			await settle(http[method]("thing").json());

			expect(calls).toHaveLength(1);
		},
	);

	test("a GET is sent 3 times when the network fails", async () => {
		const calls = answer(() => HttpResponse.error());

		await settle(http.get("thing").json());

		expect(calls).toHaveLength(3);
	});

	test("a GET is sent once when it times out", async () => {
		const calls = answer(async () => {
			await delay("infinite");
			return new HttpResponse(null);
		});

		const { error } = await settle(http.get("thing").json());

		expect(error).toMatchObject({ name: "TimeoutError" });
		expect(calls).toHaveLength(1);
	});

	test("a GET is sent once when it is aborted in flight", async () => {
		const controller = new AbortController();
		const calls = answer(async () => {
			controller.abort();
			await delay("infinite");
			return new HttpResponse(null);
		});

		const { error } = await settle(
			http.get("thing", { signal: controller.signal }).json(),
		);

		expect(error).toMatchObject({ name: "AbortError" });
		expect(calls).toHaveLength(1);
	});

	test("a GET isn't sent again when it is aborted while it waits to retry", async () => {
		const controller = new AbortController();
		const calls = failure(503, { "Retry-After": "5" });
		const reading = http.get("thing", { signal: controller.signal }).json();
		const outcome = reading.catch((error: unknown) => error);
		await vi.advanceTimersByTimeAsync(1000);

		controller.abort();
		await vi.runAllTimersAsync();

		await expect(outcome).resolves.toMatchObject({ name: "AbortError" });
		expect(calls).toHaveLength(1);
	});

	test.each([408, 429, 500, 502, 503, 504])(
		"the retries of a %i wait the seconds of Retry-After",
		async (status) => {
			const calls = failure(status, { "Retry-After": "2" });

			await settle(http.get("thing").json());

			expect(gapsOf(calls)).toEqual([2000, 2000]);
		},
	);

	test("the retry waits until the date of Retry-After", async () => {
		vi.setSystemTime(new Date("2026-03-10T12:00:00.000Z"));
		const calls = failure(503, {
			"Retry-After": "Tue, 10 Mar 2026 12:00:03 GMT",
		});

		await settle(http.get("thing").json());

		expect(gapsOf(calls)[0]).toBe(3000);
	});

	test.each([
		{ form: "seconds", value: "3600" },
		{ form: "a date", value: "Fri, 01 Jan 2100 00:00:00 GMT" },
	])(
		"the retries wait 5 seconds when Retry-After is $form far above that",
		async ({ value }) => {
			const calls = failure(503, { "Retry-After": value });

			await settle(http.get("thing").json());

			expect(gapsOf(calls)).toEqual([5000, 5000]);
		},
	);

	test.each(["soon", "1.5", "-1", ""])(
		"the retries back off as without the header when Retry-After is %j",
		async (value) => {
			const calls = failure(503, { "Retry-After": value });

			await settle(http.get("thing").json());

			expect(gapsOf(calls)).toEqual([300, 600]);
		},
	);
});

describe("a failing query", () => {
	test("sends its request function once", async () => {
		const queryFn = vi.fn(() => Promise.reject(new Error("Down")));

		await settle(queryClient.fetchQuery({ queryKey: ["thing"], queryFn }));

		expect(queryFn).toHaveBeenCalledTimes(1);
	});

	test("sends its GET 3 times, not 9, when ky retries it", async () => {
		const calls = failure(503);

		await settle(
			queryClient.fetchQuery({
				queryKey: ["thing"],
				queryFn: () => http.get("thing").json(),
			}),
		);

		expect(calls).toHaveLength(3);
	});
});

describe("a failing mutation", () => {
	test("runs its function once", async () => {
		const mutationFn = vi.fn(() => Promise.reject(new Error("Down")));
		const mutation = queryClient
			.getMutationCache()
			.build(queryClient, { mutationFn });

		await settle(mutation.execute(undefined));

		expect(mutationFn).toHaveBeenCalledTimes(1);
	});
});
