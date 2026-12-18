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
		{ input: "111.444.777-36", reason: "a wrong check digit" },
		{ input: "111.111.111-11", reason: "one repeated digit" },
		{ input: "111.444.777", reason: "missing digits" },
	])("$input is invalid when it has $reason", ({ input }) => {
		const valid = isValidCPF(input);

		expect(valid).toBe(false);
	});
});
