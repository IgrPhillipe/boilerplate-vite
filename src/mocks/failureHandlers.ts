import { HttpResponse, http, type RequestHandler } from "msw";

import { apiUrl } from "./apiUrl";
import { validMockFailures } from "./failures";

/** A handler per stored failure, answering in the API's error shape. A malformed entry is skipped, so the worker still starts. */
export const failureHandlers = (stored: unknown): RequestHandler[] =>
	validMockFailures(stored).map(({ method, path, status, message }) =>
		http[method](apiUrl(path), () =>
			HttpResponse.json({ statusCode: status, message }, { status }),
		),
	);
