import { HttpResponse } from "msw";
import type { SetupWorker } from "msw/browser";
import { HttpNetworkFrame } from "msw/experimental";

import { isApiRequest } from "./apiUrl";

type OnUnhandledFrame = Extract<
	NonNullable<Parameters<SetupWorker["start"]>[0]>["onUnhandledFrame"],
	(...args: never[]) => unknown
>;

/**
 * A call to the API with no handler is logged and answered 501, so it never
 * reaches a real API. Anything else, such as Vite's modules and fonts, goes on
 * to the dev server.
 */
export const refuseUnhandledApiCall: OnUnhandledFrame = ({
	frame,
	defaults,
}) => {
	if (!(frame instanceof HttpNetworkFrame)) return;
	const { method, url } = frame.data.request;
	if (!isApiRequest(url)) return;
	defaults.error();
	const message = `No mock handler for ${method} ${url}`;
	// MSW lets the request through once this callback returns, even after
	// `frame.errorWith()`, and in Safari that wins the race.
	// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- MSW answers with a rejected response
	return Promise.reject(
		HttpResponse.json({ statusCode: 501, message }, { status: 501 }),
	);
};
