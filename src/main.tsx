import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Providers } from "@/providers";

import { routeTree } from "./routeTree.gen";
import "./styles/index.css";

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}

const enableMocking = async (): Promise<void> => {
	if (!import.meta.env.DEV) return;

	const { worker } = await import("@/mocks/browser");

	await worker.start({ onUnhandledFrame: "bypass" });
};

enableMocking()
	.catch((error: unknown) => {
		console.error("[MSW] Mocking disabled:", error);
	})
	.finally(() => {
		createRoot(document.getElementById("root")!).render(
			<StrictMode>
				<Providers>
					<RouterProvider router={router} />
				</Providers>
			</StrictMode>,
		);
	});
