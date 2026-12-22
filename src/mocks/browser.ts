import { setupWorker } from "msw/browser";
import { HttpNetworkFrame } from "msw/experimental";

import { readStoredValue } from "@/features/shared";

import { isApiRequest } from "./apiUrl";
import { failureHandlers } from "./failureHandlers";
import { MOCK_FAILURES_KEY } from "./failures";
import { handlers } from "./handlers";

// The failures go first: MSW answers with the first handler that matches.
const worker = setupWorker(
	...failureHandlers(readStoredValue<unknown>(MOCK_FAILURES_KEY, [])),
	...handlers,
);

/**
 * A call to the API with no handler is an error, not a pass-through. Anything
 * else, such as Vite's modules and fonts, goes on to the dev server.
 */
export const startWorker = () =>
	worker.start({
		onUnhandledFrame: ({ frame, defaults }) => {
			if (!(frame instanceof HttpNetworkFrame)) return;
			if (isApiRequest(frame.data.request.url)) defaults.error();
		},
	});
