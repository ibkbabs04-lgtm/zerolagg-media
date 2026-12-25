import { build } from "vite";
import { rename, mkdir } from "node:fs/promises";
const dev = process.env.ZL_DEV === "1",
  outDir = dev ? ".dev" : "dist",
  runtime = dev ? ".dev-server" : ".runtime";
if (!dev) (await import("./asset-check.mjs")).check();
await mkdir(runtime, { recursive: true });
const config = { logLevel: "error", mode: "production" };
await build({
  ...config,
  build: {
    license: { fileName: "licenses/bundle.md" },
    outDir,
    emptyOutDir: true,
  },
});
await build({
  ...config,
  publicDir: false,
  build: {
    ssr: "render.tsx",
    outDir: runtime,
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: "render.mjs" } },
  },
});
if (!dev) (await import("./asset-check.mjs")).check(true);
await rename(outDir + "/index.html", runtime + "/template.html");
console.log("Built website and server renderer.");
