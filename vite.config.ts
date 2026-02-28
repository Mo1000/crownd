import { cloudflare } from "@cloudflare/vite-plugin";
import contentCollections from "@content-collections/vite";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import viteReact from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const config = defineConfig({
	plugins: [
		devtools(),
		cloudflare({ viteEnvironment: { name: "ssr" } }),
		contentCollections(),
		tsconfigPaths({ projects: ["./tsconfig.json"] }),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
	],
	resolve: {
		alias: {
			"better-sqlite3": path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
			mysql2: path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
			mysql: path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
			tedious: path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
			"pg-query-stream": path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
			sqlite3: path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
			oracledb: path.resolve(__dirname, "src/lib/stubs/db-stub.ts"),
		},
	},
	optimizeDeps: {
		exclude: ["@mikro-orm/core", "@mikro-orm/postgresql"],
	},
});

export default config;
