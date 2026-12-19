import { describe, expect, test } from "vitest";

import { parseEnv } from "./config";

describe("parseEnv", () => {
	test.each([
		{ state: "unset", source: {} },
		{ state: "blank", source: { VITE_API_URL: "  " } },
	])(
		"the API URL defaults to /api when VITE_API_URL is $state",
		({ source }) => {
			const env = parseEnv(source);

			expect(env.VITE_API_URL).toBe("/api");
		},
	);

	test("the API URL is the configured one when VITE_API_URL is set", () => {
		const source = { VITE_API_URL: "https://api.example.com" };

		const env = parseEnv(source);

		expect(env.VITE_API_URL).toBe("https://api.example.com");
	});

	test("the error names the variable when VITE_API_URL isn't a string", () => {
		const source = { VITE_API_URL: 42 };

		const parse = () => parseEnv(source);

		expect(parse).toThrow(/VITE_API_URL/);
	});
});
