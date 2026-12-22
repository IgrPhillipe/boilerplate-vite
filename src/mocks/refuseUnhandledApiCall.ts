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
	// `error()` only logs: without an answer the request would go on.
	defaults.error();
	const message = `No mock handler for ${method} ${url}`;
	frame.errorWith(
		HttpResponse.json({ statusCode: 501, message }, { status: 501 }),
	);
};
