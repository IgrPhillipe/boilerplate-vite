import { describe, expect, test } from "vitest";

import { parseNumber } from "./parseNumber";

describe("parseNumber", () => {
	test("a Brazilian number keeps its thousands and decimals", () => {
		const input = "1.234,5";

		const value = parseNumber(input);

		expect(value).toBe(1234.5);
	});

	test.each([
		{ state: "missing", input: undefined },
		{ state: "not a number", input: "1,2,3" },
	])("the result is zero when the input is $state", ({ input }) => {
		const value = parseNumber(input);

		expect(value).toBe(0);
	});
});
