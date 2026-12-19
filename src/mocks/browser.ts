import { HttpResponse, http, type RequestHandler } from "msw";
import { setupWorker } from "msw/browser";
import { HttpNetworkFrame } from "msw/experimental";

import { readStoredValue } from "@/features/shared";

import { MOCK_FAILURES_KEY, validMockFailures } from "./failures";
import { handlers } from "./handlers";

/** A handler per stored failure, answering in the API's error shape. A malformed entry is skipped, so the worker still starts. */
const failureHandlers = (): RequestHandler[] =>
	validMockFailures(readStoredValue<unknown>(MOCK_FAILURES_KEY, [])).map(
		({ method, path, status, message }) =>
			http[method](`/api/${path}`, () =>
				HttpResponse.json({ statusCode: status, message }, { status }),
			),
	);

// The failures go first: MSW answers with the first handler that matches.
const worker = setupWorker(...failureHandlers(), ...handlers);

/**
 * A call to the API with no handler is an error, not a pass-through. Anything
 * else, such as Vite's modules and fonts, goes on to the dev server.
 */
export const startWorker = () =>
	worker.start({
		onUnhandledFrame: ({ frame, defaults }) => {
			if (!(frame instanceof HttpNetworkFrame)) return;
			if (new URL(frame.data.request.url).pathname.startsWith("/api/")) {
				defaults.error();
			}
		},
	});
