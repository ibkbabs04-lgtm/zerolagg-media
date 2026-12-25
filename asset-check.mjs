import fs from "node:fs";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
export const hash = (b) => createHash("sha256").update(b).digest("hex");
export function walk(dir = ".") {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = dir === "." ? e.name : dir + "/" + e.name;
    if (
      [
        "node_modules",
        ".dev",
        ".dev-server",
        ".runtime",
        "dist",
        ".git",
        ".vercel",
        "asset-review",
      ].includes(f)
    )
      return [];
    if (e.isSymbolicLink()) throw Error("Review linked file " + f);
    return e.isDirectory() ? walk(f) : [f];
  });
}
export function inventory() {
  return Object.fromEntries(
    walk()
      .filter(
        (f) =>
          f.startsWith("public/") ||
          (!/^test-[^/]+\.png$/.test(f) &&
            /\.(?:[cm]?[jt]sx?|css|scss|html?|json|wasm|xml|woff2?|ttf|otf|eot|svgz?|png|jpe?g|webp|avif|gif|bmp|tiff?|ico|psd|ai|heic|m[p4][34av]|opus|aac|flac|wav|ogg|webm|mov|avi|gltf|glb|obj|fbx|hdr|usdz|pdf|zip|docx?|pptx?)$/i.test(
              f,
            )),
      )
      .map((f) => [
        f,
        hash(
          /\.(?:[cm]?[jt]sx?|css|html|json|svg|txt)$/.test(f)
            ? fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n")
            : fs.readFileSync(f),
        ),
      ]),
  );
}
export function check(output = false) {
  const md = fs.readFileSync("ASSET_LICENSES.md", "utf8").replaceAll("\r","");
  const known = new Map(
    [
      ...md.matchAll(
        /^\| ([^|]+?) \| ([a-f0-9]{64}) \| (.+?) \| VERIFIED \|$/gm,
      ),
    ].map((m) => [m[1], m[2]]),
  );
  const errors = [];
  const files = inventory();
  if (output)
    for (const f of walk("dist")) {
      if (
        /^dist\/assets\/[^/]+\.(js|css)$/.test(f) ||
        f === "dist/index.html" ||
        f === "dist/licenses/bundle.md"
      )
        continue;
      const source = f.replace(/^dist\//, "public/");
      if (files[source] && fs.readFileSync(source).equals(fs.readFileSync(f)))
        continue;
      files[f] = hash(fs.readFileSync(f));
    }
  for (const [f, h] of Object.entries(files))
    if (known.get(f) !== h) errors.push(f + " | " + h);
  for (const f of known.keys())
    if (
      !files[f] &&
      (!f.startsWith("dist/") || output) &&
      f !== "Zerolagg-Capabilities.pdf"
    )
      errors.push("Missing " + f);
  const dbPath = process.env.DB_PATH || "leads.sqlite";
  if (!process.env.TURSO_DATABASE_URL && fs.existsSync(dbPath)) {
    const db = new DatabaseSync(dbPath, { readOnly: true });
    try {
      for (const table of ["media", "videos"])
        for (const row of db
          .prepare("SELECT id,bytes FROM " + table)
          .iterate()) {
          const receipt = db
            .prepare("SELECT digest,evidence FROM asset_rights WHERE id=?")
            .get(row.id);
          if (
            !receipt ||
            receipt.digest !== hash(Buffer.from(row.bytes)) ||
            receipt.evidence.trim().length < 15
          )
            errors.push("Missing upload record " + row.id);
        }
    } finally {
      db.close();
    }
  }
  if (errors.length)
    throw Error(
      "Asset review required. Document source, permission and hash in ASSET_LICENSES.md before building.\n" +
        errors.join("\n"),
    );
  console.log(
    "Asset register matched " + Object.keys(files).length + " files.",
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  check();
