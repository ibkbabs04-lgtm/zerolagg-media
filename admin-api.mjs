import express from "express";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import {
  randomBytes,
  randomUUID,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import sharp from "sharp";
import { sql, current } from "./store.mjs";
const hash = (value) => createHash("sha256").update(value).digest("hex");
function credential() {
  if (process.env.OWNER_PASSWORD_HASH || process.env.VERCEL)
    return process.env.OWNER_PASSWORD_HASH;
  try {
    return readFileSync(
      join(
        process.env.LOCALAPPDATA || homedir(),
        "ZerolaggMedia",
        "owner.hash",
      ),
      "utf8",
    ).trim();
  } catch {
    return "";
  }
}
const txt = z.string().trim().min(1).max(2500);
const asset = z
  .string()
  .regex(/^\/(?:[a-z0-9_-]+\.(?:webp|jpg|png|svg)|media\/[a-f0-9-]{36})$/i);
const reserved =
  "admin api lab terms connect creative-brief brand-simulator sample work portfolio privacy contact industries automotive lab services about home index pricing portal 404 beauty fitness hospitality ecommerce home-services constructor".split(
    " ",
  );
const project = z.object({
  id: z
    .string()
    .regex(/^[a-z][a-z0-9-]{0,39}$/)
    .refine((x) => !reserved.includes(x), "Use a unique project slug"),
  ready: z.boolean(),
  tags: z.array(txt).min(1),
  service: txt,
  hero: asset,
  detail: asset,
  overview: txt,
  objective: txt,
  direction: txt,
  palette: z.array(z.string().regex(/^#[0-9a-f]{6}$/i)).length(3),
  headline: txt,
  social: txt,
  cta: txt,
  video: z
    .string()
    .regex(/^\/(?:[\w-]+\.mp4|video\/[a-f0-9-]{36})$/)
    .optional(),
  captions: z
    .string()
    .regex(/^\/[\w-]+\.vtt$/)
    .optional(),
});
const movie = z.string().regex(/^\/video\/[a-f0-9-]{36}$/);
const color = z.string().regex(/^#[a-f0-9]{6}$/i);
const config = z.object({
  samples: z.boolean(),
  rates: z.array(z.number().min(0).max(99999)).length(6),
  projects: z
    .array(
      z.union([
        project,
        project.extend({
          ready: z.literal(false),
          ...Object.fromEntries(
            [
              "service",
              "overview",
              "objective",
              "direction",
              "headline",
              "social",
              "cta",
            ].map((k) => [k, z.string().max(2500)]),
          ),
        }),
      ]),
    )
    .refine(
      (list) => new Set(list.map((p) => p.id)).size === list.length,
      "Duplicate portfolio slug",
    ),
  services: z.array(z.tuple([txt, asset, txt])).length(6),
  price: z.number().positive(),
  collection: z.array(txt).min(1),
  email: z.email().or(z.literal("")),
  instagram: z
    .url()
    .regex(/^https:\/\//)
    .or(z.literal("")),
  media: z.object({
    favicon: asset.or(z.literal("/brand/favicon.svg")),
    preview: asset,
    about: asset,
    demo: asset,
    ...Object.fromEntries(
      ["velora", "form", "auren", "studio", "sound", "fashion"].map((k) => [
        k,
        asset.or(z.literal("")),
      ]),
    ),
  }),
  copy: z.object({
    eyebrow: txt,
    first: txt,
    second: txt,
    third: txt,
    description: txt,
    aboutTitle: txt,
    about: txt,
  }),
  design: z.object({
    logo: z
      .string()
      .regex(
        /^\/brand\/(primary|horizontal-white|wordmark-white|symbol-white|monogram-white)\.svg$/,
      )
      .or(asset),
    reel: movie.or(z.literal("")),
    motion: z.boolean(),
    intro: z.boolean(),
    experiments: z.boolean(),
    seconds: z.number().int().min(3).max(18),
    accent: color,
    foreground: color,
    background: color,
    sections: z
      .array(
        z.enum([
          "Work",
          "Imagine",
          "Services",
          "Transformation",
          "Process",
          "Founding",
          "About",
          "FAQ",
          "Contact",
        ]),
      )
      .length(9)
      .refine((a) => new Set(a).size === 9),
  }),
  maintenance: z.boolean(),
});
const secure = !!process.env.VERCEL || process.env.COOKIE_SECURE === "true";
const cookie = secure ? "__Host-zl" : "zl_owner";
const options = { httpOnly: true, secure, sameSite: "strict", path: "/" };
export function owner(getDefaults) {
  const router = express.Router();
  router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      req.method !== "GET" &&
      (req.get("origin") !==
        (process.env.SITE_ORIGIN ||
          (secure ? "https" : "http") + "://" + req.get("host")) ||
        req.get("x-zerolagg") !== "owner")
    )
      return res.sendStatus(403);
    next();
  });
  router.use(express.json({ limit: "512kb" }));
  router.post("/login", async (req, res) => {
    const stored = credential();
    if (!stored || !/^\w{32}:[a-f0-9]{128}$/.test(stored))
      return res.status(503).json({
        error:
          "Set up an owner password first. On Windows run Set-Owner-Zerolagg.bat.",
      });
    const now = Date.now(),
      key = hash(req.ip || "owner");
    const {
      rows: [attempt],
    } = await sql(
      "INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN expires<? THEN 1 ELSE hits+1 END,expires=CASE WHEN expires<? THEN excluded.expires ELSE expires END RETURNING hits",
      key,
      now + 900000,
      now,
      now,
    );
    if (attempt.hits > 8) return res.sendStatus(429);
    const password = req.body?.password;
    if (typeof password !== "string" || password.length > 256)
      return res.sendStatus(401);
    const [salt, digest] = stored.split(":");
    const result = await promisify(scrypt)(password, salt, 64, {
      N: 131072,
      maxmem: 256 * 1024 ** 2,
    });
    if (!timingSafeEqual(result, Buffer.from(digest, "hex")))
      return res.sendStatus(401);
    const token = randomBytes(32).toString("hex");
    await sql("DELETE FROM attempts WHERE id=? OR expires<?", key, now);
    await sql("DELETE FROM sessions WHERE expires<?", now);
    await sql(
      "INSERT INTO sessions VALUES(?,?)",
      hash(stored + token),
      now + 28800000,
    );
    res
      .cookie(cookie, token, { ...options, maxAge: 28800000 })
      .json({ ok: true });
  });
  router.use(async (req, res, next) => {
    const stored = credential(),
      token = req
        .get("cookie")
        ?.split(/; */)
        .find((x) => x.startsWith(cookie + "="))
        ?.slice(cookie.length + 1);
    if (!stored || !token)
      return req.path === "/session"
        ? res.json({ signedIn: false, configured: Boolean(stored) })
        : res.sendStatus(401);
    req.sessionKey = hash(stored + token);
    if (
      !(
        await sql(
          "SELECT 1 FROM sessions WHERE id=? AND expires>?",
          req.sessionKey,
          Date.now(),
        )
      ).rows.length
    )
      return req.path === "/session"
        ? res.json({ signedIn: false, configured: true })
        : res.sendStatus(401);
    next();
  });
  router.get("/session", (req, res) => res.json({ signedIn: true }));
  router.post("/logout", async (req, res) => {
    await sql("DELETE FROM sessions WHERE id=?", req.sessionKey);
    res.clearCookie(cookie, options).json({ ok: true });
  });
  router.get("/state", async (req, res) => {
    const [site, leads, notes, media, videos] = await Promise.all([
      current(getDefaults()),
      sql("SELECT * FROM leads ORDER BY created DESC"),
      sql("SELECT * FROM notes ORDER BY rowid DESC"),
      sql(
        "SELECT id,name,evidence,approved,digest FROM media JOIN asset_rights USING(id) ORDER BY media.rowid DESC",
      ),
      sql(
        "SELECT id,name,evidence,approved,digest FROM videos JOIN asset_rights USING(id) ORDER BY videos.rowid DESC",
      ),
    ]);
    res.json({
      ...site,
      leads: leads.rows.map((l) => ({
        id: l.id,
        created: l.created,
        ...JSON.parse(l.details),
      })),
      notes: notes.rows.map((n) => ({
        id: n.id,
        kind: n.kind,
        ...JSON.parse(n.payload),
      })),
      media: media.rows,
      videos: videos.rows,
    });
  });
  router.post(
    "/video",
    express.raw({ type: "video/mp4", limit: "4mb" }),
    async (req, res) => {
      if (
        !Buffer.isBuffer(req.body) ||
        req.body.toString("ascii", 4, 8) !== "ftyp"
      )
        return res
          .status(400)
          .json({ error: "Choose an MP4 file up to 4 MB." });
      const id = randomUUID();
      let evidence = "";
      try {
        evidence = decodeURIComponent(req.get("X-Asset-Evidence") || "").trim();
      } catch {}
      if (evidence.length < 15 || evidence.length > 500)
        return res
          .status(400)
          .json({
            error: "Include commercial rights evidence (15?500 characters).",
          });
      await sql(
        "INSERT INTO asset_rights(id,evidence,digest) VALUES(?,?,?)",
        id,
        evidence,
        createHash("sha256").update(req.body).digest("hex"),
      );
      await sql(
        "INSERT INTO videos VALUES(?,?,?)",
        id,
        String(req.query.name || "Showreel").slice(0, 150),
        req.body,
      );
      res.json({ id });
    },
  );
  router.put("/site", async (req, res) => {
    const parsed = config.safeParse(req.body?.site);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return res
        .status(400)
        .json({ error: issue.path.join(" / ") + ": " + issue.message });
    }
    const r = await sql(
      "UPDATE site SET data=?,version=version+1 WHERE id=1 AND version=?",
      JSON.stringify(parsed.data),
      req.body.version,
    );
    if (!r.rowsAffected)
      return res.status(409).json({
        error: "Another window saved changes. Reload before editing.",
      });
    res.json({ ok: true });
  });
  router.post(
    "/media",
    express.raw({
      type: ["image/png", "image/jpeg", "image/webp"],
      limit: "4mb",
    }),
    async (req, res) => {
      if (!Buffer.isBuffer(req.body)) return res.sendStatus(400);
      let bytes;
      try {
        const source = sharp(req.body, { limitInputPixels: 30000000 });
        if (!["png", "jpeg", "webp"].includes((await source.metadata()).format))
          throw Error();
        bytes = await source
          .rotate()
          .resize({
            width: 2200,
            height: 2200,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 88 })
          .toBuffer();
      } catch {
        return res.status(400).json({
          error: "Choose a valid PNG, JPEG or WebP under 30 megapixels.",
        });
      }
      const id = randomUUID();
      let evidence = "";
      try {
        evidence = decodeURIComponent(req.get("X-Asset-Evidence") || "").trim();
      } catch {}
      if (evidence.length < 15 || evidence.length > 500)
        return res
          .status(400)
          .json({
            error: "Include commercial rights evidence (15?500 characters).",
          });
      await sql(
        "INSERT INTO asset_rights(id,evidence,digest) VALUES(?,?,?)",
        id,
        evidence,
        createHash("sha256").update(bytes).digest("hex"),
      );
      await sql(
        "INSERT INTO media VALUES(?,?,?)",
        id,
        String(req.query.name || "Image").slice(0, 150),
        bytes,
      );
      res.json({ id });
    },
  );
  router.post("/notes", async (req, res) => {
    const {
      kind,
      id,
      title,
      status,
      date,
      details,
      extra = {},
    } = req.body || {};
    if (
      ![
        "Clients",
        "Projects",
        "Content Calendar",
        "Leads",
        "Proposals",
        "Invoices",
        "Finance",
        "Workload",
        "Prompt Library",
        "Creative Engine",
      ].includes(kind) ||
      !z.record(z.string().max(80), z.string().max(5000)).safeParse(extra)
        .success ||
      (id && !z.uuid().safeParse(id).success) ||
      ![title, status, date, details].every(
        (x) => typeof x === "string" && x.length <= 5000,
      ) ||
      !title.trim()
    )
      return res.sendStatus(400);
    await sql(
      "INSERT INTO notes VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload WHERE kind=excluded.kind",
      id || randomUUID(),
      kind,
      JSON.stringify({ title, status, date, details, extra }),
    );
    res.json({ ok: true });
  });
  router.delete("/notes/:id", async (req, res) => {
    await sql("DELETE FROM notes WHERE id=?", req.params.id);
    res.json({ ok: true });
  });
  return router;
}
