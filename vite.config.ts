/// <reference types="@vitejs/devtools-kit" />
import { inspectComponents } from "./devtools/instrument.ts";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

const electroBlocksDevTools: Plugin = {
  name: "electroblocks-devtools",
  apply: "serve",
  devtools: {
    setup(ctx) {
      ctx.docks.register({
        id: "electroblocks-state",
        title: "ElectroBlocks State",
        icon: "ph:cpu-duotone",
        type: "iframe",
        url: "/__electroblocks/state",
      });
      ctx.docks.register({
        id: "electroblocks-docs",
        title: "ElectroBlocks guides",
        icon: "ph:books-duotone",
        type: "iframe",
        url: "/__electroblocks/guides",
      });
    },
  },
  configureServer(server) {
    server.middlewares.use("/__electroblocks/state", (_req, res) => {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(readFileSync(new URL("./devtools/state.html", import.meta.url)));
    });
    server.middlewares.use("/__electroblocks/guides", (_req, res) => {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(`<!doctype html>
        <title>ElectroBlocks guides</title>
        <base href="https://github.com/ElectroBlocks/ElectroBlocks/blob/main/docs/" target="_blank">
        <style>
          body { color-scheme: light dark; font: 16px/1.6 system-ui; padding: 1rem; color: CanvasText; background: Canvas }
          a { display: block; margin: 1rem 0 }
        </style>
        <h2>ElectroBlocks guides</h2>
        <a href="create-new-board.md">Add a board</a>
        <a href="how-to-create-a-component.md">Create a component</a>
        <a href="flow-of-data-virtual-circuit.md">Trace data through the virtual circuit</a>`);
    });
  },
};

export default defineConfig(({ command }) => ({
  devtools: process.env.VITEST ? false : { apply: "serve" },
  resolve: {
    alias: {
      "app-config": fileURLToPath(
        new URL(`./env/env.${command === "build" ? "staging" : "development"}.ts`, import.meta.url),
      ),
    },
  },
  test: { environment: "jsdom" },
  plugins: [
    !process.env.VITEST && electroBlocksDevTools,
    sveltekit({
      preprocess: command === "serve" && !process.env.VITEST
        ? [vitePreprocess(), inspectComponents]
        : vitePreprocess(),
      adapter: adapter({
        fallback: "index.html",
        precompress: true,
      }),
    }),
  ],
}));
