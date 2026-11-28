// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  tanstackStart: {
    router: {
      // TanStack Start appends a TypeScript-only footer to the generated route
      // tree (`import type { getRouter } ...` + `declare module`), and the
      // generator emits `as any` / type annotations unless types are disabled.
      // Pointing this at a `.ts` file keeps the generated output valid TS, so
      // the SSR bundle builds instead of failing with a 500 HTTPError.
      generatedRouteTree: "./routeTree.gen.ts",
      addExtensions: true,
    },
  },
  nitro: {
    // Default to the Vercel preset so `vite build` produces a deployable
    // `.vercel/output/` bundle. Override with NITRO_PRESET=node-server for
    // a local Node server build, or NITRO_PRESET=cloudflare for CF Pages.
    preset: process.env.NITRO_PRESET || "vercel",
  },
  vite: {
    root: "frontend",
    envDir: "..",
    server: {
      host: "0.0.0.0",
      port: 3000,
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR !== "true",
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
    resolve: {
      alias: {
        "@": path.resolve(projectRoot, "frontend/src"),
        "@backend": path.resolve(projectRoot, "backend/src"),
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-router",
        "@tanstack/react-query",
      ],
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-dom/client",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-router",
        "@tanstack/react-query",
        "framer-motion",
        "lucide-react",
      ],
    },
  },
});
