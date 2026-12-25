import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
export async function check(page, tab, save) {
  const baseURL = new URL(page.url()).origin;
  const publicPage = await page
    .context()
    .browser()
    .newPage({ reducedMotion: "reduce" });
  const issues = [];
  publicPage.on("pageerror", (e) => issues.push(e.message));
  publicPage.setDefaultTimeout(7000);
  const goto = (path) => publicPage.goto(baseURL + path);
  async function file(target, button, prefix) {
    const [dl] = await Promise.all([
      target.waitForEvent("download", { timeout: 13000 }),
      target.getByRole("button", { name: button }).first().click(),
    ]);
    const raw = await readFile(await dl.path());
    assert(raw.length > 50);
    if (prefix) assert.equal(raw.toString("utf8", 0, prefix.length), prefix);
  }
  await goto("/brand-simulator");
  await publicPage.fill(
    "#imagine input[type=text],#imagine input:not([type])",
    "Sample only",
  );
  await publicPage.setInputFiles(
    "input[type=file]",
    "public/brand/symbol-white.png",
  );
  for (const [i, n] of [9, 6, 6].entries()) {
    for (let j = 0; j < n; j++)
      await publicPage
        .locator("#imagine select")
        .nth(i)
        .selectOption({ index: j });
  }
  await publicPage.waitForTimeout(150);
  assert.equal(await publicPage.locator("[role=status]").innerText(), "");
  await file(publicPage, /watermarked/);
  await publicPage.click("#imagine .cta");
  await publicPage.waitForFunction(
    () => document.querySelector("[name=industry]")?.value === "Home services",
  );
  await goto("/creative-brief");
  for (let i = 0; i < 6; i++)
    await publicPage
      .locator(".quiz .grid button")
      .nth(i % 2)
      .click();
  await publicPage.getByText("Save preferences").click();
  await publicPage.getByText("Restart").click();
  await publicPage.getByText("Load saved choices").click();
  await file(publicPage, /Download PDF/, "%PDF");
  await publicPage.getByText("Submit brief for review").click();
  await publicPage.waitForURL("**/contact?from=studio");
  await goto("/connect");
  await file(publicPage, /Save contact/, "BEGIN:VCARD");
  await file(publicPage, /capabilities deck/, "%PDF");
  await goto("/work");
  await publicPage.click(".mode");
  await publicPage.keyboard.press("ArrowRight");
  await publicPage.locator(".director select").selectOption("Beauty");
  await publicPage.keyboard.press("Escape");
  assert(!(await publicPage.locator(".director").isVisible()));
  await goto("/lab");
  await publicPage.locator(".compare .stage").last().click();
  await publicPage.locator(".grading input").focus();
  await publicPage.keyboard.press("ArrowRight");
  assert.equal(await publicPage.inputValue(".grading input"), "23");
  await goto("/services");
  await publicPage.locator(".tools input[type=number]").first().fill("2");
  assert(
    (await publicPage.locator("h3[aria-live]").innerText()).includes("110"),
  );
  await page.setViewportSize({ width: 1200, height: 850 });
  await tab("Settings");
  await page.getByLabel("Accept free sample applications").check();
  await save();
  await goto("/sample");
  for (const [k, v] of Object.entries({
    business: "Temporary sample",
    name: "Tester",
    email: "test@example.org",
    industry: "Test",
    url: "@sample",
    objective: "Test",
    assets: "Logo",
    ad: "Image",
  }))
    await publicPage.fill("input[name=" + k + "]", v);
  await publicPage.click("form button");
  await publicPage.getByText("Application received for review.").waitFor();
  await page.reload();
  await tab("Leads");
  await file(page, /Export CSV/);
  await page.locator(".pipeline summary").first().click();
  await page.locator(".pipeline select").first().selectOption("Won");
  await page.getByText("Save entry").click();
  await page.locator("summary").filter({ hasText: "Won" }).waitFor();
  await tab("Brand showcase");
  assert((await page.locator("figure").count()) >= 16);
  await page.getByText("Preview ↗").click();
  await page.frameLocator("iframe").locator("h1").waitFor();
  await page.getByText("Exit preview").click();
  for (const t of [
    "Projects",
    "Workload",
    "Content Calendar",
    "Finance",
    "Invoices",
    "Proposals",
    "Prompt Library",
    "Creative Engine",
  ]) {
    await tab(t);
    const editor = page.locator(".workspace details").first();
    await editor.locator("summary").click();
    await editor.locator("[name=title]").fill("Temporary " + t);
    for (const field of await editor
      .locator("input[required]:not([name=title])")
      .all()) {
      const type = await field.getAttribute("type");
      await field.fill(
        type === "date"
          ? "2027-01-21"
          : type === "number"
            ? "3"
            : "Test-only record",
      );
    }
    if (t === "Creative Engine") {
      await editor.locator("textarea").first().fill("Objective for tests");
      await editor.getByText("Prepare local templates").click();
      assert(
        (await editor.locator("textarea").nth(1).inputValue()).includes(
          "Objective for tests",
        ),
      );
      await file(page, /Export ↓/);
    }
    if (t === "Invoices")
      await editor.getByLabel(/Line items/).fill("Shoot | 2 | 50");
    if (["Proposals", "Invoices"].includes(t))
      await file(page, /Download PDF/, "%PDF");
    await editor.getByText("Save entry").click();
    await page
      .locator("summary")
      .filter({ hasText: "Temporary " + t })
      .waitFor();
  }
  assert.deepEqual(issues, []);
  console.log(
    "Simulator, director mode, quiz, downloads, sample application, Kanban, editor preview and workspace passed",
  );
  await publicPage.close();
}
