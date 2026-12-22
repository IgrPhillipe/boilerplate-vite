import { rm } from "node:fs/promises";
import { resolve } from "node:path";

import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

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
export default defineConfig(() => {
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
	};
});
