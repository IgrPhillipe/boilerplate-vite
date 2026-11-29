import { parseEnv } from "@config";
import { describe, expect, it } from "vitest";

describe("parseEnv", () => {
	it("defaults VITE_API_URL to /api when it is unset", () => {
		expect(parseEnv({}).VITE_API_URL).toBe("/api");
	});

	it("defaults VITE_API_URL to /api when it is empty", () => {
		expect(parseEnv({ VITE_API_URL: "  " }).VITE_API_URL).toBe("/api");
	});

	it("keeps a configured VITE_API_URL", () => {
		expect(
			parseEnv({ VITE_API_URL: "https://api.example.com" }).VITE_API_URL,
		).toBe("https://api.example.com");
	});

	it("names the variable in the error message", () => {
		expect(() => parseEnv({ VITE_API_URL: 42 })).toThrow(/VITE_API_URL/);
	});
});
