import { describe, expect, test } from "vitest";

import { toBRL } from "./toBRL";

describe("toBRL", () => {
	test.each([
		{ value: 1234.56, expected: "R$ 1.234,56" },
		{ value: -0.5, expected: "-R$ 0,50" },
		{ value: 0.005, expected: "R$ 0,01" },
	])("$value formats as $expected", ({ value, expected }) => {
		const text = toBRL(value);

		expect(text).toBe(expected);
	});
});
