import { describe, expect, test } from "vitest";

import { isValidDate } from "./dateRegexp";

describe("isValidDate", () => {
	test("a leap day is valid in a leap year", () => {
		const input = "29/02/2024";

		const valid = isValidDate(input);

		expect(valid).toBe(true);
	});

	test.each([
		{ input: "29/02/2023", reason: "a leap day outside a leap year" },
		{ input: "31/04/2024", reason: "a day the month doesn't have" },
		{ input: "2024-02-29", reason: "an ISO date" },
	])("$input is invalid when it is $reason", ({ input }) => {
		const valid = isValidDate(input);

		expect(valid).toBe(false);
	});
});
