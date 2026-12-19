import { describe, expect, test } from "vitest";

import { isValidBRL } from "./brlRegexp";

describe("isValidBRL", () => {
	test.each([
		"R$ 1,00",
		"R$1,00",
		"R$ 1.234,56",
		"R$ 12.345.678,90",
		"  R$ 5,50  ",
	])("%s is valid when it is an amount in BRL", (input) => {
		const valid = isValidBRL(input);

		expect(valid).toBe(true);
	});

	test.each([
		{ input: "1,00", reason: "no currency symbol" },
		{ input: "R$ 1.00", reason: "a dot as the decimal separator" },
		{ input: "R$ 1,0", reason: "one decimal digit" },
		{ input: "R$ ,50", reason: "no integer part" },
		{ input: "", reason: "nothing" },
	])("$input is invalid when it has $reason", ({ input }) => {
		const valid = isValidBRL(input);

		expect(valid).toBe(false);
	});
});
