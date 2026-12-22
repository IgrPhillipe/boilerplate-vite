import { describe, expect, test } from "vitest";

import { parseEnv } from "./config";

describe("parseEnv", () => {
	test("calls /api with mocks off when the variables are unset", () => {
		const env = parseEnv({});

		expect(env).toEqual({ VITE_API_URL: "/api", VITE_ENABLE_MOCKS: "" });
	});

	test.each([
		{ name: "VITE_API_URL", value: 42 },
		{ name: "VITE_ENABLE_MOCKS", value: "true" },
	])("throws naming $name when it is $value", ({ name, value }) => {
		const source = { [name]: value };

		const parse = () => parseEnv(source);

		expect(parse).toThrow(name);
	});
});
