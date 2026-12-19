import { describe, expect, test } from "vitest";

import { centsToNumber } from "./centsToNumber";

describe("centsToNumber", () => {
	test("an amount in cents becomes the same amount in reais", () => {
		const cents = 123456;

		const reais = centsToNumber(cents);

		expect(reais).toBe(1234.56);
	});
});
