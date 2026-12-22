import { AppConfig } from "@/config";

/** A mock handler's URL: `path` under `API_URL`, relative or absolute. */
export const apiUrl = (path: string) =>
	`${AppConfig.API_URL.replace(/\/+$/, "")}/${path}`;

/**
 * Whether a request goes to the API. With the API at the root of the page's own
 * origin nothing tells it apart from the app's files, so nothing counts.
 */
export const isApiRequest = (url: string) => {
	const base = new URL(apiUrl(""), window.location.href).href;
	return base !== `${window.location.origin}/` && url.startsWith(base);
};
