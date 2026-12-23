import { AppConfig } from "@/config";

/** A mock handler's URL: `path` under `API_URL`, relative or absolute. */
export const apiUrl = (path: string) =>
	`${AppConfig.API_URL.replace(/\/+$/, "")}/${path}`;
