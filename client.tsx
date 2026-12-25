import React from "react";
import { hydrateRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
import { SiteContext } from "./site";
const page = document.body.dataset.page;
if (page === "admin") import("./Admin").then((m) => m.mount());
else
  hydrateRoot(
    document.getElementById("root")!,
    <SiteContext.Provider
      value={JSON.parse(document.getElementById("site")!.textContent!)}
    >
      <App page={page!} />
    </SiteContext.Provider>,
  );
if (location.hash)
  requestAnimationFrame(() =>
    document
      .getElementById(location.hash.slice(1))
      ?.scrollIntoView({ behavior: "instant" }),
  );
const id = import.meta.env.VITE_UMAMI_ID;
if (
  !["127.0.0.1", "localhost"].includes(location.hostname) &&
  page !== "admin" &&
  import.meta.env.VITE_UMAMI_REVIEWED === "yes" &&
  id &&
  navigator.doNotTrack !== "1"
) {
  const s = document.createElement("script");
  s.src = "https://cloud.umami.is/script.js";
  s.dataset.websiteId = id;
  document.head.append(s);
}
import "./cinema.css";
