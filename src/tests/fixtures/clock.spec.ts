import { describe, expect, test, vi } from "vitest";

import { NOW } from "./clock";

describe("the Vitest clock", () => {
	test("the date starts at NOW when a spec begins", () => {
		const started = Date.now();

		expect(started).toBeGreaterThanOrEqual(NOW.getTime());
		expect(started).toBeLessThan(NOW.getTime() + 5_000);
	});

	test("the date moves forward when real time passes", async () => {
		const before = Date.now();

		const later = vi.waitFor(() => {
			expect(Date.now()).toBeGreaterThan(before);
		});

		await expect(later).resolves.toBeUndefined();
	});

	test("the local time zone is UTC-3 when Node reads TIME_ZONE", () => {
		const offsetInMinutes = NOW.getTimezoneOffset();

		expect(offsetInMinutes).toBe(180);
	});
});
