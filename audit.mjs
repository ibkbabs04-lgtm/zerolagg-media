import { chromium } from "playwright";
import lighthouse from "lighthouse";
const port = 9338;
const browser = await chromium.launch({
  args: ["--remote-debugging-port=" + port],
});
try {
  const { lhr } = await lighthouse(
    process.argv[2] || "http://127.0.0.1:5173/",
    {
      port,
      output: "json",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      logLevel: "error",
    },
  );
  console.log(Object.values(lhr.categories).map((c) => [c.title, c.score]));
  for (const a of Object.values(lhr.audits))
    if (
      a.score !== null &&
      a.score < 0.9 &&
      a.scoreDisplayMode !== "informative"
    )
      console.log(
        a.id,
        a.displayValue || "",
        a.details?.items?.[0]?.node?.selector || "",
      );
} finally {
  await browser.close();
}
