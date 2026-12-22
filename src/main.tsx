import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { NotFound } from "@/components/NotFound";
import { RouteError } from "@/components/RouteError";
import { AppConfig } from "@/config";
import { queryClient } from "@/lib/queryClient";
import { startApp } from "@/lib/startApp";
import { Providers } from "@/providers";

import { routeTree } from "./routeTree.gen";
import "./styles/index.css";

const router = createRouter({
	routeTree,
	context: { queryClient },
	defaultErrorComponent: RouteError,
	defaultNotFoundComponent: NotFound,
	// A hovered or focused link loads its route ahead. The router keeps no result
	// of its own, so React Query alone decides what is fresh.
	defaultPreload: "intent",
	defaultPreloadStaleTime: 0,
});

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}

const root = document.getElementById("root")!;

void startApp({
	root,
	// `DEV` is written out here so a build drops the mock code.
	startMocks:
		import.meta.env.DEV && AppConfig.ENABLE_MOCKS
			? async () => {
					const { startWorker } = await import("@/mocks/browser");
					await startWorker();
				}
			: undefined,
	render: () => {
		createRoot(root).render(
			<StrictMode>
				<Providers>
					<RouterProvider router={router} />
				</Providers>
			</StrictMode>,
		);
	},
});
