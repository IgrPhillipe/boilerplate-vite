import { NotFound } from "@/components/NotFound";
import { RouteError } from "@/components/RouteError";
import { queryClient } from "@/lib/queryClient";

/** Every router option but the routes: the app and the test harness share them. */
export const routerOptions = {
	context: { queryClient },
	defaultErrorComponent: RouteError,
	defaultNotFoundComponent: NotFound,
	// A hovered or focused link loads its route ahead. The router keeps no result
	// of its own, so React Query alone decides what is fresh.
	defaultPreload: "intent",
	defaultPreloadStaleTime: 0,
} as const;
