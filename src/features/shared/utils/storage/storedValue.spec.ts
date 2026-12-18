import { afterEach, describe, expect, test } from "vitest";

import { readStoredValue, writeStoredValue } from "./storedValue";

afterEach(() => {
	localStorage.clear();
});

describe("readStoredValue", () => {
	test("returns the fallback when nothing is stored under the key", () => {
		const key = "theme";

		const value = readStoredValue(key, "light");

		expect(value).toBe("light");
	});

	test("returns the fallback when the stored value isn't valid JSON", () => {
		localStorage.setItem("theme", "{broken");

		const value = readStoredValue("theme", "light");

		expect(value).toBe("light");
	});
});

describe("writeStoredValue", () => {
	test("the value reads back equal when read under the same key", () => {
		const filters = { status: "active", page: 2 };

		writeStoredValue("filters", filters);

		expect(readStoredValue("filters", {})).toEqual(filters);
	});
});
