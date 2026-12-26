import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";
import commonjs from "@rollup/plugin-commonjs"; // Import the plugin

export default defineConfig({
  test: { environment: "jsdom" },
  plugins: [commonjs({ sourceMap: true }), sveltekit()],
});
