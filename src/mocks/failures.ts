/**
 * The API calls the mock API fails, as a JSON list of `MockFailure`s in local
 * storage. Journeys set it before the page loads (`app.failWith` in
 * `src/tests/e2e/app.ts`); a developer can set it by hand and reload. The
 * file imports nothing, so Playwright can load it too.
 */
export const MOCK_FAILURES_KEY = "mock-failures";

export type MockFailure = {
	method: "get" | "post" | "put" | "patch" | "delete";
	/** A path under the API, as the mock handlers write it: `users/:id`. */
	path: string;
	status: number;
	message: string;
};
