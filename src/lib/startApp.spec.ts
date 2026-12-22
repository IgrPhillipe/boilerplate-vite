import { afterEach, describe, expect, test, vi } from "vitest";

import { startApp } from "./startApp";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("startApp", () => {
	test("renders only after the mock worker has started", async () => {
		let ready: () => void = () => undefined;
		const startMocks = () =>
			new Promise<void>((resolve) => {
				ready = resolve;
			});
		const render = vi.fn();

		const starting = startApp({
			startMocks,
			render,
			root: document.createElement("div"),
		});
		await Promise.resolve();
		const rendersWhileStarting = render.mock.calls.length;
		ready();
		await starting;

		expect(rendersWhileStarting).toBe(0);
		expect(render).toHaveBeenCalledTimes(1);
	});

	test("renders at once when mocks are off", async () => {
		const render = vi.fn();

		await startApp({ render, root: document.createElement("div") });

		expect(render).toHaveBeenCalledTimes(1);
	});

	test("shows why instead of the app when the mock worker fails", async () => {
		const error = vi
			.spyOn(console, "error")
			.mockImplementation(() => undefined);
		const failure = new Error("no worker script");
		const render = vi.fn();
		const root = document.createElement("div");

		await startApp({
			startMocks: () => Promise.reject(failure),
			render,
			root,
		});

		expect(root.querySelector('[role="alert"]')?.textContent).toContain(
			"VITE_ENABLE_MOCKS=on",
		);
		expect(render).not.toHaveBeenCalled();
		expect(error).toHaveBeenCalledWith(expect.any(String), failure);
	});
});
