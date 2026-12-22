import { setupWorker } from "msw/browser";

import { readStoredValue } from "@/features/shared";

import { failureHandlers } from "./failureHandlers";
import { MOCK_FAILURES_KEY } from "./failures";
import { handlers } from "./handlers";
import { refuseUnhandledApiCall } from "./refuseUnhandledApiCall";

// The failures go first: MSW answers with the first handler that matches.
const worker = setupWorker(
	...failureHandlers(readStoredValue<unknown>(MOCK_FAILURES_KEY, [])),
	...handlers,
);

export const startWorker = () =>
	worker.start({ onUnhandledFrame: refuseUnhandledApiCall });
