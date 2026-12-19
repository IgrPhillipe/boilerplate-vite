import { describe, expect, test } from "vitest";

import { isValidCNJ } from "./cnjRegexp";

describe("isValidCNJ", () => {
	test("a process number in the CNJ mask is valid", () => {
		const valid = isValidCNJ("0000001-02.2026.8.26.0001");

		expect(valid).toBe(true);
	});

	test.each([
		{ input: "00000010220268260001", reason: "no mask" },
		{ input: "0000001-02.2026.8.26.001", reason: "a short last group" },
		{ input: " 0000001-02.2026.8.26.0001", reason: "a leading space" },
		{ input: "000000A-02.2026.8.26.0001", reason: "a letter" },
	])("$input is invalid when it has $reason", ({ input }) => {
		const valid = isValidCNJ(input);

		expect(valid).toBe(false);
	});
});
