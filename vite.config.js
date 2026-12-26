// Builds the game into dist/. Two flavours:
//   vite build              → GitHub Pages: hashed file names, a service worker that keeps the game playable offline
//   vite build --mode page  → a Claude artifact page: stable file names, no service worker
import { defineConfig } from "vite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const here = p => fileURLToPath(new URL(p, import.meta.url));

// writes sw.js with the list of the files needed to start, and a version that changes when any of them changes
function serviceWorker() {
  return {
    name: "service-worker", apply: "build",
    generateBundle(_o, bundle) {
      const files = Object.values(bundle).filter(f => !f.fileName.endsWith(".map")).map(f => f.fileName);
      const core = files.filter(f => /^(index\.html|code\/(index|three|vendor)[\w.-]*\.js|look\/.*\.(css|woff2))$/.test(f));
      const h = createHash("sha256"); for (const f of Object.values(bundle)) h.update(f.fileName).update(f.type === "chunk" ? f.code : f.source);
      const src = readFileSync(here("./src/sw.js"), "utf8").replace('"__VERSION__"', JSON.stringify(h.digest("hex").slice(0, 12))).replace('"__CORE__"', JSON.stringify(["./", ...core], null, 0));
      this.emitFile({ type: "asset", fileName: "sw.js", source: src });
    },
  };
}

export default defineConfig(({ mode }) => {
  const page = mode === "page", h = page ? "" : "-[hash]";
  return {
    base: "./",
    define: { __PAGE__: JSON.stringify(page), __VERSION__: JSON.stringify(JSON.parse(readFileSync(here("./package.json"), "utf8")).version) },
    resolve: { alias: [{ find: /^three\/addons$/, replacement: here("./src/core/addons.js") }] },
    plugins: page ? [] : [serviceWorker()],
    build: {
      target: "es2022", assetsInlineLimit: 2048, chunkSizeWarningLimit: 900, sourcemap: false,
      rollupOptions: {
        output: {
          entryFileNames: `code/[name]${h}.js`, chunkFileNames: `code/[name]${h}.js`,
          assetFileNames: a => `look/[name]${/\.(css|woff2)$/.test(a.names?.[0] || "") ? h : h}[extname]`,
          manualChunks: id => (id.includes("node_modules/three/") ? "three" : undefined),
        },
      },
    },
  };
});
