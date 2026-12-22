/**
 * The API calls the mock API fails, as a JSON list of `MockFailure`s in local
 * storage. Journeys set it before the page loads (`app.failWith` in
 * `src/tests/e2e/app.ts`); a developer can set it by hand and reload. The
 * file imports nothing, so Playwright can load it too.
 */
export const MOCK_FAILURES_KEY = "mock-failures";

const METHODS = ["get", "post", "put", "patch", "delete"] as const;

export type MockFailure = {
	method: (typeof METHODS)[number];
	/** A path under the API, as the mock handlers write it: `users/:id`. */
	path: string;
	status: number;
	message: string;
};

const isMockFailure = (value: unknown): value is MockFailure => {
	if (typeof value !== "object" || value === null) return false;
	const { method, path, status, message } = value as Record<string, unknown>;
	return (
		METHODS.some((known) => known === method) &&
		typeof path === "string" &&
		typeof status === "number" &&
		typeof message === "string"
	);
};

/** The failures a stored value holds; anything malformed is left out. */
export const validMockFailures = (stored: unknown): MockFailure[] =>
	Array.isArray(stored) ? stored.filter(isMockFailure) : [];

const escapeRegExp = (text: string) =>
	text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The URL a failure answers, in a log line: `users/:id` under `apiUrl` ->
 * `<apiUrl>/users/<id>`.
 */
export const failureUrl = (
	{ path }: MockFailure,
	{ apiUrl }: { apiUrl: string },
) => {
	const base = escapeRegExp(apiUrl.replace(/\/+$/, ""));
	const rest = escapeRegExp(path).replace(/:[^/]+/g, "[^/?\\s]+");
	return new RegExp(`${base}/${rest}(?=[?\\s]|$)`);
};
