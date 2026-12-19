import { describe, expect, test } from "vitest";

import { isValidCNPJ } from "./cnpjRegexp";

describe("isValidCNPJ", () => {
	test.each(["00.000.009/0001-00", "00.000.009/0010-93"])(
		"%s is valid when its check digits are right",
		(input) => {
			const valid = isValidCNPJ(input);

			expect(valid).toBe(true);
		},
	);

	test.each([
		{ input: "00.000.009/0001-01", reason: "a wrong second check digit" },
		{ input: "00.000.009/0001-10", reason: "a wrong first check digit" },
		{ input: "11.111.111/1111-11", reason: "one repeated digit" },
		{ input: "00.000.009/0001", reason: "missing digits" },
	])("$input is invalid when it has $reason", ({ input }) => {
		const valid = isValidCNPJ(input);

		expect(valid).toBe(false);
	});
});
