import { describe, expect, test } from "vitest";

import { failureUrl, type MockFailure, validMockFailures } from "./failures";

const failure = (overrides: Partial<MockFailure> = {}): MockFailure => ({
	method: "get",
	path: "users",
	status: 503,
	message: "Down",
	...overrides,
});

describe("validMockFailures", () => {
	test("keeps well-formed failures when the stored value is a list of them", () => {
		const stored = [
			failure(),
			failure({ method: "delete", path: "users/:id" }),
		];

		const failures = validMockFailures(stored);

		expect(failures).toEqual(stored);
	});

	test.each([
		{ reason: "not a list", stored: { method: "get" } },
		{ reason: "null", stored: null },
		{ reason: "a string", stored: "broken" },
	])("returns no failures when the stored value is $reason", ({ stored }) => {
		const failures = validMockFailures(stored);

		expect(failures).toEqual([]);
	});

	test.each([
		{ reason: "an unknown method", entry: { ...failure(), method: "trace" } },
		{ reason: "no path", entry: { method: "get", status: 503, message: "x" } },
		{
			reason: "a status that isn't a number",
			entry: { ...failure(), status: "503" },
		},
		{
			reason: "no message",
			entry: { method: "get", path: "users", status: 503 },
		},
		{ reason: "null", entry: null },
		{ reason: "a number", entry: 5 },
	])(
		"leaves out an entry with $reason and keeps the valid one",
		({ entry }) => {
			const valid = failure();

			const failures = validMockFailures([entry, valid]);

			expect(failures).toEqual([valid]);
		},
	);
});

describe("failureUrl", () => {
	test("matches a URL with the parameter filled in when the path has a :param", () => {
		const url = failureUrl(failure({ path: "users/:id" }), { apiUrl: "/api" });

		expect(url.test("http://localhost:5173/api/users/42")).toBe(true);
	});

	test("matches the URL with a query when the path is exact", () => {
		const url = failureUrl(failure(), { apiUrl: "/api" });

		expect(url.test("http://localhost:5173/api/users?page=2")).toBe(true);
	});

	test("doesn't match a URL that only matches when the path's dot is a wildcard", () => {
		const url = failureUrl(failure({ path: "users.json" }), { apiUrl: "/api" });

		expect(url.test("http://localhost:5173/api/usersxjson")).toBe(false);
	});

	test("matches the literal URL when the path has regex characters", () => {
		const url = failureUrl(failure({ path: "users.json" }), { apiUrl: "/api" });

		expect(url.test("http://localhost:5173/api/users.json")).toBe(true);
	});
});

describe("failureUrl under an absolute API URL", () => {
	test.each([
		{ url: "https://api.example.test:8443/v1/users", matches: true },
		{ url: "https://api.example.test:8443/api/users", matches: false },
		{ url: "https://other.example.test/v1/users", matches: false },
		{ url: "https://apiXexample.test:8443/v1/users", matches: false },
	])("says $matches for $url", ({ url, matches }) => {
		const pattern = failureUrl(failure(), {
			apiUrl: "https://api.example.test:8443/v1/",
		});

		expect(pattern.test(url)).toBe(matches);
	});
});
