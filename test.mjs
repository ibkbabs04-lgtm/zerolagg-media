import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
const server = spawn(process.execPath, ["server.mjs"], {
  stdio: "inherit",
  env: {
    ...process.env,
    TURSO_DATABASE_URL: "",
    HOST: "127.0.0.1",
    PORT: "4179",
    DB_PATH: ":memory:",
  },
});
const browser = await chromium.launch();
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch("http://127.0.0.1:4179/")).ok) break;
    } catch {}
    await delay(200);
  }
  const baseURL = "http://127.0.0.1:4179";
  const errors = [],
    urls = new Set();
  await Promise.all(
    [320, 375, 390, 768, 1024, 1440, 1920].map(async (width) => {
      const p = await browser.newPage({
        baseURL,
        viewport: { width, height: 860 },
        reducedMotion: "reduce",
      });
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (
          m.type() === "error" &&
          !m.text().includes("Failed to load resource")
        )
          errors.push(m.text());
      });
      p.on("response", (r) => {
        if (
          r.status() >= 400 &&
          !r.url().endsWith("/missing") &&
          !r.url().includes("/api/")
        )
          errors.push(r.url());
      });
      p.setDefaultTimeout(6500);
      for (const url of [
        "/services",
        "/about",
        "/work",
        "/lab",
        "/creative-brief",
        "/brand-simulator",
        "/connect",
        "/terms",
        "/sample",
        "/privacy",
        "/contact",
        "/missing",
        "/obsidian",
        "/form",
        "/velora",
        "/auren",
        "/industries",
        "/automotive",
        "/apex",
        "/",
      ]) {
        const response = await p.goto(url);
        assert.equal(response.status(), url === "/missing" ? 404 : 200);
        await p.evaluate(() => document.fonts.ready);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          url + " overflow " + width,
        );
        for (const href of await p
          .locator("a")
          .evaluateAll((list) => list.map((a) => a.href)))
          urls.add(href);
        if (await p.locator(".frame").count()) {
          await p.locator(".frame").first().click();
          await p.click('[aria-label="Next image"]');
          await p.keyboard.press("ArrowRight");
          assert(await p.locator(".view .portrait").isVisible());
          await p.click('[aria-label="Previous image"]');
          await p.keyboard.press("Escape");
        }
      }
      for (const item of await p.locator(".switcher div button").all()) {
        await item.click();
        assert.equal(await item.getAttribute("aria-pressed"), "true");
      }
      for (const [i, count] of [5, 2, 3, 2, 2, 2, 3].entries()) {
        await p.locator(".filters button").nth(i).click();
        assert.equal(await p.locator(".project").count(), count);
      }
      if (width < 960) {
        await p.click(".menu");
        await p.click('header nav a[href="/industries"]');
      } else await p.goto("/industries");
      await p.click(".project");
      assert.equal(await p.inputValue("[name=industry]"), "Automotive");
      for (const item of await p.locator(".faq summary").all())
        await item.click();
      await p.click("#founding p a");
      await p.waitForFunction(
        () => document.querySelector("[name=industry]")?.value === "Automotive",
      );
      await p.click(".brief .cta");
      assert.equal(
        await p.locator(".choices [aria-pressed=true]").innerText(),
        "Custom quote",
      );
      await p.goto("/");
      for (const item of await p.locator("#services summary,.stage").all())
        await item.click();
      assert.equal(await p.locator("details[open]").count(), 6);
      assert(await p.locator(".stage4").isVisible());
      await p.click("#founding .cta");
      await p.click(".brief .cta");
      assert(await p.locator("[name=industry]:invalid").count());
      await p.fill("[name=industry]", "Retail");
      await p.click(".brief .cta");
      assert.equal(
        await p.locator(".choices [aria-pressed=true]").innerText(),
        "Founding Collection",
      );
      await p.click(".brief .cta");
      for (let i = 0; i < 4; i++) {
        await p.locator(".choices button").first().click();
        await p.click(".brief .cta");
      }
      await p.click(".brief .cta");
      assert((await p.locator("input:invalid").count()) > 0);
      for (const [key, value] of Object.entries({
        name: "Test",
        email: "test@example.org",
        business: "Test",

        url: width > 500 ? "https://example.org" : "@shop",
        description: "Test enquiry",
      }))
        await p.fill("form [name=" + key + "]", value);
      await p.click(".brief .cta");
      await p.getByText("Review and submit").waitFor();
      await p.getByText("← Back").click();
      assert.equal(await p.inputValue("[name=name]"), "Test");
      await p.click(".brief .cta");
      await p.route(
        "**/api/enquiry",
        (route) => route.fulfill({ status: 503 }),
        { times: 1 },
      );
      await p.click(".brief .cta");
      await p.getByText(/Unable to save/).waitFor();
      await p.click(".brief .cta");
      await p.getByText(/received your enquiry/).waitFor();
      console.log("Passed", width);
      await p.close();
    }),
  );
  for (const slug of [
    "portal",
    "nova",
    "ecommerce",
    "beauty",
    "fitness",
    "hospitality",
    "home-services",
  ])
    assert.equal((await fetch(baseURL + "/" + slug)).status, 404);
  for (const href of urls) {
    const u = new URL(href);
    if (u.origin !== baseURL) continue;
    const r = await fetch(href);
    assert(u.pathname === "/missing" ? r.status === 404 : r.ok, href);
    if (u.hash)
      assert((await r.text()).includes('id="' + u.hash.slice(1) + '"'), href);
  }
  for (let i = 0; i < 5; i++) {
    const r = await fetch(baseURL + "/api/enquiry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: '{"fax":"spam"}',
    });
    assert.equal(r.status, i >= 1 ? 429 : 400);
  }
  assert.deepEqual(errors, []);
  console.log("Navigation, galleries and enquiry checks passed");
} finally {
  server.kill();
  await browser.close();
}
