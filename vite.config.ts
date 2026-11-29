import { resolve } from "node:path";

import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [
		tanstackRouter({ target: "react", autoCodeSplitting: true }),
		react(),
		babel({ presets: [reactCompilerPreset()] }),
		tailwindcss(),
	],
	resolve: {
		alias: {
			"@": resolve(import.meta.dirname, "src"),
			"@styles": resolve(import.meta.dirname, "src/styles"),
			"@services": resolve(import.meta.dirname, "src/services"),
			"@config": resolve(import.meta.dirname, "src/config"),
			"@lib": resolve(import.meta.dirname, "src/lib"),
			"@hooks": resolve(import.meta.dirname, "src/hooks"),
			"@components": resolve(import.meta.dirname, "src/components"),
			"@features": resolve(import.meta.dirname, "src/features"),
			"@routes": resolve(import.meta.dirname, "src/routes"),
			"@assets": resolve(import.meta.dirname, "src/assets"),
			"@providers": resolve(import.meta.dirname, "src/providers"),
		},
	},
});
