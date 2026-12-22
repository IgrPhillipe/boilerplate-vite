import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
	defaultOptions: {
		// ky is the only retry layer (`./http.ts`): a retry here would multiply it.
		queries: { staleTime: 60_000, retry: false },
		mutations: { retry: false },
	},
});
