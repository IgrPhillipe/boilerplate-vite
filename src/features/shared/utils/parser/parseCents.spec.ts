import { describe, expect, test } from "vitest";

import { parseCents } from "./parseCents";

describe("parseCents", () => {
	test.each([
		{ input: "1.234,56", expected: 1234.56 },
		{ input: "R$ 0,05", expected: 0.05 },
		{ input: "12", expected: 0.12 },
	])("$input parses to $expected", ({ input, expected }) => {
		const value = parseCents(input);

		expect(value).toBe(expected);
	});

	test("an input without digits parses to zero", () => {
		const input = "abc";

		const value = parseCents(input);

		expect(value).toBe(0);
	});
});
