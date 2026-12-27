import { fileURLToPath } from "node:url";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

export default defineConfig(({ command }) => ({
  resolve: {
    alias: {
      "app-config": fileURLToPath(
        new URL(`./env/env.${command === "build" ? "staging" : "development"}.ts`, import.meta.url),
      ),
    },
  },
  test: { environment: "jsdom" },
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({
        fallback: "index.html",
        precompress: true,
      }),
    }),
  ],
}));
