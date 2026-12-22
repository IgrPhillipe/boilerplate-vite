import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { AppConfig } from "@/config";
import { startApp } from "@/lib/startApp";
import { Providers } from "@/providers";

import { routerOptions } from "./routerOptions";
import { routeTree } from "./routeTree.gen";
import "./styles/index.css";

const router = createRouter({ routeTree, ...routerOptions });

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
