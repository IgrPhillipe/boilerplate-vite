import { afterEach, describe, expect, test, vi } from "vitest";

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

describe("AppConfig.ENABLE_MOCKS", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	test.each([
		{ value: "", enabled: false },
		{ value: "off", enabled: false },
		{ value: "on", enabled: true },
		{ value: " on ", enabled: true },
	])(
		'mocking is $enabled when VITE_ENABLE_MOCKS is "$value"',
		async ({ value, enabled }) => {
			vi.stubEnv("VITE_ENABLE_MOCKS", value);
			vi.resetModules();

			const { AppConfig } = await import("./config");

			expect(AppConfig.ENABLE_MOCKS).toBe(enabled);
		},
	);

	test("parsing fails when VITE_ENABLE_MOCKS is another word", () => {
		const source = { VITE_ENABLE_MOCKS: "true" };

		const parse = () => parseEnv(source);

		expect(parse).toThrow(/VITE_ENABLE_MOCKS must be "on" or "off"/);
	});
});
