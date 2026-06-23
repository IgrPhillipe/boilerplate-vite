import ky from "ky";

export const http = ky.create({
	prefix: import.meta.env.VITE_API_URL ?? "/api",
	timeout: 30_000,
	retry: { limit: 2, methods: ["get"] },
});
