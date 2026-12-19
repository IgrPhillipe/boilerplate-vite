import { afterEach, describe, expect, test, vi } from "vitest";

import { readStoredValue, writeStoredValue } from "./storedValue";

afterEach(() => {
	vi.unstubAllGlobals();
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

describe("without a window", () => {
	test("reading returns the fallback when there is no window", () => {
		vi.stubGlobal("window", undefined);

		const value = readStoredValue("theme", "light");

		expect(value).toBe("light");
	});

	test("writing does nothing when there is no window", () => {
		vi.stubGlobal("window", undefined);

		const writing = () => writeStoredValue("theme", "dark");

		expect(writing).not.toThrow();
	});
});

describe("writeStoredValue", () => {
	test("the value reads back equal when read under the same key", () => {
		const filters = { status: "active", page: 2 };

		writeStoredValue("filters", filters);

		expect(readStoredValue("filters", {})).toEqual(filters);
	});
});
