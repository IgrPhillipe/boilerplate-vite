import ky from "ky";

import { AppConfig } from "@/config";

/** The statuses that may pass on another try; so may a network failure. */
const RETRY_STATUSES = [408, 429, 500, 502, 503, 504];

/** The longest `Retry-After` a retry waits; a longer one is cut to this. */
const MAX_RETRY_AFTER_MS = 5_000;

/**
 * The only retry layer (React Query retries nothing, `./queryClient.ts`): a GET
 * that fails on the network or with a retriable status is sent twice more, after
 * the response's `Retry-After` or ky's backoff (0.3 s, 0.6 s). Other methods,
 * timeouts and aborted calls are not retried.
 */
export const http = ky.create({
	prefix: AppConfig.API_URL,
	// Resolve a relative API_URL (the default "/api") against the current page.
	// Browsers do this on their own; jsdom needs it spelled out.
	baseUrl: globalThis.location?.href,
	timeout: 30_000,
	retry: {
		limit: 2,
		methods: ["get"],
		statusCodes: RETRY_STATUSES,
		afterStatusCodes: RETRY_STATUSES,
		maxRetryAfter: MAX_RETRY_AFTER_MS,
	},
});
