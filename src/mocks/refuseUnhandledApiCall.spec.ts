import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	test,
	vi,
} from "vitest";

import { refuseUnhandledApiCall } from "./refuseUnhandledApiCall";

// Nothing listens on port 65535: a call that is let through rejects.
const ORIGIN = "http://127.0.0.1:65535";

vi.mock("@/config", () => ({
	AppConfig: { API_URL: "http://127.0.0.1:65535/api" },
}));

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: refuseUnhandledApiCall }));
afterEach(() => {
	vi.restoreAllMocks();
});
afterAll(() => server.close());

describe("refuseUnhandledApiCall", () => {
	test("a call to the API with no handler is logged and answered 501", async () => {
		const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
		const url = `${ORIGIN}/api/accounts/1/close`;

		const response = await fetch(url, { method: "POST" });

		expect(response.status).toBe(501);
		expect(await response.json()).toMatchObject({
			message: `No mock handler for POST ${url}`,
		});
		expect(log).toHaveBeenCalledTimes(1);
	});

	test("a request outside the API is let through", async () => {
		const request = fetch(`${ORIGIN}/src/main.tsx`);

		await expect(request).rejects.toThrow("fetch failed");
	});

	test("a WebSocket connection is let through", () => {
		type Unhandled = Parameters<typeof refuseUnhandledApiCall>[0];
		const defaults = { warn: vi.fn(), error: vi.fn() };
		const frame = { protocol: "ws" } as unknown as Unhandled["frame"];

		void refuseUnhandledApiCall({ frame, defaults });

		expect(defaults.error).not.toHaveBeenCalled();
	});
});
