import { rm } from "node:fs/promises";
import { resolve } from "node:path";

import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

/** Vite copies `public/` into a build as is; the mock worker stays out of it. */
const excludeMockWorker = (): Plugin => {
	let outDir = "";
	return {
		name: "exclude-mock-worker",
		apply: "build",
		configResolved: (config) => {
			outDir = resolve(config.root, config.build.outDir);
		},
		closeBundle: () =>
			rm(resolve(outDir, "mockServiceWorker.js"), { force: true }),
	};
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
	// Read by this file only: without the VITE_ prefix it can't reach the bundle.
	const { API_PROXY_TARGET } = loadEnv(mode, import.meta.dirname, "API_");

	return {
		plugins: [
			tanstackRouter({ target: "react", autoCodeSplitting: true }),
			react(),
			babel({ presets: [reactCompilerPreset()] }),
			tailwindcss(),
			excludeMockWorker(),
		],
		resolve: {
			alias: {
				"@": resolve(import.meta.dirname, "src"),
			},
		},
		server: {
			// With mocks off, `/api` reaches a local API from the app's own origin.
			// `pnpm preview` proxies the same way.
			proxy: {
				"^/api/": {
					target: API_PROXY_TARGET || "http://localhost:3001",
					changeOrigin: true,
					rewrite: (path) => path.replace(/^\/api/, ""),
				},
			},
		},
	};
});
