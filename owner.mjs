import { randomBytes, scryptSync } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
let password = "";
process.stdin.setEncoding("utf8");
for await (const chunk of process.stdin) password += chunk;
password = password.replace(/^\uFEFF/, "").trimEnd();
if (password.trim().length < 14 || password.length > 256)
  throw Error("Use 14 to 256 characters.");
const salt = randomBytes(16).toString("hex");
const digest = scryptSync(password, salt, 64, {
  N: 131072,
  maxmem: 256 * 1024 ** 2,
}).toString("hex");
const hash = salt + ":" + digest;
if (process.argv.includes("--hash")) console.log(hash);
else {
  const dir = join(process.env.LOCALAPPDATA || homedir(), "ZerolaggMedia");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  writeFileSync(join(dir, "owner.hash"), hash, { mode: 0o600 });
  console.log(
    "Local password saved for this Windows account. Open /admin to sign in.",
  );
}
