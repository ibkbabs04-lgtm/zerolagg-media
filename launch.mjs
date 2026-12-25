import net from "node:net";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { watch, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const dev = process.argv[2] !== "preview",
  host = "127.0.0.1";
const key = createHash("sha256")
  .update(process.cwd() + dev)
  .digest("hex");
const path = "/__zerolagg/" + key;
process.env.ZL_DEV = dev ? "1" : "0";
function open(url) {
  if (process.argv[2] === "admin") url += "/admin";
  console.log("Zerolagg Media is ready at " + url);
  if (process.platform === "win32" && !process.env.NO_BROWSER)
    spawn("explorer.exe", [url], { stdio: "ignore", detached: true }).unref();
}
let handler;
const server = createServer((req, res) => {
  if (req.url === path) return res.end(handler ? "ready" : "building");
  if (!handler) {
    res.writeHead(503);
    return res.end("Starting Zerolagg...");
  }
  handler(req, res);
});
const preferred = dev ? 5173 : 4173;
const portFile = dev ? ".dev.port" : ".preview.port";
const ports = new Set([
  existsSync(portFile) ? Number(readFileSync(portFile, "utf8")) : preferred,
  ...Array.from({ length: 101 }, (_, i) => preferred + i),
]);
function run(args) {
  return new Promise((resolve, reject) => {
    const task = spawn(process.execPath, args, { stdio: "inherit" });
    task.on("error", reject);
    task.on("close", (code) => resolve(code === 0));
  });
}
for (const port of ports) {
  if (!Number.isInteger(port) || port < preferred || port > preferred + 100)
    continue;
  if (port > (dev ? 5273 : 4273))
    throw Error("No available local port. Close unused servers and retry.");
  const url = "http://" + host + ":" + port;
  const busy = await new Promise((resolve, reject) => {
    const error = (e) => (e.code === "EADDRINUSE" ? resolve(true) : reject(e));
    server.once("error", error);
    server.listen(port, host, () => {
      server.off("error", error);
      resolve(false);
    });
  });
  if (busy) {
    const status = async () => {
      try {
        return await (
          await fetch(url + path, { signal: AbortSignal.timeout(2000) })
        ).text();
      } catch {
        return "";
      }
    };
    let state = await status();
    for (let n = 0; state === "building" && n < 90; n++) {
      await delay(1000);
      state = await status();
    }
    if (state === "ready") {
      console.log("Reusing the existing server.");
      open(url);
      process.exit(0);
    }
    if (state === "building")
      throw Error(
        "Another launcher is still building. Please check its window.",
      );
    continue;
  }
  console.log(
    "Preparing " + (dev ? "development" : "production preview") + " at " + url,
  );
  writeFileSync(portFile, String(port));
  async function build() {
    if (!dev && !(await run(["node_modules/typescript/bin/tsc"]))) return false;
    return run(["build.mjs"]);
  }
  if (!(await build())) process.exit(1);
  const { app, refresh } = await import("./server.mjs");
  handler = app;
  const pipe =
    process.platform === "win32"
      ? "\\\\.\\pipe\\zerolagg-" + key
      : process.cwd() + "/.zl-" + key + ".sock";
  const control = net.createServer((socket) => {
    socket.setTimeout(2000, () => socket.destroy());
    socket.once("data", (msg) => {
      if (msg.toString() !== "stop " + key) return socket.destroy();
      socket.end("Stopping " + url, () => {
        server.close();
        control.close();
        setTimeout(() => process.exit(0), 100);
      });
    });
  });
  control.on("error", (e) =>
    console.warn("Stop helper unavailable. Use Ctrl+C.", e.message),
  );
  control.listen(pipe);
  const check = await fetch(url + "/admin");
  if (!check.ok)
    throw Error(
      "Server started but database is not ready. Check the database settings.",
    );
  open(url);
  console.log("Keep this window open. Press Ctrl+C to stop.");
  if (dev) {
    let timer,
      building = false,
      queued = false;
    async function rebuild() {
      if (building) {
        queued = true;
        return;
      }
      building = true;
      try {
        console.log("Rebuilding...");
        if (await build()) {
          await refresh();
          console.log("Refresh your browser to see changes.");
        }
      } finally {
        building = false;
        if (queued) {
          queued = false;
          rebuild();
        }
      }
    }
    watch(".", (_, file) => {
      if (!file || !/\.(tsx?|css|html)$/.test(file)) return;
      clearTimeout(timer);
      timer = setTimeout(rebuild, 500);
    });
  }
  break;
}
if (!handler) throw Error("No free preview port. Close unused local servers.");
