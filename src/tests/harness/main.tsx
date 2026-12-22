/**
 * A page for journeys only, with the app's providers, styles and router options
 * around routes the app doesn't have. The dev server serves it; a build takes
 * `index.html` alone, so none of it ships. `?path=` picks the route.
 */
import { useSuspenseQuery } from "@tanstack/react-query";
import {
	createMemoryHistory,
	createRootRouteWithContext,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider,
} from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Providers } from "@/providers";
import { routerOptions } from "@/routerOptions";
import "@/styles/index.css";

import { FormScreen } from "./FormScreen";

/** The routes throw until a journey sets this key in local storage. */
const FIXED_KEY = "harness-fixed";

/** The error carries what the screen must never show. */
const read = () => {
	if (!localStorage.getItem(FIXED_KEY)) {
		throw new Error("harness failure with a secret-token");
	}
	return "Loaded";
};

const statusQuery = {
	queryKey: ["harness"],
	queryFn: () => Promise.resolve().then(read),
};

const root = createRootRouteWithContext<typeof routerOptions.context>()({
	component: () => <Outlet />,
});

const home = createRoute({
	getParentRoute: () => root,
	path: "/",
	component: () => <h1>Harness home</h1>,
});

const loader = createRoute({
	getParentRoute: () => root,
	path: "/loader",
	loader: ({ context }) => context.queryClient.ensureQueryData(statusQuery),
	component: () => <h1>{loader.useLoaderData()}</h1>,
});

// eslint-disable-next-line react-refresh/only-export-components -- journeys load this page whole
const QueryScreen = () => <h1>{useSuspenseQuery(statusQuery).data}</h1>;

const query = createRoute({
	getParentRoute: () => root,
	path: "/query",
	component: QueryScreen,
});

const form = createRoute({
	getParentRoute: () => root,
	path: "/form",
	component: FormScreen,
});

const router = createRouter({
	routeTree: root.addChildren([home, loader, query, form]),
	history: createMemoryHistory({
		initialEntries: [new URLSearchParams(location.search).get("path") ?? "/"],
	}),
	...routerOptions,
});

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<Providers>
			<RouterProvider router={router} />
		</Providers>
	</StrictMode>,
);
