import { setupWorker } from "msw/browser";

import { failureHandlers } from "./failureHandlers";
import { MOCK_FAILURES_KEY } from "./failures";
import { handlers } from "./handlers";
import { refuseUnhandledApiCall } from "./refuseUnhandledApiCall";

const readFailures = (): unknown => {
	try {
		return JSON.parse(localStorage.getItem(MOCK_FAILURES_KEY) ?? "[]");
	} catch {
		return [];
	}
};

// The failures go first: MSW answers with the first handler that matches.
const worker = setupWorker(...failureHandlers(readFailures()), ...handlers);

export const startWorker = () =>
	worker.start({ onUnhandledFrame: refuseUnhandledApiCall });
