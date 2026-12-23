import ky from "ky";

import { AppConfig } from "@/config";

/**
 * The only retry layer (React Query retries nothing, `./queryClient.ts`): ky's
 * own rules, up to two more tries of a call that is safe to send again.
 * `totalTimeout` bounds the whole call, a long `Retry-After` included, so it
 * replaces the per-attempt `timeout`.
 */
export const http = ky.create({
	prefix: AppConfig.API_URL,
	// Resolve a relative API_URL (the default "/api") against the current page.
	// Browsers do this on their own; jsdom needs it spelled out.
	baseUrl: globalThis.location?.href,
	timeout: false,
	totalTimeout: 30_000,
	retry: 2,
});
