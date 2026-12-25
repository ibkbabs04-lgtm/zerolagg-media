import compression from "compression";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { sql, current } from "./store.mjs";
import { owner } from "./admin-api.mjs";
const dev = process.env.ZL_DEV === "1";
let renderer, template;
export async function refresh() {
  const root = dev ? ".dev-server" : ".runtime";
  renderer = dev
    ? await import(pathToFileURL(root + "/render.mjs").href + "?" + Date.now())
    : await import("./.runtime/render.mjs");
  template = readFileSync(root + "/template.html", "utf8");
}
await refresh();
export const app = express();
app.disable("x-powered-by");
app.use(
  compression({
    filter: (req, res) =>
      !req.path.startsWith("/api/admin") && compression.filter(req, res),
  }),
);
if (process.env.PROXY_HOPS)
  app.set("trust proxy", Number(process.env.PROXY_HOPS));
app.use((req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy":
      "default-src 'self'; script-src 'self' https://cloud.umami.is; connect-src 'self' https://cloud.umami.is https://api-gateway.umami.dev; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'self'",
  });
  next();
});

app.use((req, res, next) => {
  if (
    !process.env.VERCEL &&
    (!process.env.HOST || process.env.HOST === "127.0.0.1") &&
    !["127.0.0.1", "localhost"].includes(req.hostname)
  )
    return res.sendStatus(403);
  next();
});
app.use(
  "/api/admin",
  owner(() => renderer.defaults),
);
app.use("/portal", (req, res) => res.sendStatus(404));
app.use("/api/portal", (req, res) => res.sendStatus(404));
app.get("/video/:id", async (req, res) => {
  const {
    rows: [file],
  } = await sql(
    "SELECT bytes,digest FROM videos JOIN asset_rights USING(id) WHERE id=?",
    req.params.id,
  );
  if (
    !file ||
    createHash("sha256").update(Buffer.from(file.bytes)).digest("hex") !==
      file.digest
  )
    return res.sendStatus(404);
  const bytes = Buffer.from(file.bytes),
    ranges = req.range(bytes.length);
  res
    .type("video/mp4")
    .set("Accept-Ranges", "bytes")
    .set("Cache-Control", "public,max-age=86400");
  if (ranges === -1)
    return res.set("Content-Range", "bytes */" + bytes.length).sendStatus(416);
  if (Array.isArray(ranges)) {
    const { start, end } = ranges[0];
    return res
      .status(206)
      .set("Content-Range", "bytes " + start + "-" + end + "/" + bytes.length)
      .send(bytes.subarray(start, end + 1));
  }
  res.send(bytes);
});
app.get("/media/:id", async (req, res) => {
  const {
    rows: [file],
  } = await sql(
    "SELECT bytes,digest FROM media JOIN asset_rights USING(id) WHERE id=?",
    req.params.id,
  );
  if (
    !file ||
    createHash("sha256").update(Buffer.from(file.bytes)).digest("hex") !==
      file.digest
  )
    return res.sendStatus(404);
  res.type("image/webp").send(Buffer.from(file.bytes));
});
app.use(express.static(dev ? ".dev" : "dist", { index: false }));
app.use(async (req, res, next) => {
  res.set("Cache-Control", "no-store");
  const { site } = await current(renderer.defaults);
  res.locals.site = site;
  if (site.maintenance && !/^\/admin(?:\/|$)/.test(req.path))
    return res
      .status(503)
      .set("Retry-After", "3600")
      .send(
        '<meta name="viewport" content="width=device-width"><body style="background:#080808;color:white;padding:12%;font:20px Arial">ZEROLAGG MEDIA<h1>We’ll be back soon.</h1>Studio updates in progress.</body>',
      );
  next();
});
app.post(
  "/api/enquiry",
  rateLimit({ windowMs: 900000, limit: 8 }),
  express.json({ limit: "24kb" }),
  async (req, res) => {
    const b = req.body;
    if (b?.service === "Free sample advertisement") {
      if (!res.locals.site.samples) return res.sendStatus(403);
      if (
        !["assets", "ad"].every(
          (k) => typeof b[k] === "string" && b[k].trim() && b[k].length <= 250,
        )
      )
        return res.sendStatus(400);
    }
    const keys = [
      "name",
      "business",
      "email",
      "url",
      "industry",
      "budget",
      "service",
      "description",
      "style",
      "timeline",
      "objective",
    ];
    if (
      !b ||
      b.fax ||
      req.get("sec-fetch-site") === "cross-site" ||
      !keys.every(
        (k) =>
          typeof b[k] === "string" &&
          b[k].trim() &&
          b[k].length <= (k === "description" ? 1500 : 250),
      ) ||
      b.description.trim().length < 10 ||
      !/^\S+@[^@\s]+\.[^@\s]+$/.test(b.email) ||
      !/^(@[a-z0-9_.]{1,30}|(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?)$/i.test(
        b.url.trim(),
      )
    )
      return res.sendStatus(400);
    if (b.service === "Free sample advertisement") keys.push("ad", "assets");
    const enquiry = Object.fromEntries(keys.map((k) => [k, b[k].trim()]));
    try {
      await sql(
        "INSERT INTO leads(id,details) VALUES (?,?)",
        randomUUID(),
        JSON.stringify(enquiry),
      );
      res.status(201).json({ saved: true });
    } catch {
      res.sendStatus(503);
    }
  },
);
app.get("/portfolio", (req, res) => res.redirect("/work"));
app.get("/pricing", (req, res) => res.redirect("/#founding"));

app.use((req, res) => {
  const route =
    /^\/admin\/(brand|leads|clients|projects|finance|calendar|prompts|creative-engine|settings|invoices|proposals|workload)$/.test(
      req.path,
    )
      ? "admin"
      : req.path.slice(1) || "home";
  const result = renderer.render(template, route, res.locals.site);
  res
    .status(result.status)
    .type(route === "sitemap.xml" ? "application/xml" : "html")
    .send(result.body);
});
app.use((error, req, res, next) => {
  const code = error.status || 500;
  console.error("Request error", code, error.code || error.name);
  res.status(code).json({
    error:
      code === 413
        ? "File too large. Use 4 MB or less."
        : "The request could not be completed.",
  });
});
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  app.listen(Number(process.env.PORT || 3000), process.env.HOST || "127.0.0.1");
export default app;
