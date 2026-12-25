import { spawn, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
const password = randomUUID();
const hash = execFileSync(process.execPath, ["owner.mjs", "--hash"], {
  input: password,
})
  .toString()
  .trim();
const baseURL = "http://127.0.0.1:4189";
const server = spawn(process.execPath, ["server.mjs"], {
  stdio: "inherit",
  env: {
    ...process.env,
    OWNER_PASSWORD_HASH: hash,
    HOST: "127.0.0.1",
    PORT: "4189",
    TURSO_DATABASE_URL: "",
    DB_PATH: ":memory:",
  },
});
const b = await chromium.launch();
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(baseURL)).ok) break;
    } catch {}
    await delay(200);
  }
  const anon = await fetch(baseURL + "/api/admin/state");
  assert.equal(anon.status, 401);
  const page = await b.newPage({ baseURL, reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => (console.log(e.message), errors.push(e.message)));
  await page.goto("/admin");
  await page.fill("[name=password]", "wrong");
  await page.click("form button");
  await page
    .waitForResponse((r) => r.url().endsWith("/login") && r.status() === 401, {
      timeout: 1000,
    })
    .catch(() => {});
  await page.fill("[name=password]", password);
  await page.click("form button");
  await page.waitForSelector(".dashboard");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const btn of await page.locator("aside nav button").all()) {
      await btn.click();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "Overflow " + width + " " + (await btn.innerText()),
      );
    }
  }
  const tab = (t) =>
    page.locator("aside nav").getByText(t, { exact: true }).click();
  async function save() {
    await page.getByText("Save website").click();
    await page.getByText("Saved.", { exact: true }).waitFor();
  }
  await (await import("./advanced-test.mjs")).check(page, tab, save);
  await tab("Pricing");
  await page.locator("input[type=number]").last().fill("219");
  await save();
  assert((await (await fetch(baseURL)).text()).includes('"price":219'));
  await tab("Clients");
  await page.click("summary");
  await page.fill("[name=title]", "Test-only record");
  await page.getByText("Save entry").click();
  await page
    .locator("summary")
    .filter({ hasText: "Test-only record" })
    .waitFor();
  await tab("Portfolio");
  await page.getByText("New draft").click();
  await save();
  await page.locator("summary").filter({ hasText: "obsidian" }).click();
  await page.locator("details[open] input[type=checkbox]").first().uncheck();
  await save();
  assert.equal((await fetch(baseURL + "/obsidian")).status, 404);
  assert(
    !(await (await fetch(baseURL + "/sitemap.xml")).text()).includes(
      "obsidian",
    ),
  );
  await tab("Media Library");
  await page
    .getByLabel(/Source, creator/)
    .fill("In-memory test fixture only, local project asset");
  await page.setInputFiles("input[accept*=png]", "public/velora.webp");
  await page.locator("figure img").waitFor();
  await tab("Settings");
  await page
    .locator("select")
    .first()
    .selectOption({ label: "velora.webp" })
    .catch(() => {});
  await page.getByLabel("Maintenance mode").check();
  await save();
  assert.equal((await fetch(baseURL)).status, 503);
  assert.equal((await fetch(baseURL + "/admin")).status, 200);
  assert.equal((await page.request.post("/api/admin/logout")).status(), 403);
  await page.getByText("Sign out").click();
  await page.waitForSelector("[name=password]");
  assert.equal((await page.request.get("/api/admin/state")).status(), 401);
  assert.deepEqual(errors, []);
  console.log(
    "Owner authentication, authorization, data, draft, upload, maintenance and logout passed",
  );
} finally {
  server.kill();
  await b.close();
}
