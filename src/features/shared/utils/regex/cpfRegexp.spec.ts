import { describe, expect, test } from "vitest";

import { isValidCPF } from "./cpfRegexp";

describe("isValidCPF", () => {
	test.each(["111.444.777-35", "123.456.789-09"])(
		"%s is valid when its check digits are right",
		(input) => {
			const valid = isValidCPF(input);

			expect(valid).toBe(true);
		},
	);

	test.each([
		{ input: "000.071.271-03", digit: "first" },
		{ input: "000.126.704-30", digit: "second" },
	])(
		"$input is valid when the remainder is 10 and the $digit check digit is 0",
		({ input }) => {
			const valid = isValidCPF(input);

			expect(valid).toBe(true);
		},
	);

	test.each([
		{
			input: "000.071.271-13",
			reason: "a first digit that isn't 0 when the remainder is 10",
		},
		{
			input: "000.126.704-31",
			reason: "a second digit that isn't 0 when the remainder is 10",
		},
		{ input: "111.444.777-36", reason: "a wrong check digit" },
		{ input: "111.111.111-11", reason: "one repeated digit" },
		{ input: "111.444.777", reason: "missing digits" },
	])("$input is invalid when it has $reason", ({ input }) => {
		const valid = isValidCPF(input);

		expect(valid).toBe(false);
	});
});
