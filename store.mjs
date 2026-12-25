import { createClient } from "@libsql/client";
const remote = process.env.TURSO_DATABASE_URL;
if (process.env.VERCEL && (!remote || !process.env.TURSO_AUTH_TOKEN))
  throw Error("Configure a remote database before deploying.");
const db = createClient({
  url:
    remote ||
    (process.env.DB_PATH === ":memory:"
      ? "file::memory:"
      : "file:" +
        (process.env.DB_PATH || "leads.sqlite").replaceAll("\\", "/")),
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const init = db.executeMultiple(`
CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, details TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS notes(id TEXT PRIMARY KEY, kind TEXT, payload TEXT);
CREATE TABLE IF NOT EXISTS asset_rights(id TEXT PRIMARY KEY,evidence TEXT NOT NULL,digest TEXT NOT NULL,approved TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS videos(id TEXT PRIMARY KEY,name TEXT,bytes BLOB);
CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, name TEXT, bytes BLOB);
CREATE TABLE IF NOT EXISTS site(id INTEGER PRIMARY KEY, version INTEGER, data TEXT);
INSERT OR IGNORE INTO site VALUES(1,0,NULL);
CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY, expires INTEGER);
CREATE TABLE IF NOT EXISTS attempts(id TEXT PRIMARY KEY, hits INTEGER, expires INTEGER);
`);
export async function sql(statement, ...args) {
  await init;
  return db.execute({ sql: statement, args });
}
export async function current(defaults) {
  const {
    rows: [row],
  } = await sql("SELECT * FROM site WHERE id=1");
  const saved = row.data ? JSON.parse(row.data) : defaults;
  return {
    version: row.version,
    site: {
      ...defaults,
      ...saved,
      media: { ...defaults.media, ...saved.media },
      design: { ...defaults.design, ...saved.design },
    },
  };
}
