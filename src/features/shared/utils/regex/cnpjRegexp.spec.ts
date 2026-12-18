import { describe, expect, test } from "vitest";

import { isValidCNPJ } from "./cnpjRegexp";

describe("isValidCNPJ", () => {
	test.each(["11.222.333/0001-81", "11.222.333/0019-00"])(
		"%s is valid when its check digits are right",
		(input) => {
			const valid = isValidCNPJ(input);

			expect(valid).toBe(true);
		},
	);

	test.each([
		{ input: "11.222.333/0001-80", reason: "a wrong second check digit" },
		{ input: "11.222.333/0001-91", reason: "a wrong first check digit" },
		{ input: "11.111.111/1111-11", reason: "one repeated digit" },
		{ input: "11.222.333/0001", reason: "missing digits" },
	])("$input is invalid when it has $reason", ({ input }) => {
		const valid = isValidCNPJ(input);

		expect(valid).toBe(false);
	});
});
