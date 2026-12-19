import { describe, expect, test } from "vitest";

import { parseBRLInput } from "./parseBRLInput";

describe("parseBRLInput", () => {
	test.each([
		{ input: "123456", expected: "1.234,56" },
		{ input: "R$ 1.234,5", expected: "123,45" },
		{ input: 5, expected: "0,05" },
	])("$input shows as $expected", ({ input, expected }) => {
		const value = parseBRLInput(input);

		expect(value).toBe(expected);
	});

	test("an empty input shows as zero reais", () => {
		const input = undefined;

		const value = parseBRLInput(input);

		expect(value).toBe("0,00");
	});
});
